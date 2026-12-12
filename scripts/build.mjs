import { createHash } from 'node:crypto';
import { cp, lstat, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Linter } from 'eslint';
import { Parser, StaticConfigLoader } from 'html-validate';
import { SITE_URL, SITE_URL_TOKEN } from './site.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const dist = join(root, 'dist');
const site = new URL('https://site.invalid/');
const required = ['index.html', 'style.css', 'main.js', 'assets'];
// robots.txt e sitemap.xml são gerados abaixo, a partir de SITE_URL e da data do build.
const optionalRootFiles = ['404.html', 'manifest.webmanifest', 'site.webmanifest'];
const optional = (await readdir(root)).filter((name) =>
  optionalRootFiles.includes(name.toLowerCase()) ||
  /^favicon(?:[.-][\w.-]+)?\.(?:ico|png|svg|webp)$/i.test(name),
);
const entries = [...required, ...optional];
const [rawHtml, script] = await Promise.all(
  ['index.html', 'main.js'].map((file) => readFile(join(root, file), 'utf8')),
);
const html = rawHtml.replaceAll(SITE_URL_TOKEN, SITE_URL);
const config = await new StaticConfigLoader().getConfigFor('index.html');
const page = new Parser(config).parseHtml(html);
const references = new Map();
const addReference = (value, source) => {
  const url = value.trim();
  if (url && !url.startsWith('#') && !url.startsWith('?') && !url.startsWith('//') &&
      !/^[a-z][a-z\d+.-]*:/i.test(url)) {
    references.set(url, source);
  }
};

for (const element of page.querySelectorAll('[src], [href], [poster], [srcset], object[data]')) {
  for (const name of ['src', 'href', 'poster', 'data']) {
    const value = element.getAttributeValue(name);
    if (typeof value === 'string') addReference(value, 'index.html');
  }
  const srcset = element.getAttributeValue('srcset');
  if (typeof srcset === 'string') {
    for (const [, candidate] of srcset.trim().matchAll(/(?:^|,\s*)(data:\S+|[^\s,]+)(?:\s+[^,]*)?/g)) {
      addReference(candidate, 'index.html');
    }
  }
}

const assetPath = /^(?:(?:\.{1,2})?\/|assets\/)|^\S+\.(?:avif|gif|ico|jpe?g|png|svg|webp|woff2?|css|m?js|json|mp4|webm|pdf|txt)(?:[?#].*)?$/i;
const templates = [];
const mockups = new Map();
const linter = new Linter();
const messages = linter.verify(script, {
  languageOptions: { sourceType: 'script' },
  plugins: {
    build: {
      rules: {
        references: {
          create() {
            return {
              Literal({ value }) {
                if (typeof value === 'string' && assetPath.test(value)) {
                  addReference(value, 'main.js');
                }
              },
              TemplateLiteral({ quasis, expressions }) {
                const prefix = quasis[0].value.cooked ?? '';
                if (!expressions.length && assetPath.test(prefix)) addReference(prefix, 'main.js');
                if (expressions.length && assetPath.test(prefix)) {
                  if (expressions.length !== 1 || expressions[0].name !== 'file') {
                    throw new Error(`Unsupported dynamic asset reference in main.js: ${prefix}`);
                  }
                  templates.push([prefix, quasis[1].value.cooked]);
                }
              },
              VariableDeclarator({ id, init }) {
                if (id.name !== 'mockups' || init?.type !== 'ObjectExpression') return;
                for (const { key, value } of init.properties) {
                  if (value?.type === 'ArrayExpression') {
                    mockups.set(key.name ?? key.value, value.elements.length);
                  }
                }
              },
            };
          },
        },
      },
    },
  },
  rules: { 'build/references': 'error' },
});
if (messages.length) throw new Error(`Unable to read main.js: ${messages[0].message}`);

// The site names each mockup with its project slug and a one-based index.
for (const [prefix, suffix] of templates) {
  const selector = prefix.endsWith('/anel/') ? '.portfolio-archive [data-portfolio]' : '[data-portfolio]';
  for (const link of page.querySelectorAll(selector)) {
    const project = link.getAttributeValue('data-portfolio');
    const count = mockups.get(project);
    if (!count) throw new Error(`Missing mockups in main.js for project: ${project}`);
    for (let index = 1; index <= count; index += 1) {
      addReference(`${prefix}${project}-${index}${suffix}`, 'main.js');
    }
  }
}

const missing = [];
for (const [reference, source] of references) {
  const pathname = decodeURIComponent(new URL(reference, site).pathname).replace(/^\/+/, '');
  const filename = resolve(root, pathname || 'index.html');
  const path = relative(root, filename);
  const published = !isAbsolute(path) && entries.includes(path.split(sep)[0]);
  const info = published && await lstat(filename, { throwIfNoEntry: false });
  if (!info || !info.isFile()) missing.push(`${source}: ${reference}`);
}
if (missing.length) throw new Error(`Missing local assets in build:\n${missing.join('\n')}`);

await rm(dist, { recursive: true, force: true });
await mkdir(dist);
for (const entry of entries) {
  if (entry === 'index.html') continue;
  await cp(join(root, entry), join(dist, entry), { recursive: entry === 'assets' });
}
// Versiona style.css e main.js pelo conteúdo: o HTML revalida, mas a borda guarda
// os nomes fixos por um dia e serviria um main.js velho com o HTML novo.
const version = async (file) =>
  createHash('sha256').update(await readFile(join(root, file))).digest('hex').slice(0, 10);
const [cssVersion, jsVersion] = await Promise.all(['style.css', 'main.js'].map(version));
const versioned = html
  .replace(/(href=")style\.css(")/g, `$1style.css?v=${cssVersion}$2`)
  .replace(/(src=")main\.js(")/g, `$1main.js?v=${jsVersion}$2`);
if (!versioned.includes(`style.css?v=${cssVersion}`) || !versioned.includes(`main.js?v=${jsVersion}`)) {
  throw new Error('Could not version style.css and main.js in index.html');
}
await writeFile(join(dist, 'index.html'), versioned);

// robots.txt e sitemap.xml são do próprio site: URL absoluta e lastmod da data do build.
const buildDate = new Date().toISOString().slice(0, 10);
await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
await writeFile(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `  <url>\n    <loc>${SITE_URL}/</loc>\n    <lastmod>${buildDate}</lastmod>\n  </url>\n</urlset>\n`,
);

// Validações do artefato final: nenhum token sobrando e JSON-LD válido.
const jsonLd = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
if (jsonLd.length !== 1) throw new Error(`Expected one JSON-LD block, found ${jsonLd.length}`);
const graph = JSON.parse(jsonLd[0][1])['@graph'];
const types = graph.map((node) => node['@type']);
for (const type of ['WebSite', 'Person', 'ProfessionalService']) {
  if (!types.includes(type)) throw new Error(`JSON-LD without ${type}`);
}
if (JSON.stringify(graph).match(/"address"|LocalBusiness|addressLocality/)) {
  throw new Error('JSON-LD must not contain address data (site is online-only)');
}
const leftovers = [];
for (const name of ['index.html', '404.html', 'site.webmanifest', 'robots.txt', 'sitemap.xml']) {
  const text = await readFile(join(dist, name), 'utf8').catch(() => '');
  if (text.includes(SITE_URL_TOKEN)) leftovers.push(name);
}
if (leftovers.length) throw new Error(`Unreplaced ${SITE_URL_TOKEN} in: ${leftovers.join(', ')}`);

console.log(`Built dist/ with ${entries.join(', ')}, robots.txt, sitemap.xml (lastmod ${buildDate}).`);

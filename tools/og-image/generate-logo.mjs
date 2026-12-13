// Gera og-vit-logo-1.jpg, og-vit-logo-2.jpg (1200x630) e og-vit-logo-sheet.png sem foto:
// node tools/og-image/generate-logo.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const outDir = path.resolve(root, '../.maestri/entregas/og/vitoria/v2');
mkdirSync(outDir, { recursive: true });

const indexHtml = readFileSync(path.join(root, 'index.html'), 'utf8');
const wordmarkMatch = indexHtml.match(/<path id="hero-wordmark-art" d="([^"]+)"/);
if (!wordmarkMatch) {
  throw new Error('Could not extract #hero-wordmark-art path from index.html');
}
const wordmarkD = wordmarkMatch[1];

const phraseMatch = indexHtml.match(/<p class="hero__phrase">([\s\S]*?)<\/p>/);
if (!phraseMatch) {
  throw new Error('Could not extract .hero__phrase from index.html');
}
const phraseHtml = phraseMatch[1].trim();

const sharedHead = `
<meta charset="UTF-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;1,400&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1200px;
    height: 630px;
    overflow: hidden;
    background: #E4E1CE;
    color: #504728;
    -webkit-font-smoothing: antialiased;
  }
  .frame {
    width: 1200px;
    height: 630px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: #E4E1CE;
  }
  .wordmark {
    display: block;
    height: auto;
  }
  .phrase {
    font-family: "Cormorant Garamond", Georgia, serif;
    font-weight: 400;
    font-size: 40px;
    line-height: 1.15;
    color: #504728;
    text-align: center;
    margin-top: 34px;
  }
  .phrase em {
    font-style: italic;
    font-weight: 400;
  }
</style>`;

const variants = [
  {
    id: '1',
    html: `<!doctype html><html lang="pt-BR"><head>${sharedHead}</head><body>
      <div class="frame">
        <svg class="wordmark" style="width: 876px; margin-top: -10px;" viewBox="10 12 896 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="${wordmarkD}" fill="#504728" fill-rule="evenodd" stroke="none" />
        </svg>
      </div>
    </body></html>`,
  },
  {
    id: '2',
    html: `<!doctype html><html lang="pt-BR"><head>${sharedHead}</head><body>
      <div class="frame">
        <svg class="wordmark" style="width: 760px; margin-top: -4px;" viewBox="10 12 896 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="${wordmarkD}" fill="#504728" fill-rule="evenodd" stroke="none" />
        </svg>
        <p class="phrase">${phraseHtml}</p>
      </div>
    </body></html>`,
  },
];

const msPlaywright = path.join(process.env.LOCALAPPDATA ?? '', 'ms-playwright');
const shellDir = readdirSync(msPlaywright).find((d) => d.startsWith('chromium_headless_shell-'));
if (!shellDir) {
  throw new Error(`chromium_headless_shell not found under ${msPlaywright}`);
}
const headless = path.join(msPlaywright, shellDir, 'chrome-headless-shell-win64/chrome-headless-shell.exe');
if (!existsSync(headless)) {
  throw new Error(`Missing headless binary: ${headless}`);
}

const tempDir = mkdtempSync(path.join(os.tmpdir(), 'og-vit-logo-'));
try {
  for (const v of variants) {
    const htmlPath = path.join(tempDir, `logo-${v.id}.html`);
    const profileDir = path.join(tempDir, `profile-${v.id}`);
    const pngPath = path.join(tempDir, `og-vit-logo-${v.id}.png`);
    const jpgPath = path.join(outDir, `og-vit-logo-${v.id}.jpg`);
    writeFileSync(htmlPath, v.html, 'utf8');

    execFileSync(
      headless,
      [
        `--user-data-dir=${profileDir}`,
        '--window-size=1200,630',
        '--force-device-scale-factor=1',
        '--hide-scrollbars',
        '--virtual-time-budget=2500',
        `--screenshot=${pngPath}`,
        pathToFileURL(htmlPath).href,
      ],
      { timeout: 15000, stdio: 'inherit' },
    );

    execFileSync('python', ['-'], {
      input: [
        'from PIL import Image',
        `im = Image.open(r'${pngPath}').convert('RGB')`,
        `im.save(r'${jpgPath}', 'JPEG', quality=88, optimize=True, progressive=True)`,
      ].join('\n'),
      timeout: 15000,
      stdio: ['pipe', 'inherit', 'inherit'],
    });
    const bytes = statSync(jpgPath).size;
    console.log(`og-vit-logo-${v.id}.jpg: 1200x630, ${bytes} bytes`);
  }

  const sheetPy = `
from PIL import Image, ImageDraw, ImageFont
items = [
    ('Logo 1 - Centralizado (876px)', r'${outDir}\\og-vit-logo-1.jpg'),
    ('Logo 2 - Com tagline (760px)', r'${outDir}\\og-vit-logo-2.jpg'),
]
tw, th = 400, 210
pad = 20
header = 28
try:
    font = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 14)
except OSError:
    font = ImageFont.load_default()
sheet = Image.new('RGB', (tw * 2 + pad * 3, th + header + pad * 2), (242, 240, 235))
draw = ImageDraw.Draw(sheet)
for i, (label, p) in enumerate(items):
    x = pad + i * (tw + pad)
    y = pad
    draw.text((x, y + 6), label, fill=(45, 46, 28), font=font)
    thumb = Image.open(p).convert('RGB').resize((tw, th), Image.Resampling.LANCZOS)
    sheet.paste(thumb, (x, y + header))
    draw.rectangle([x, y + header, x + tw - 1, y + header + th - 1], outline=(80, 71, 40), width=1)
sheet.save(r'${outDir}\\og-vit-logo-sheet.png', 'PNG', optimize=True)
print('Saved og-vit-logo-sheet.png:', sheet.size)
`;
  execFileSync('python', ['-'], { input: sheetPy, timeout: 15000, stdio: ['pipe', 'inherit', 'inherit'] });
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}

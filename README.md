# Vitória — Designer Gráfica

Landing page e portfólio de Vitória, designer gráfica. A página apresenta seus serviços de branding e identidade visual, social media, editorial e embalagens. Também reúne uma seleção de projetos, as etapas do processo criativo, depoimentos e canais de contato.

## O que a página oferece

- Seis projetos em destaque com rolagem horizontal no desktop, setas no celular e um visualizador de mockups. Outras cinco identidades aparecem no anel 3D e em **Mais trabalhos**.
- Galeria de posts e documentos, com capas que podem ser ampliadas e links para as publicações originais.
- Linha do tempo do processo de trabalho, do briefing à entrega, e carrossel de depoimentos com setas e interação por arraste.
- Layout responsivo, animações ligadas à rolagem e suporte à preferência do sistema por movimento reduzido (`prefers-reduced-motion`).

## Tecnologias

A página é estática, feita com HTML, CSS e JavaScript puro. Usa GSAP e ScrollTrigger para animar as seções durante a rolagem e Lenis para suavizar a navegação pela página. As bibliotecas são carregadas via CDN. As fontes Italiana, Cormorant Garamond e Jost vêm do Google Fonts.

## Como rodar localmente

Clone o repositório ou use uma cópia local.

```bash
git clone https://github.com/CodarahTech/Vit-ria-Designer-Landing-Page.git
cd Vit-ria-Designer-Landing-Page
```

Instale as dependências, gere o site e sirva a pasta `dist/` para conferir a versão publicada:

```bash
npm ci
npm run build
python -m http.server 8000 --directory dist
```

Abra o endereço local mostrado pelo servidor. O build gera `index.html` com as URLs de canonical e Open Graph, além de `robots.txt` e `sitemap.xml`; abrir o HTML-fonte diretamente não reproduz a versão publicada. Para carregar as fontes e todos os efeitos, use uma conexão com a internet. Quando GSAP ou ScrollTrigger não está disponível, a página usa rolagem nativa e mantém a navegação do carrossel pelas setas.

## Estrutura do projeto

| Caminho | Conteúdo |
| --- | --- |
| [`index.html`](index.html) | Estrutura da página, textos, cartões do portfólio, depoimentos e links de contato. |
| [`style.css`](style.css) | Identidade visual, layout responsivo e estilos para movimento reduzido. |
| [`main.js`](main.js) | Animações, navegação, galeria 3D e carrossel de depoimentos. |
| [`assets/`](assets/) | Logo, monograma, favicon e arquivos visuais. |
| [`assets/identidade-visual/`](assets/identidade-visual/) | Arquivos da marca, incluindo a paleta de cores. |
| [`assets/projetos/`](assets/projetos/) | JPEGs originais preservados. |
| [`assets/portfolio/`](assets/portfolio/) | JPEGs otimizados para cartões e visualizador. A subpasta `anel/` contém miniaturas para a galeria 3D. |

## Antes de publicar

- Instagram e WhatsApp estão configurados em `index.html`. Inclua um endereço de e-mail somente se a Vitória fornecer um para divulgação.
- Confirme quais trabalhos e variações estão aprovados para publicação. Os cartões e as categorias ficam em `index.html`, e as legendas e a ordem dos mockups ficam em `main.js`.

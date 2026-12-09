# Vitória — Designer Gráfica

Landing page e portfólio de Vitória, designer gráfica. A página apresenta seus serviços de branding e identidade visual, social media, editorial e embalagens. Também reúne uma seleção de projetos, as etapas do processo criativo, depoimentos e canais de contato.

## O que a página oferece

- Portfólio com rolagem horizontal e uma galeria 3D que gira conforme a página avança.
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

Abra o arquivo `index.html` no navegador. O projeto dispensa instalação de pacotes e etapa de build. Para carregar as fontes e todos os efeitos, use uma conexão com a internet. Quando GSAP ou ScrollTrigger não está disponível, a página usa rolagem nativa e mantém a navegação do carrossel pelas setas.

## Estrutura do projeto

| Caminho | Conteúdo |
| --- | --- |
| [`index.html`](index.html) | Estrutura da página, textos, cartões do portfólio, depoimentos e links de contato. |
| [`style.css`](style.css) | Identidade visual, layout responsivo e estilos para movimento reduzido. |
| [`main.js`](main.js) | Animações, navegação, galeria 3D e carrossel de depoimentos. |
| [`assets/`](assets/) | Logo, monograma, favicon e arquivos visuais. |
| [`assets/identidade-visual/`](assets/identidade-visual/) | Arquivos da marca, incluindo a paleta de cores. |
| [`assets/projetos/`](assets/projetos/) | Imagens JPEG disponíveis para integrar ao portfólio. |

## Antes de publicar

- Em `index.html`, atualize os links de WhatsApp, Instagram e e-mail com os contatos da Vitória. Os endereços atuais são genéricos.
- Revise os cartões do portfólio em `index.html`. Eles exibem o monograma da marca. Para publicar o portfólio definitivo, atualize os títulos e associe as imagens de `assets/projetos/` aos trabalhos correspondentes.

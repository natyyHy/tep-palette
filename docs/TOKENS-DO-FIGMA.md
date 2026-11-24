# Tokens do Figma

Fonte: lista inicial da autora + `palette-ai-especificacoes.pdf` (inspeção do Figma).
Valores em px. "Auto" = altura de linha automática no Figma (não há valor fixo).
O que ainda não estiver aqui, a IA deve perguntar.

## Cores

### Base
| Token | Valor | Uso |
|---|---|---|
| `bg` | `#160336` | fundo-base das três telas |
| `neutral` | `#CBBFE8` | rótulos, títulos dos cartões, descrições, "Regenerar", texto de apresentação |
| `neutral/70` | `#CBBFE8` a 70% | mensagens de estado vazio |
| `white` | `#FFFFFF` | valores dos campos, chips, "Gerar Ideias", "Copiar nomes" |
| `btn` | `#9C7ADF` | cor de fundo de botão (lista inicial da autora) |
| `export-bg` | `#D1BCFA` | fundo do botão "Exportar" (texto em `bg`) |
| `card-border` | `#6F42CA` a 26% | borda dos cartões de público |
| `subcard` | `#180639` a 34% | subcartões dos resultados |
| `main-card` | `#D9D9D9` a 9% | cartões principais da interface |
| `shadow` | `#0B0B0B` a 19% | sombra dos cartões de conteúdo |

### Degradê multicolorido principal
Usado nas linhas do topo e do rodapé, na borda de "Gerar Ideias" e nos destaques de texto ("às suas ideias?", "Palette.ai"). Todas as paradas a 100%. Na parada de 82,70% vale `#FFB7E7` (confirmado pela autora; o PDF dizia `#F4C4FF`).

| Posição | Cor |
|---|---|
| 7,95% | `#8B53FD` |
| 21,80% | `#6ED0FF` |
| 33,84% | `#6FE8E1` |
| 46,23% | `#BFF7B2` |
| 59,30% | `#FFF89A` |
| 71,35% | `#FFD5A9` |
| 82,70% | `#FFB7E7` |
| 97,59% | `#F187F5` |

- Topo: linha inferior de 2 px, esquerda → direita. Rodapé: linha superior de 2 px, mesma direção.
- Textos em destaque: preenchimento com o degradê, esquerda → direita.
- "Gerar Ideias": borda de 2 px. Estado inicial: degradê diagonal, subindo para a direita. Estado gerado: horizontal. Texto branco.

### Degradê do vidro (benefícios e painel lateral)
`#F353F9` a 90% (0%) → `#9C7ADF` a 19% (50%) → `#6ED0FF` a 100% (100%). A pintura inteira fica a 20% de opacidade, sobre uma camada branca a 5%.

### Logo
O logo usa o arquivo `public/Logo tipografia.svg` (não recriar em código). Para referência: "Palette" em Norican Regular 36; "ai" em Poppins Regular 24 com degradê `#FAF18A` → `#F665E9` quase horizontal; o ponto é um círculo `#FAF18A`.
O "Palette.ai" destacado nos títulos usa **Poppins SemiBold** (às vezes itálico), não a Norican.

## Tipografia

Fontes: **Poppins** e **Inter** (Google Fonts). Pesos usados: 300, 400, 500, 600, 700. Alguns destaques em itálico.
- Página inicial: Poppins nos títulos, subtítulos, textos de apresentação e botões; Inter nos cartões de benefícios.
- Interface de geração: principalmente Inter; Poppins nos valores dos campos, chips e Importar/Exportar.

### Página inicial
| Uso | Fonte e peso | Tamanho | Altura de linha |
|---|---|---|---|
| Título principal | Poppins 400 | 48 | 104,32% (≈ 50,07) |
| Títulos de seção | Poppins 400; destaques 600 | 36 | 104,32% (≈ 37,55) |
| Subtítulos de seção | Poppins 300 | 24 | 149,95% (≈ 35,99) |
| Texto de apresentação | Poppins 300 | 20 | 149,95% (≈ 29,99) |
| Títulos dos cartões de benefícios | Inter 600 | 24 | Auto |
| Texto dos cartões de benefícios | Inter 400 | 20 | Auto |
| Texto dos passos | Poppins 300 | 16 | 104,32% (≈ 16,69) |
| Botões principais | Poppins 400 | 16 | 149,95% (≈ 23,99) |

### Interface de geração
| Uso | Fonte e peso | Tamanho | Altura de linha |
|---|---|---|---|
| Chamada principal | Inter 500 | 20 | Auto |
| Texto auxiliar | Inter 300 | 16 | Auto |
| Títulos dos cartões | Inter 500 | 16 | Auto |
| Título do formulário | Inter 600 | 14 | Auto |
| Rótulos dos campos | Inter 400 | 12 | Auto |
| Valores dos campos e chips | Poppins 400 | 12 | 149,95% (≈ 17,99) |
| Justificativas | Inter 400; prefixo "Por quê?:" em 700 | 15 | Auto |
| Gerar Ideias | Inter 500 | 14 | Auto |
| Regenerar | Inter 400 | 16 | Auto |
| Copiar nomes / Abrir | Inter 500 | 15 | Auto |
| Importar / Exportar | Poppins 400 | 12 | 149,95% (≈ 17,99) |

## Espaçamentos

### Página inicial
| Onde | Valor |
|---|---|
| Título principal → descrição | 26 |
| Descrição → botões | 25 |
| Entre os dois botões principais | 35 |
| Título de seção → subtítulo | 20 |
| Cabeçalho da seção → cartões ou passos | 75 |
| Padding dos cartões de benefícios e público | 39 laterais / 44 vertical |
| Espaço interno desses cartões | 22 |
| Entre seções centrais | 183 e 280 (não há um valor único) |

### Interface de geração
| Onde | Valor |
|---|---|
| Entre grupos de campos | 13 |
| Rótulo → campo | 15 |
| Padding dos campos | 17 laterais / 10 vertical |
| Chips | 10 horizontal / 5 entre linhas |
| Padding da área de descrição | 17 laterais / 15 vertical |
| Área principal | padding 56 laterais / 65 vertical |
| Entre blocos principais | 55 |
| Entre cartões de resultado | 25 vertical |
| Entre as colunas Tipografias e Ícones | 10 |

| Cartão de resultado | Padding lateral | Padding vertical |
|---|---|---|
| Paletas de cores | 35 | 37 |
| Tipografias / Ícones | 25 | 39 |
| Referências / Imagens | 25 | 23 |

## Raios das bordas
| Elemento | Raio |
|---|---|
| Botões principais da página inicial, campos, selects, chips, Importar/Exportar | 154 (pílula: na prática, totalmente arredondado) |
| Gerar Ideias | 53 |
| Regenerar / Copiar nomes / Abrir | 59 |
| Área de descrição | 15 |
| Cartões de benefícios | 32 |
| Cartões de público | 37 |
| Cartões principais da interface | 23 |
| Subcartões de Tipografias / Ícones | 11 |
| Subcartões de Referências | 13 |
| Painel lateral | 43, só nos cantos direitos |
| Amostras de cor | 16 nos cantos externos da primeira e da última; 0 nos internos (faixa arredondada nas pontas) |

## Cartões de vidro
| Elemento | Fundo | Desfoque de fundo | Borda |
|---|---|---|---|
| Cabeçalho e rodapé | branco a 5% | 27,94 | degradê principal, 2 px na linha divisória |
| Benefícios e painel lateral | branco a 5% + degradê do vidro a 20% | 122,70 | não |
| Cartões de público | branco a 5% | 39 | `#6F42CA` a 26%, 2 px |
| Cartões principais da interface | `#D9D9D9` a 9% | 39 | não |
| Subcartões dos resultados | `#180639` a 34% | sem desfoque | não |

Sombra dos cartões de conteúdo: `#0B0B0B` a 19%, deslocamento −1 / 0, desfoque 60,20.

## Mascote
`public/mascote-animation.html` entra na tela como `<iframe>` (a autora não conseguiu exportar como SVG, Lottie ou vídeo). Precisa de `title` para acessibilidade.

## No código (T1)
Os tokens estão em `app/globals.css` (Tailwind 4, bloco `@theme`). As classes padrão do Tailwind (cores, tamanhos de texto, raios, desfoques, sombras) foram desligadas: só existem as do Figma.

| Token | Classes |
|---|---|
| Cores | `bg-bg`, `text-neutral`, `text-neutral/70`, `text-white`, `bg-btn`, `bg-export`, `border-card-border`, `bg-main-card`, `bg-subcard`, `bg-glass`, `bg-gradient-1` … `bg-gradient-8` |
| Degradês | `bg-gradient-brand` (linhas do topo e do rodapé), `text-gradient-brand` (texto), `bg-glass-gradient` (benefícios e painel lateral) |
| Fontes | `font-inter` (padrão), `font-poppins`; pesos `font-light` … `font-bold`; `italic` |
| Tamanhos | `text-12`, `text-14`, `text-15`, `text-16`, `text-20`, `text-24`, `text-36`, `text-48` (altura "Auto"); `leading-figma-tight` (104,32%), `leading-figma-relaxed` (149,95%) |
| Espaçamento | 1 unidade = 1 px: `p-17`, `px-56`, `gap-13`, `mt-26`… use os números do Figma direto |
| Raios | `rounded-pill`, `rounded-generate`, `rounded-action`, `rounded-textarea`, `rounded-benefit`, `rounded-audience`, `rounded-card`, `rounded-subcard`, `rounded-reference`, `rounded-r-panel`, `rounded-l-swatch` / `rounded-r-swatch` |
| Desfoque | `backdrop-blur-header`, `backdrop-blur-glass`, `backdrop-blur-card` |
| Sombra | `shadow-card` |

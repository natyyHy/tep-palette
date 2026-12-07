# Tokens visuais

Valores em px. Se faltar algum valor, pergunte em vez de aproximar.
Os tokens ficam em `app/globals.css` (Tailwind 4, bloco `@theme`), com os mesmos nomes daqui. Desligue as cores, tamanhos e raios padrão do Tailwind: só devem existir os desta lista.

## Cores
| Token | Valor | Uso |
|---|---|---|
| `bg` | `#160336` | fundo da tela |
| `neutral` | `#CBBFE8` | rótulos, títulos dos cartões, descrições, "Regenerar" |
| `neutral/70` | `#CBBFE8` a 70% | mensagens de estado vazio |
| `white` | `#FFFFFF` | valores dos campos, chips, botões "Gerar Ideias" e "Copiar nomes" |
| `btn` | `#9C7ADF` | fundo de botão |
| `card-border` | `#6F42CA` a 26% | borda dos cartões de seleção |
| `subcard` | `#180639` a 34% | subcartões dos resultados |
| `main-card` | `#D9D9D9` a 9% | cartões principais |
| `shadow` | `#0B0B0B` a 19% | sombra dos cartões |

## Degradê principal
Usado na linha do topo, na linha do rodapé e na borda do botão "Gerar Ideias". Esquerda → direita, linhas de 2 px.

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

"Gerar Ideias": borda de 2 px com esse degradê (diagonal antes de gerar, horizontal depois), texto branco.

## Logo
Use o arquivo de logo em `public/`. Não recrie em código.

## Fontes
Poppins e Inter (Google Fonts, via `next/font`). Pesos 300 a 700. Inter é o padrão.

| Uso | Fonte e peso | Tamanho |
|---|---|---|
| Chamada principal | Inter 500 | 20 |
| Texto auxiliar | Inter 300 | 16 |
| Títulos dos cartões | Inter 500 | 16 |
| Título do formulário | Inter 600 | 14 |
| Rótulos dos campos | Inter 400 | 12 |
| Valores dos campos e chips | Poppins 400 | 12 (altura de linha 149,95%) |
| Justificativas | Inter 400, prefixo "Por quê?:" em 700 | 15 |
| Gerar Ideias | Inter 500 | 14 |
| Regenerar | Inter 400 | 16 |
| Copiar nomes / Abrir | Inter 500 | 15 |

## Espaçamentos
Configure 1 unidade = 1 px (`p-17`, `gap-13`...).

| Onde | Valor |
|---|---|
| Entre grupos de campos | 13 |
| Rótulo → campo | 15 |
| Padding dos campos | 17 laterais / 10 vertical |
| Chips | 10 horizontal / 5 entre linhas |
| Padding da descrição | 17 laterais / 15 vertical |
| Área principal | 56 laterais / 65 vertical |
| Entre blocos principais | 55 |
| Entre cartões de resultado | 25 |
| Entre as colunas Tipografias e Ícones | 10 |

| Cartão de resultado | Padding lateral | Padding vertical |
|---|---|---|
| Paletas | 35 | 37 |
| Tipografias / Ícones | 25 | 39 |
| Referências / Imagens | 25 | 23 |

## Raios
| Elemento | Raio |
|---|---|
| Campos, selects, chips | 154 (pílula) |
| Gerar Ideias | 53 |
| Regenerar / Copiar nomes / Abrir | 59 |
| Área de descrição | 15 |
| Cartões principais | 23 |
| Subcartões de Tipografias / Ícones | 11 |
| Subcartões de Referências | 13 |
| Painel lateral | 43, só nos cantos direitos |
| Amostras de cor | 16 nos cantos externos da primeira e da última; 0 nos internos |

## Cartões de vidro
| Elemento | Fundo | Desfoque | Borda |
|---|---|---|---|
| Cabeçalho e rodapé | branco a 5% | 27,94 | degradê principal, 2 px |
| Cartões principais | `#D9D9D9` a 9% | 39 | não |
| Subcartões dos resultados | `#180639` a 34% | nenhum | não |

Sombra dos cartões: `#0B0B0B` a 19%, deslocamento −1 / 0, desfoque 60,20.

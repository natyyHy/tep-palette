# Catálogos: como estão organizados e como o Gemini os usa

## Arquivos em `data/`
| Arquivo | O que tem | Quantidade |
|---|---|---|
| `vocabulary.json` | os 12 adjetivos de sensação (id, texto na tela, explicação curta) | 12 |
| `form-options.json` | opções das listas do formulário: tipo de projeto, segmento, público | 6 / 11 / 7 |
| `fonts.json` | fontes do Google Fonts, com função (título/texto) e tags | 35 |
| `icon-libraries.json` | bibliotecas de ícones, com descrição de estilo e tags | 12 |
| `references.json` | sites de referência, com segmentos e tags | 30 |
| `design-galleries.json` | modelos de link de busca (Dribbble, Behance, Pinterest) para quando nenhuma referência combina | 3 |

Imagens não têm catálogo: vêm do Unsplash/Pexels a partir das buscas (`imageQueries`) que o Gemini sugere.

## Regras
- Todo item tem `id` único (minúsculas, sem acento, com hífen). O Gemini sempre responde pelo `id`, nunca pelo nome.
- `tags` são ids do vocabulário (2 a 3 por item). São **heurísticas**, como diz o EPP, e não regras. A revisão final é da autora.
- Os sites de referência têm também `segments` (ids dos segmentos do formulário). Isso é um acréscimo ao que o EPP descreve, e serve para a referência combinar com o segmento do projeto (ex.: Educação → Coursera, Khan Academy, Duolingo).
- Para validar: `node scripts/validate-catalogs.mjs`. Ele confere ids repetidos, tags fora do vocabulário, URLs inválidas e os mínimos do EPP (30 fontes, 20 referências).

## Como o pedido ao Gemini é montado
1. O servidor lê os JSONs.
2. Monta uma **versão compacta** de cada catálogo (só `id`, `name`/`style` e `tags`; para referências, também `segments`). Com estes tamanhos, dá para enviar tudo de uma vez.
3. No pedido, inclui o formulário do usuário, os termos de sensação escolhidos (com o `hint` de cada um) e as regras de design.
4. No esquema de resposta (resposta estruturada do Gemini), os campos de id usam **lista fechada (`enum`) com os ids do catálogo**, para o modelo só conseguir devolver ids que existem. Confira na documentação atual do Google como declarar `enum`.
5. O servidor valida de novo: se algum id não existir, descarta e pede só aquele bloco outra vez.

## Regras de escolha (vão no pedido ao Gemini)
- Preferir itens cujas `tags` coincidam com as sensações escolhidas, começando pelos que coincidirem em mais termos.
- Referências: priorizar as do mesmo `segment` do projeto; completar por tags quando faltarem.
- Se nenhum item combinar bem, escolher o mais próximo e dizer isso na justificativa.
- Fontes: cada par precisa de uma fonte com `roles` contendo "heading" e outra contendo "body".
- Cada justificativa cita o termo do vocabulário que motivou a escolha.
- Referências sem nenhuma opção adequada → o servidor oferece os links de `design-galleries.json`, montados com palavras-chave do projeto.

## O que a autora precisa revisar
1. As tags de cada item (concorda que a Lora é "confiável, tradicional e natural"?). Ajuste o que discordar.
2. Cada link de referência e de ícones: abra um por um e confirme que carrega e que o estilo ainda combina com as tags.
3. Os modelos de busca das galerias: teste com uma palavra qualquer.
4. As opções do formulário em `form-options.json`.
5. Segmentos com poucas referências (ex.: Serviços públicos, hoje com 3): adicione mais, se quiser.

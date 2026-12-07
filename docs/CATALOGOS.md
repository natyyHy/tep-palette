# Catálogos

Ficam em `data/`. Não altere nem acrescente itens sem pedir.

| Arquivo | Conteúdo | Qtd. |
|---|---|---|
| `vocabulary.json` | adjetivos de sensação (id, texto, explicação) | 12 |
| `form-options.json` | listas do formulário: tipo de projeto, segmento, público | 6 / 11 / 7 |
| `fonts.json` | fontes do Google Fonts, com `roles` (heading/body) e `tags` | 35 |
| `icon-libraries.json` | bibliotecas de ícones, com `style` e `tags` | 20 |
| `references.json` | sites de referência, com `segments` e `tags` | 30 |
| `design-galleries.json` | modelos de link de busca (Dribbble, Behance, Pinterest) | 3 |

Imagens não têm catálogo: vêm do Unsplash a partir das buscas sugeridas pelo Gemini.

## Regras
- Todo item tem `id` único (minúsculas, sem acento, com hífen). O Gemini responde sempre pelo `id`.
- `tags` são ids do vocabulário (2 a 3 por item) e funcionam como sugestão de combinação, não como regra rígida.
- Referências também têm `segments`, para combinar com o segmento do projeto.
- `node scripts/validate-catalogs.mjs` confere ids repetidos, tags inválidas e URLs inválidas.

## Como o pedido ao Gemini é montado
1. O servidor lê os JSONs (`lib/catalog.ts` é o único arquivo que lê `data/`).
2. Monta uma versão compacta de cada catálogo: `id`, nome ou estilo e `tags` (nas referências, também `segments`).
3. Envia junto: o formulário, as sensações escolhidas (com a explicação de cada uma) e as regras de design.
4. No esquema de resposta, os campos de id usam `enum` com os ids do catálogo, para o modelo só devolver ids que existem.
5. O servidor valida de novo e descarta o que não existir.

## Regras de escolha (vão no pedido)
- Preferir itens cujas `tags` batam com as sensações escolhidas.
- Referências: priorizar o mesmo segmento do projeto e completar por tags.
- Se nada combinar bem, escolher o mais próximo e dizer isso na justificativa.
- Cada par de fontes precisa de uma fonte com `roles` "heading" e outra com "body".
- Cada justificativa cita o termo de sensação que motivou a escolha.

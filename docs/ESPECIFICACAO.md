# Especificação

## Fluxo
1. O designer preenche o formulário.
2. O servidor valida e monta o pedido ao Gemini (regras de design + catálogos).
3. O Gemini devolve JSON com os itens escolhidos (por `id`) e uma justificativa para cada.
4. O código valida o JSON, calcula a cor de texto de cada cor das paletas e busca as imagens.
5. A tela mostra o kit em 5 blocos.

## Formulário
| Campo | Tipo | Obrigatório |
|---|---|---|
| Tipo de projeto | lista (`data/form-options.json` → `projectTypes`) | sim |
| Segmento | lista (`segments`) | sim |
| Público | lista (`audiences`) | sim |
| Sensação desejada | de 1 a 3 termos do vocabulário | sim |
| Cores a evitar | texto curto, até 100 caracteres | não |
| Descrição | texto, até 500 caracteres | não |

Mensagens de erro em português, curtas e claras.

## Vocabulário de sensações
12 termos, em `data/vocabulary.json`: confiável, acolhedor, moderno, calmo, tradicional, energético, minimalista, sofisticado, divertido, criativo, natural, robusto.

## JSON que o Gemini devolve
```json
{
  "palettes": [
    { "name": "string", "colors": ["#RRGGBB", "#RRGGBB", "#RRGGBB", "#RRGGBB", "#RRGGBB"], "justification": "string" }
  ],
  "fontPairs": [
    { "headingFontId": "id", "bodyFontId": "id", "justification": "string" }
  ],
  "iconLibraries": [
    { "libraryId": "id", "justification": "string" }
  ],
  "imageQueries": [
    { "query": "termo de busca em inglês", "justification": "string" }
  ],
  "references": [
    { "referenceId": "id", "justification": "string" }
  ]
}
```
Quantidades: 3 paletas, 3 pares de fontes, 2 bibliotecas de ícones, 2 a 3 buscas de imagem (6 a 9 fotos no total), 4 a 6 referências.
Use a resposta estruturada do Gemini (JSON com esquema) e consulte a documentação oficial atual antes de implementar.
Cada justificativa cita o termo de sensação que motivou a escolha.

## Validações feitas pelo código
1. O JSON tem o formato esperado (Zod).
2. Todo `id` existe nos catálogos. Se não existir, descarte o item e peça só aquele bloco de novo (máximo 2 vezes). Se ainda falhar, devolva erro amigável.
3. **Cor de texto recomendada** (a IA devolve só as 5 cores):
   - Luminância: `L = 0,2126·R + 0,7152·G + 0,0722·B`, com cada canal convertido: `c = valor/255`; se `c <= 0,04045` então `c/12,92`, senão `((c + 0,055)/1,055)^2,4`.
   - Razão de contraste: `(L1 + 0,05) / (L2 + 0,05)`, com L1 a luminância maior.
   - Calcule a razão da cor com branco e com preto e recomende a maior. Sempre dá pelo menos 4,5:1.
   - A tela **não mostra o número**. Mostra a palavra "Texto" na cor recomendada sobre cada cor.
   - Testes obrigatórios: preto sobre branco = 21; cor igual = 1; `#1E3A5F` → branco (≈11,5 contra ≈1,83); `#F5F5DC` → preto; `#E67E22` → preto (≈7,37 contra ≈2,85).
4. Imagens: busca no Unsplash a partir de cada `query`, com crédito do fotógrafo. Se a busca falhar, o bloco mostra erro e o resto do kit aparece normalmente.
5. Referências: se menos de 4 combinarem, inclua os links de `design-galleries.json`, montados com tipo de projeto + segmento.

## Tela
Uma página com:
- Painel do formulário (lado esquerdo).
- Área do resultado com os 5 blocos. Cada item mostra a justificativa ("Por quê?").
- Paletas: linha "Contraste do texto recomendado" e, ao passar o mouse na cor, botão para copiar o código da cor e da cor de texto.
- Fontes: botão para copiar os nomes.
- Exportaçao: exportar/importar kit em JSON.
- Regenerar: regenerar por bloco.
- Estados: vazio (antes de gerar), carregando, erro.


## Variáveis de ambiente (`.env.example`)
```
GEMINI_API_KEY=
GEMINI_MODEL=          # modelo Flash disponível na camada gratuita
UNSPLASH_ACCESS_KEY=
```

# Especificação — Palette.ai

Baseada no projeto de pesquisa do TCC. Itens marcados com **[DEFINIR]** dependem de decisão da autora; a IA deve perguntar, não inventar.

## 1. Fluxo
1. Designer preenche o formulário.
2. Servidor valida os dados e monta o pedido para o Gemini, incluindo regras de design e os catálogos curados.
3. Gemini devolve JSON com os itens escolhidos (por `id`) e uma justificativa para cada.
4. Código valida o JSON, calcula a cor de texto recomendada para cada cor das paletas e busca as imagens.
5. A tela mostra o kit em 5 blocos.
6. (Etapa 2) Designer copia códigos, regenera um bloco ou exporta/importa o kit em JSON.

## 2. Formulário de contexto
| Campo | Tipo | Obrigatório |
|---|---|---|
| Tipo de projeto | lista fixa (`data/form-options.json`, `projectTypes`) | sim |
| Segmento | lista fixa (`segments`) | sim |
| Público do projeto | lista fixa (`audiences`; no Figma: ex. "Adultos e Jovens") | sim |
| Sensação desejada | escolher de 1 a 3 termos do vocabulário controlado | sim |
| Cores a evitar | texto curto (no Figma: campo de texto) | não |
| Descrição livre | texto, máx. 500 caracteres | não |

Mensagens de erro em português, claras e curtas.

## 3. Vocabulário controlado
12 adjetivos de sensação, usados no formulário e como `tags` nos catálogos (conforme o protótipo do Figma):
**confiável, acolhedor, moderno, calmo, tradicional, energético, minimalista, sofisticado, divertido, criativo, natural, robusto**.
Já estão em `data/vocabulary.json` (id, texto na tela e explicação curta de cada termo).

## 4. Catálogos (arquivos em `data/`)
Já existem, com primeira versão preenchida. Detalhes, regras e como o Gemini os usa: `docs/CATALOGOS.md`. Tipos TypeScript: `lib/catalog-types.ts`. Validador: `node scripts/validate-catalogs.mjs`.
Cada item tem `id` único e `tags` do vocabulário.

- `fonts.json` — 35 fontes do Google Fonts (mínimo do EPP: 30), com `roles` (heading/body).
- `icon-libraries.json` — 12 bibliotecas (Lucide, Phosphor, Material Symbols etc.), com `style` curto.
- `references.json` — 30 sites de referência (mínimo do EPP: 20), com `segments` e `tags`.
- `design-galleries.json` — modelos de link de busca, usados quando nenhuma referência combina (RF10).
- Não alterar os catálogos sem pedir. Não acrescentar itens por conta própria.

## 5. Formato que o Gemini deve devolver (JSON com esquema)
```json
{
  "palettes": [
    {
      "name": "string",
      "colors": ["#RRGGBB", "#RRGGBB", "#RRGGBB", "#RRGGBB", "#RRGGBB"],
      "justification": "string (cita o termo do vocabulário que motivou a escolha)"
    }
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
Quantidades: 3 paletas, 3 pares tipográficos, 2 bibliotecas de ícones, 6 a 9 imagens, 4 a 6 referências.
Usar o recurso de resposta estruturada do Gemini (JSON conforme esquema). Conferir a documentação atual do Google antes de implementar.

## 6. Validações feitas pelo código (a IA não faz)
1. O JSON tem o formato esperado (usar uma biblioteca de validação, como Zod — perguntar antes de instalar).
2. Todo `id` de fonte, ícone e referência existe nos catálogos. Se não existir, o item é descartado e o bloco é pedido de novo.
3. **Cor de texto recomendada (EPP, seção 5.2.5):** a IA devolve só as 5 cores de cada paleta; o código define o texto de cada uma.
   - Luminância relativa: `L = 0,2126·R + 0,7152·G + 0,0722·B`, com R, G, B convertidos da escala sRGB:
     `c = valor/255`; se `c <= 0,04045` então `c/12,92`, senão `((c + 0,055)/1,055)^2,4`.
   - Razão: `(L1 + 0,05) / (L2 + 0,05)`, onde L1 é a luminância da cor mais clara.
   - Para cada cor, calcular a razão com **branco (#FFFFFF)** e com **preto (#000000)**; recomendar a de maior razão.
   - Como o produto das duas razões é sempre 21, a maior é sempre ≥ 4,58:1, então a recomendada atende ao nível AA (4,5:1). Não há "pedir nova paleta" por causa de contraste.
   - **A interface não mostra o valor da razão.** Mostra a palavra "Texto" na cor recomendada sobre cada cor da paleta; ao passar o cursor sobre a amostra, o usuário pode copiar o código da cor de texto recomendada.
   - Testes obrigatórios: preto sobre branco = 21:1; cor igual sobre ela mesma = 1:1; `#1E3A5F` → branco (≈11,5 contra ≈1,83 do preto); `#F5F5DC` → preto; `#E67E22` → preto (≈7,37 contra ≈2,85 do branco).
4. Imagens: buscar no Unsplash/Pexels a partir de cada `query`. Se a busca falhar, mostrar mensagem e permitir tentar de novo.

## 7. Telas
- **Página inicial** (protótipo do Figma): título, subtítulo, botão "Começar", logo e cartões decorativos.
- **Página do formulário**.
- **Página do kit**: 5 blocos. Cada item mostra a justificativa. Paletas com a linha "Contraste do texto recomendado" (texto na cor recomendada sobre cada cor); botões de copiar nome da fonte; copiar código da cor e da cor de texto recomendada ao passar o cursor.
- Estados: carregando, erro, resultado vazio.

## 8. Etapas
- **Etapa 1 (núcleo):** formulário, chamada ao Gemini, 5 blocos com justificativa, cor de texto recomendada, copiar códigos e nomes. Começar com catálogos curtos.
- **Etapa 2 (refinamento):** regenerar um bloco por vez (os outros ficam iguais), exportar o kit em JSON, importar JSON, ajustes de interface.

## 9. Requisitos não funcionais
- Funcionar nos navegadores atuais, **em computadores** (celular não é requisito do TCC).
- Informar carregamento e erros (inclusive limite de uso da IA).
- Contraste mínimo 4,5:1 nos textos da interface do próprio sistema (RNF04).

## 10. Fora do escopo (não fazer)
Gerar telas finais, integrar com Figma, login ou cadastro de usuários, banco de dados.

## 11. Variáveis de ambiente (`.env.example`)
```
GEMINI_API_KEY=
GEMINI_MODEL=            # nome do modelo Flash; confirmar no Google AI Studio qual está na camada grátis
UNSPLASH_ACCESS_KEY=     # ou PEXELS_API_KEY
```

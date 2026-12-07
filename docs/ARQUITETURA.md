# Arquitetura

## Ideia central
A IA escolhe e justifica. O código valida e calcula. Por isso a regra de negócio não conhece Gemini, Unsplash nem Next.js: serviços externos entram por interfaces e são escolhidos num só lugar.

## Regras de dependência
1. `lib/generate-kit.ts` e as regras puras nunca importam adaptadores, `next/*` nem `process.env`.
2. Só `lib/providers.ts` conhece as classes concretas (`GeminiSuggester`, `UnsplashSearch`).
3. `app/` e `components/` só chamam funções públicas de `lib/`.

```
app/ (tela e rota)  →  lib/providers.ts  →  lib/generate-kit.ts
                                               │
                         interfaces: lib/ai/block-suggester.ts, lib/images/image-search.ts
                                               ▲
                         adaptadores: lib/ai/gemini.ts, lib/images/unsplash.ts
```

## Pastas
| Caminho | Responsabilidade |
|---|---|
| `app/page.tsx` | a tela do gerador |
| `app/layout.tsx`, `app/globals.css` | fontes (`next/font`) e tokens (`@theme` do Tailwind 4) |
| `app/api/kit/route.ts` | `POST /api/kit`: valida a entrada, chama `generate-kit`, traduz erros em HTTP |
| `components/generator/*` | formulário, blocos do kit, estados de carregando/erro |
| `components/ui/*` | botões, copiar |
| `lib/generate-kit.ts` | monta o kit: pede à IA, valida, calcula, busca imagens |
| `lib/providers.ts` | escolhe as implementações a partir do `.env` (só servidor) |
| `lib/ai/block-suggester.ts` | interface da IA |
| `lib/ai/prompt.ts` | regras de design e texto do pedido |
| `lib/ai/gemini.ts` | chamada ao Gemini (REST `generateContent`, sem SDK) |
| `lib/images/*` | interface e adaptador do Unsplash (com crédito do autor) |
| `lib/ai-response.ts` | esquema Zod da resposta da IA e JSON Schema enviado ao Gemini |
| `lib/form-schema.ts` | validação do formulário (mesmo esquema no navegador e no servidor) |
| `lib/catalog.ts`, `lib/catalog-types.ts` | leitura dos catálogos e tipos |
| `lib/contrast.ts` | luminância, razão e cor de texto recomendada |
| `lib/kit-types.ts` | formato do kit devolvido à tela |
| `lib/http.ts` | `fetchJson` com timeout e mensagens amigáveis para falhas |
| `data/` | catálogos |
| `scripts/validate-catalogs.mjs` | validador dos catálogos |
| `public/` | logo e ilustrações |

## Fluxo de uma geração
1. A tela envia `POST /api/kit` com o formulário.
2. A rota valida com o esquema do formulário (400 com mensagens por campo se der erro).
3. `providers.ts` monta a IA e o banco de imagens (503 amigável se faltar chave).
4. `generate-kit` pede os 5 blocos ao Gemini numa chamada só.
5. Cada item é validado. Item inválido é descartado. Bloco incompleto é pedido de novo, sozinho, até 2 vezes. Se continuar vazio, erro 502 amigável.
6. O código completa o resultado: cor de texto das paletas, itens completos do catálogo no lugar dos ids, imagens, links de galerias quando faltam referências.
7. A rota devolve `{ kit }`.

Contrato:
- Entrada: `{ projectType, segment, audience, feelings[], avoidColors?, description? }`
- Saída: `{ kit }` ou `{ error, fields? }` com status 400, 429, 500, 502 ou 503.

## Tela
O componente `Generator.tsx` (`"use client"`) guarda o formulário, o kit e o estado de carregando/erro. Os componentes de bloco só recebem dados e não chamam a rede.

## Como rodar
```bash
npm install
cp .env.example .env.local   # preencher as chaves
npm run dev                  # http://localhost:3000
npm test                     # testes de lib/
npm run validate:catalogs
npm run build && npm run lint
```

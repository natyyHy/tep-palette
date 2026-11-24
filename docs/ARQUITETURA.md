# Arquitetura — Palette.ai

Como o sistema está montado hoje e por quê. Leia junto com `ESPECIFICACAO.md` (o que o sistema faz) e `TAREFAS.md` (a ordem de construção).

## 1. Ideia central
A IA **escolhe e justifica**; o **código valida e calcula** (EPP, seção 3.2). A arquitetura reflete essa divisão:

- A regra do negócio (montar o kit) não conhece o Gemini, o Unsplash nem o Next.js.
- Serviços externos entram por **interfaces** (portas) e são escolhidos num único lugar (`lib/providers.ts`).
- Cada arquivo tem uma responsabilidade só (alta coesão); dependências apontam para dentro (baixo acoplamento).

## 2. Camadas e regra de dependência

```
 app/  (Next.js: telas e rota HTTP)
   │
   ▼
 lib/providers.ts  ── raiz de composição: lê o .env e escolhe as implementações
   │
   ▼
 lib/generate-kit.ts  ── caso de uso: pede à IA, valida, calcula, busca imagens
   │            │
   ▼            ▼
 PORTAS (interfaces)                  REGRAS PURAS
 lib/ai/block-suggester.ts            lib/contrast.ts      lib/ai-response.ts
 lib/images/image-search.ts           lib/catalog.ts       lib/form-schema.ts
   ▲            ▲
   │            │
 ADAPTADORES (implementam as portas)
 lib/ai/gemini.ts   lib/images/unsplash.ts   lib/images/pexels.ts
```

Regras:
1. `generate-kit.ts` e as regras puras **nunca** importam adaptadores, `next/*` nem `process.env`.
2. Só `lib/providers.ts` conhece as classes concretas (`GeminiSuggester`, `UnsplashSearch`, `PexelsSearch`).
3. `app/` só fala com `lib/` por funções públicas. Nenhuma regra de negócio em componente ou rota.

Princípios SOLID onde aparecem:
| Princípio | Onde |
|---|---|
| Responsabilidade única | contraste, catálogo, validação, prompt, HTTP e cada adaptador em arquivos separados |
| Aberto/fechado | novo provedor de IA ou de imagens = novo adaptador + 1 linha em `providers.ts`, sem tocar no caso de uso |
| Substituição de Liskov | `UnsplashSearch` e `PexelsSearch` são trocáveis; os testes usam dublês no lugar do Gemini |
| Segregação de interfaces | portas mínimas: `suggest(blocks, request)` e `search(query, count)` |
| Inversão de dependência | `generateBlocks(blocks, request, deps)` recebe `KitDeps` pronto, não cria nada |

## 3. Mapa de pastas

| Caminho | Responsabilidade |
|---|---|
| `app/layout.tsx`, `app/globals.css` | fontes (`next/font`) e tokens do Figma (`@theme` do Tailwind 4) |
| `app/page.tsx` + `components/home/*` | página inicial (`/`) |
| `app/gerar/page.tsx` + `components/generator/*` | tela de geração (`/gerar`): formulário + kit |
| `components/layout/*`, `components/Mascot.tsx`, `components/ui/*` | cabeçalho, rodapé, mascote (iframe), estilos de botão, copiar |
| `lib/kit-client.ts` | chamada do navegador a `/api/kit` |
| `lib/kit-file.ts` | exportar/importar o kit em JSON, tratando o arquivo como não confiável |
| `app/api/kit/route.ts` | `POST /api/kit`: valida a entrada, chama o caso de uso, traduz erros em HTTP |
| `lib/generate-kit.ts` | caso de uso: `generateKit` (kit inteiro) e `generateBlocks` (só alguns blocos, base do "Regenerar") |
| `lib/providers.ts` | raiz de composição (servidor apenas, `server-only`) |
| `lib/ai/block-suggester.ts` | porta da IA |
| `lib/ai/prompt.ts` | regras de design e texto do pedido (independe do provedor) |
| `lib/ai/gemini.ts` | adaptador Gemini (REST `generateContent` + `responseJsonSchema`) |
| `lib/images/image-search.ts` | porta do banco de imagens + tipo `Photo` |
| `lib/images/unsplash.ts`, `pexels.ts` | adaptadores de imagens, com crédito do autor |
| `lib/ai-response.ts` | contrato da resposta da IA: esquema Zod por bloco, quantidades, JSON Schema enviado ao Gemini |
| `lib/form-schema.ts` | validação do formulário (mesmo esquema no navegador e no servidor) |
| `lib/catalog.ts` | único leitor de `data/*.json`; busca por id e versão compacta para a IA |
| `lib/catalog-types.ts` | tipos dos catálogos |
| `lib/contrast.ts` | luminância, razão WCAG e cor de texto recomendada |
| `lib/kit-types.ts` | formato do kit devolvido à tela |
| `lib/http.ts` | `fetchJson`: timeout e tradução de falhas (rede, 429, erro) em mensagem amigável |
| `lib/service-error.ts` | erro esperado, com mensagem para o usuário e status HTTP |
| `data/` | catálogos curados pela autora (não alterar sem ela) |
| `scripts/validate-catalogs.mjs` | validador dos catálogos |
| `public/` | logo, ilustrações e prints do Figma |

## 4. Fluxo de uma geração

1. A tela envia `POST /api/kit` com o formulário (e, opcionalmente, `block` para regenerar um bloco só).
2. A rota valida com `kitRequestSchema` (400 com mensagens por campo se houver erro).
3. `createKitDeps()` monta a IA e o banco de imagens a partir do `.env` (503 amigável se faltar chave).
4. `generateBlocks` pede os blocos à IA **numa chamada só**. O Gemini recebe um JSON Schema em que os ids são `enum` com os ids dos catálogos.
5. Cada bloco é validado item a item (`parseBlockItems`): item inválido é descartado. Bloco incompleto é pedido de novo, **sozinho**, até 2 vezes. Se ainda assim ficar vazio → erro 502 amigável.
6. O código enriquece o resultado:
   - paletas: `recommendedTextColor` para cada cor;
   - fontes, ícones e referências: troca o id pelo item completo do catálogo;
   - imagens: até 9 fotos divididas entre as 2–3 buscas; se falhar, o bloco vem com `error` e o resto do kit sai normalmente;
   - referências: com menos de 4 compatíveis, inclui os links de `design-galleries.json` montados com tipo de projeto + segmento.
7. A rota devolve `{ kit }`.

Contrato da rota:
- Entrada: `{ projectType, segment, audience, feelings[], avoidColors?, description?, block? }`
- Saída OK: `{ kit }` (tipo `Kit` ou parte dele quando há `block`)
- Erro: `{ error, fields? }` com status 400, 429, 500, 502 ou 503

## 4b. Interface

- **Rotas:** `/` (página inicial, estática) e `/gerar` (tela de geração). As duas seguem os prints de `public/referencias/`.
- **Dono do estado:** `components/generator/Generator.tsx` (`"use client"`) guarda o formulário, o último pedido gerado (`lastRequest`), o kit e o estado de cada bloco. Os componentes de bloco só recebem dados e não chamam a rede.
- **Fluxo na tela:** `KitForm` → `Generator.generate` valida com `kitRequestSchema` (o mesmo do servidor) → `requestKit` (`lib/kit-client.ts`) → `POST /api/kit` → o kit vai para os blocos. "Regenerar" chama `requestKit(lastRequest, bloco)` e troca só aquele bloco. "Importar" passa pelo `importKit` antes de tocar no estado.
- **Estilo:** só classes geradas pelos tokens (`globals.css`). Botões compartilhados em `components/ui/button-styles.ts`.
- **Mascote:** `components/Mascot.tsx` mostra `public/mascote-animation.html` num `<iframe>` com fundo transparente. O HTML da autora limita o mascote a 420 px, então o iframe tem tamanho fixo e é ampliado com `scale`.
- **Desvio do print:** o bloco de ícones não mostra a fileira de prévia, porque exigiria o pacote de cada biblioteca.

## 5. Requisitos → onde estão

| Requisito | Onde | Situação |
|---|---|---|
| RF01 página inicial | `app/page.tsx`, `components/home/*` | pronto |
| RF02–RF04 formulário | `components/generator/KitForm.tsx` + `lib/form-schema.ts` | pronto |
| RF05 3 paletas com hex | `lib/ai-response.ts`, `generate-kit.ts`, `PalettesBlock.tsx` | pronto |
| RF06 cor de texto WCAG | `lib/contrast.ts` | pronto e testado |
| RF07 3 pares tipográficos | `ai-response.ts` (enum por papel), `FontPairsBlock.tsx` | pronto |
| RF08 2 bibliotecas de ícones | `ai-response.ts`, `IconsBlock.tsx` | pronto |
| RF09 6–9 imagens com crédito | `lib/images/*`, `ImagesBlock.tsx` | pronto |
| RF10 referências + galerias | `generate-kit.ts`, `catalog.ts` (`galleryLinks`), `ReferencesBlock.tsx` | pronto |
| RF11 justificativas | `lib/ai/prompt.ts`, `Justification.tsx` | pronto |
| RF12 copiar códigos e nomes | `PalettesBlock.tsx`, `FontPairsBlock.tsx`, `useCopy.ts` | pronto |
| RF13 rejeitar ids fora do catálogo | `ai-response.ts` + nova tentativa em `generate-kit.ts` | pronto e testado |
| RF14 regenerar um bloco | `generateBlocks` + campo `block` da rota; `regenerate` no `Generator.tsx` | pronto |
| RF15 exportar/importar JSON | `lib/kit-file.ts`, `KitFileButtons.tsx` | pronto e testado |
| RNF01 chave só no servidor | `lib/providers.ts` (`server-only`), `.env.local` | pronto |
| RNF02 sem cadastro/dados pessoais | nenhum armazenamento | pronto |
| RNF03 modelo por variável | `GEMINI_MODEL` | pronto |
| RNF04 contraste da interface | tokens + foco visível em `globals.css` | pronto (conferir com a autora) |
| RNF06 carregamento e erros | `lib/http.ts`, `ResultCard.tsx`, aviso no `Generator.tsx` | pronto |

## 6. Como estender

- **Trocar ou adicionar provedor de IA:** criar `lib/ai/<nome>.ts` com uma classe que `implements BlockSuggester`, usando `SYSTEM_RULES`, `buildUserPrompt` e `responseJsonSchema`; escolher no `createKitDeps`.
- **Outro banco de imagens:** criar `lib/images/<nome>.ts` com `implements ImageSearch` e adicionar no `createImageSearch`.
- **Mudar quantidades:** só `BLOCK_COUNTS` em `lib/ai-response.ts` (vale para o esquema do Gemini e para a validação).
- **Novo campo no formulário:** `lib/form-schema.ts` + uso em `lib/ai/prompt.ts`.
- **Novo bloco:** nome em `BLOCK_NAMES` (`kit-types.ts`), esquema e quantidade em `ai-response.ts`, montagem em `generate-kit.ts`.

## 7. Decisões técnicas

- **Next.js 16 (App Router)** com Cache Components ligado (padrão do `create-next-app`). Rotas POST não usam cache. A doc da versão instalada fica em `node_modules/next/dist/docs/`.
- **Gemini pela REST `generateContent`**, via `fetch`, sem SDK (uma dependência a menos). A Google recomenda a API nova "Interactions" para projetos novos, mas a `generateContent` segue com suporte total e tem formato de resposta documentado. O modelo vem de `GEMINI_MODEL`.
- **Zod** é a fonte única do contrato: o mesmo esquema valida e gera o JSON Schema enviado ao Gemini (`z.toJSONSchema`).
- **Testes com `node:test`** (nativo, sem biblioteca). Por isso os imports em `lib/` usam a extensão `.ts` (`allowImportingTsExtensions` no `tsconfig`) e os JSONs são importados com `with { type: "json" }`.
- **Limite de 100 caracteres** em "Cores a evitar": proteção do pedido à IA, que o Figma não define (ajustável em `form-schema.ts`).
- **Imagens:** as 2–3 buscas da IA dividem até 9 fotos (3 por busca com 3 buscas = 9; 4 por busca com 2 buscas = 8).

## 8. Como rodar

```bash
npm install
cp .env.example .env.local   # preencher as chaves
npm run dev                  # http://localhost:3000
npm test                     # testes de lib/
npm run validate:catalogs    # confere data/
npm run build && npm run lint
```

# Palette.ai — regras do projeto (a IA lê isto antes de qualquer tarefa)

## O que é o projeto
Aplicação web que ajuda designers iniciantes na **ideação visual** de projetos de interface (TCC, IFPI).
O designer preenche um formulário e recebe um "kit" com 5 blocos de insumos, cada um com justificativa:
paletas de cores (com a cor de texto recomendada para cada cor), pares tipográficos, bibliotecas de ícones, imagens e referências.

**A IA do sistema NÃO cria interface e NÃO desenha nada.** Ela só ESCOLHE itens de catálogos prontos e EXPLICA a escolha.
O designer decide tudo (conceito Human-in-the-loop).

## Documentos que você deve ler
- `docs/ESPECIFICACAO.md` — o que o sistema faz, campos, formato do JSON, regras de validação.
- `docs/TOKENS-DO-FIGMA.md` — cores, fontes, espaçamentos do design. É a ÚNICA fonte de valores visuais.
- `docs/CATALOGOS.md` — catálogos em `data/` e como o Gemini os usa.
- `docs/TAREFAS.md` — lista de tarefas em ordem. Faça uma por vez.
- `docs/ARQUITETURA.md` — camadas, regra de dependência e onde cada coisa mora. Siga ao criar arquivos.

## Stack (não troque sem perguntar)
- Next.js (App Router) + TypeScript
- Tailwind CSS (cores, fontes e espaçamentos vêm dos tokens no `tailwind.config` / `globals.css`)
- API do Google Gemini, modelo da linha Flash, chamada SOMENTE no servidor (rota em `app/api/...`)
- Imagens: Unsplash ou Pexels (busca feita no servidor)
- Hospedagem: Vercel
- Sem login, sem cadastro, sem banco de dados

## Como trabalhar (muito importante)
1. Faça **uma tarefa por vez**, na ordem de `docs/TAREFAS.md`. Não adiante etapas.
2. Antes de programar, diga em 3 a 5 linhas o que vai fazer e quais arquivos vai criar ou mudar.
3. Se faltar informação (um valor do Figma, um nome, uma decisão), **pergunte**. Nunca invente.
4. Não mude arquivos que não fazem parte da tarefa.
5. Ao terminar, diga: o que foi feito, como testar, e o que ficou pendente.
6. Rode `npm run build` e `npm run lint` no fim. Se der erro, corrija antes de dizer que terminou.

## Regras de código
- TypeScript estrito. Nada de `any` sem motivo escrito em comentário.
- Componentes pequenos, um por arquivo, em `components/`. Lógica pura em `lib/`.
- Nomes de arquivos, variáveis e funções em inglês. Textos que o usuário vê, em português do Brasil.
- Comentários curtos em português explicando o PORQUÊ, não o óbvio.
- Nada de bibliotecas novas sem perguntar e explicar por que são necessárias.

## Regras de estilo (fidelidade ao Figma)
- Use SOMENTE cores, fontes, tamanhos, raios e espaçamentos de `docs/TOKENS-DO-FIGMA.md`.
- Nunca escreva valores soltos (ex.: `#7c3aed`, `p-[13px]`) se existir token equivalente.
- Se um valor do Figma não estiver nos tokens, pergunte em vez de aproximar.
- Logo e ilustrações vêm de arquivos exportados do Figma (`public/`). **Não redesenhe** em código.
- Foco em computador e navegadores atuais (requisito RNF05 do TCC). Layout responsivo é opcional, só depois de tudo pronto.
- Acessibilidade: texto com contraste mínimo 4,5:1, foco visível em botões e campos, `alt` nas imagens.

## Regras de segurança
- A chave do Gemini e as chaves de imagem ficam em `.env.local` (nunca no código, nunca no navegador).
- `.env.local` deve estar no `.gitignore`. Mantenha um `.env.example` sem valores reais.
- Valide toda entrada do formulário no servidor.
- Não registre dados pessoais. O sistema não pede nome nem e-mail.

## O que a IA do sistema (Gemini) pode e não pode fazer
- PODE: escolher itens dos catálogos pelo `id` e escrever a justificativa em português.
- NÃO PODE: inventar fontes, bibliotecas, sites ou links. Se o `id` não existir no catálogo, o resultado é rejeitado.
- NÃO PODE calcular contraste nem escolher a cor de texto. Isso é feito pelo código (`lib/contrast.ts`).
- Os catálogos de `data/` são curados pela autora: não altere nem acrescente itens sem pedir.

## Pronto significa
- Compila sem erro, passa no lint, funciona no navegador e confere com a tarefa em `docs/TAREFAS.md`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

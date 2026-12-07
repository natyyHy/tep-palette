# Palette.ai — regras do projeto

Leia este arquivo antes de qualquer tarefa. Os detalhes estão em `docs/`.

## O que é
Aplicação web que ajuda designers de interface a começar a parte visual de um projeto.
O designer preenche um formulário curto e recebe um kit com 5 blocos, cada item com uma justificativa:

1. Paletas de cores (com a cor de texto recomendada para cada cor)
2. Pares de fontes
3. Bibliotecas de ícones
4. Imagens
5. Sites de referência

A IA do sistema só **escolhe itens de catálogos prontos e explica a escolha**. Ela não desenha nada. O designer decide.

## Escopo desta versão
Uma única tela, com o formulário e o kit gerado. Sem página inicial, login, cadastro ou banco de dados.

## Documentos
- `docs/ESPECIFICACAO.md`: o que a tela faz, campos, formato do JSON e validações.
- `docs/CATALOGOS.md`: catálogos em `data/` e como o Gemini usa.
- `docs/ARQUITETURA.md`: camadas e onde cada coisa fica.
- `docs/TOKENS-DO-FIGMA.md`: cores, fontes e medidas. É a única fonte de valores visuais.
- `docs/TAREFAS.md`: tarefas em ordem.

## Stack (não troque sem perguntar)
- Next.js (App Router) + TypeScript
- Tailwind CSS, com os tokens em `globals.css`
- Google Gemini (modelo Flash), chamado só no servidor, em `app/api/kit/route.ts`
- Unsplash para imagens
- Zod para validar dados
- Testes com `node:test` (nativo)

## Como trabalhar
1. Uma tarefa por vez, na ordem de `docs/TAREFAS.md`.
2. Antes de programar, diga em 3 a 5 linhas o que vai fazer e quais arquivos mexe.
3. Se faltar informação, pergunte. Não invente.
4. Não mexa em arquivos fora da tarefa.
5. No fim, diga o que fez, como testar e o que ficou pendente.
6. Rode `npm run build` e `npm run lint`. Corrija os erros antes de dizer que terminou.

## Código
- TypeScript estrito. Sem `any` sem comentário explicando.
- Um componente por arquivo, em `components/`. Lógica pura em `lib/`.
- Nomes de código em inglês. Textos da tela em português do Brasil.
- Comentários curtos em português, explicando o porquê.
- Não instale biblioteca nova sem perguntar.
- Regra de negócio não fica em componente nem em rota.

## Estilo
- Use só cores, fontes, tamanhos, raios e espaçamentos de `docs/TOKENS-DO-FIGMA.md`.
- Não escreva valor solto (`#7c3aed`, `p-[13px]`) se existir token.
- Logo e ilustrações vêm de `public/`. Não redesenhe em código.
- Foco em computador. Layout para celular é opcional.
- Texto com contraste mínimo de 4,5:1, foco visível, `alt` nas imagens.

## Segurança
- Chaves ficam em `.env.local`, nunca no código nem no navegador.
- `.env.local` no `.gitignore`. Mantenha `.env.example` sem valores reais.
- Valide toda entrada no servidor.
- Não peça nem guarde dados pessoais.

## Regras para a IA do sistema (Gemini)
- Pode: escolher itens pelo `id` e escrever a justificativa em português.
- Não pode: inventar fontes, bibliotecas, sites ou links. Id que não existe no catálogo é descartado.
- Não pode: calcular contraste nem escolher cor de texto. Isso é do código (`lib/contrast.ts`).
- Não altere nem acrescente itens em `data/`.

## Pronto significa
Compila, passa no lint, funciona no navegador e cumpre a tarefa de `docs/TAREFAS.md`.

# Tarefas

Faça uma por vez, nesta ordem. Só passe para a próxima quando a anterior funcionar.
Se a conversa ficar longa ou a IA se perder, abra uma nova e cole a tarefa atual de novo.

## T1 — Projeto e tokens
Leia `AGENTS.md` e `docs/TOKENS-DO-FIGMA.md`. Crie o projeto Next.js (App Router, TypeScript, Tailwind) sem apagar arquivos existentes. Crie `.env.example`, confirme que `.env.local` está no `.gitignore`. Configure os tokens em `globals.css` e as fontes pelo `next/font`. Não crie telas.
**Confere:** `npm run dev` abre sem erro.

## T2 — Cor de texto recomendada
Crie `lib/contrast.ts` seguindo a seção "Validações" da especificação, item 3, com testes em `node:test` para todos os exemplos listados.
**Confere:** `npm test` passa.

## T3 — Catálogos
Leia `docs/CATALOGOS.md`. Confirme que `data/`, `lib/catalog-types.ts` e `scripts/validate-catalogs.mjs` existem e rode o validador. Crie `lib/catalog.ts` com a versão compacta de cada catálogo. Não altere os catálogos.
**Confere:** o validador termina com "Catálogos válidos.".

## T4 — Formulário
Crie o formulário conforme a especificação, com validação (Zod) no navegador e no servidor e mensagens em português. Ainda não chame o Gemini: ao enviar, mostre os dados na tela.
**Confere:** campos obrigatórios bloqueiam o envio e só dá para escolher de 1 a 3 sensações.

## T5 — Rota com o Gemini
Crie `app/api/kit/route.ts` e a camada em `lib/` (interfaces, adaptador do Gemini, `generate-kit`, `providers`). Devolva os 5 blocos conforme o JSON da especificação, com os ids como `enum`. Valide, descarte ids inexistentes e refaça só o bloco incompleto (máximo 2 vezes). Calcule a cor de texto das paletas. Consulte a documentação atual do Google antes de escrever.
**Confere:** nenhuma fonte ou site fora dos catálogos aparece no resultado. Sem chave ou sem internet, aparece mensagem amigável.

## T6 — Imagens
Busque as imagens no Unsplash no servidor, a partir de `imageQueries`, com crédito do fotógrafo. Trate erro e falta de resultado sem derrubar o resto do kit.

## T7 — Tela do kit
Monte a tela do gerador usando só os tokens e os arquivos de `public/`: formulário à esquerda e os 5 blocos à direita, com justificativa em cada item, linha "Contraste do texto recomendado" nas paletas, copiar códigos ao passar o mouse e botão de copiar nomes das fontes. Inclua estados vazio, carregando e erro.
**Confere:** o visual bate com o print de referência em `public/referencias/Pagina Estado Inicial.png e Pagina Insumos Gerados.png.`

## T8 — Fechamento
Rode `npm run build`, `npm run lint` e `npm test`. Confirme que nenhuma chave aparece no navegador e atualize o README com como rodar e testar.

---
## Se algo der errado
- A IA mexeu no que não devia: "Desfaça as mudanças fora da tarefa atual e refaça só a tarefa."
- Visual diferente: mande o print do design e do resultado lado a lado e peça só a diferença mais incômoda.
- A IA inventou algo: peça para citar de qual arquivo ou documentação tirou a informação.

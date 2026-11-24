# Lista de tarefas (uma por vez, nesta ordem)

Como usar: abra o VS Code na pasta do projeto, abra o chat da extensão (Roo Code ou Cline), cole o texto da tarefa. Só passe para a próxima quando a anterior estiver funcionando.
Se a IA se perder ou a conversa ficar longa, abra uma conversa nova e cole de novo o texto da tarefa atual: ela relê o `AGENTS.md` e continua.

---
## T0 — Criar o projeto
**Cole:**
> Leia AGENTS.md e docs/ESPECIFICACAO.md. Tarefa T0: crie o projeto Next.js (App Router, TypeScript, Tailwind) nesta pasta, sem apagar os arquivos existentes. Crie `.env.example`, confirme que `.env.local` está no `.gitignore` e deixe a página inicial vazia. Não faça mais nada.

**Confira:** `npm run dev` abre no navegador sem erro.

## T1 — Tokens do Figma no Tailwind
**Antes:** preencha `docs/TOKENS-DO-FIGMA.md` e coloque os arquivos exportados em `public/`.
**Cole:**
> Leia docs/TOKENS-DO-FIGMA.md. Tarefa T1: configure no Tailwind e em `globals.css` as cores, fontes (carregue pelo `next/font`), espaçamentos e raios. Nomeie igual aos tokens. Liste o que ficou em branco e me pergunte. Não crie telas ainda.

**Confira:** os nomes das cores aparecem no autocompletar do Tailwind.

## T2 — Página inicial igual ao Figma
**Cole (e anexe `public/referencias/Palette.ai — Pagina Inicial.png`):**
> Tarefa T2: crie a página inicial igual à imagem anexa, usando somente os tokens e os arquivos de `public/`. Não redesenhe o logo nem o anel: use os arquivos. Ao terminar, liste as diferenças que você ainda enxerga entre sua página e a imagem.

**Confira:** abra o navegador ao lado do Figma. Para cada diferença, peça um ajuste só: "o espaço entre título e subtítulo está maior que no Figma, deve ser 16px". Repita até ficar bom.

## T3 — Formulário de contexto
**Cole:**
> Tarefa T3: crie a página do formulário conforme a seção 2 da especificação, usando `data/vocabulary.json` (12 termos) e `data/form-options.json` (listas do formulário). Validação no navegador e no servidor, mensagens em português. Ainda não chame o Gemini; ao enviar, mostre os dados na tela.

**Confira:** campos obrigatórios bloqueiam o envio; só dá para escolher de 1 a 3 sensações.

## T4 — Cor de texto recomendada (código puro + testes)
**Cole:**
> Tarefa T4: crie `lib/contrast.ts` seguindo exatamente a seção 6, item 3, da especificação: função da razão WCAG e função que recebe uma cor hexadecimal e devolve a cor de texto recomendada (branco ou preto, a de maior razão). Crie testes para: preto sobre branco = 21:1, cor igual = 1:1, e os exemplos da especificação (#1E3A5F, #F5F5DC, #E67E22). Pergunte antes de instalar biblioteca de testes.

**Confira você mesma:** preto/branco dá 21 e cor igual dá 1; o azul-escuro recebe texto branco e o bege recebe texto preto. Se não der, a fórmula está errada.

## T5 — Catálogos
**Antes:** os arquivos já estão na pasta `data/` do kit. **Revise as tags e abra cada link** (veja a lista em `docs/CATALOGOS.md`).
**Cole:**
> Leia docs/CATALOGOS.md. Tarefa T5: confirme que a pasta `data/`, `lib/catalog-types.ts` e `scripts/validate-catalogs.mjs` estão no projeto e rode o validador. Crie `lib/catalog.ts`, que carrega os JSONs com os tipos de `lib/catalog-types.ts` e oferece uma função que devolve a versão compacta de cada catálogo (id, nome/estilo, tags e, nas referências, segmentos) para uso no pedido ao Gemini. Não altere nem acrescente itens nos catálogos.

**Confira:** `node scripts/validate-catalogs.mjs` termina com "Catálogos válidos.".

## T6 — Chamada ao Gemini (só o bloco de paletas primeiro)
**Cole:**
> Tarefa T6: crie a rota `app/api/kit/route.ts`. Ela recebe o formulário validado, monta o pedido ao Gemini com as regras de design e responde em JSON conforme o esquema da seção 5, usando a resposta estruturada do Gemini. Consulte a documentação oficial atual do Google antes de escrever. Comece só com o bloco `palettes` (5 cores por paleta); ligue com `lib/contrast.ts` para calcular a cor de texto recomendada de cada cor. Chave só no servidor, modelo em `GEMINI_MODEL`.

**Confira:** envie o formulário e veja 3 paletas de 5 cores, cada uma com a cor de texto recomendada (sem mostrar a razão). Teste também sem internet/sem chave e veja se aparece mensagem de erro amigável.

## T7 — Os outros 4 blocos
**Cole:**
> Tarefa T7: amplie a rota para devolver `fontPairs`, `iconLibraries`, `imageQueries` e `references`. Use `lib/catalog.ts` e as regras de `docs/CATALOGOS.md`; no esquema de resposta, declare os campos de id como lista fechada (enum) com os ids dos catálogos. Valide que todo id existe; se não existir, descarte e peça só aquele bloco de novo (máx. 2 vezes). Nada de links ou nomes inventados. Quando nenhuma referência combinar, monte os links de `design-galleries.json`.

**Confira:** procure no resultado se algum nome de fonte ou site não está nos seus catálogos.

## T8 — Imagens
**Cole:**
> Tarefa T8: busque as imagens no Unsplash (ou Pexels) no servidor, a partir dos `imageQueries`. Mostre crédito do fotógrafo conforme as regras do serviço. Trate erro e falta de resultado.

## T9 — Tela do kit
**Cole (e anexe o print da tela de resultado do Figma, se tiver):**
> Tarefa T9: crie a página do kit com os 5 blocos, cada item com sua justificativa e a linha "Contraste do texto recomendado" nas paletas (sem mostrar a razão), copiar o código da cor e da cor de texto recomendada ao passar o cursor, e botão de copiar nomes das fontes. Use os tokens. Inclua estados de carregando e erro.

## T10 — Regenerar um bloco (Etapa 2)
**Cole:**
> Tarefa T10: adicione o botão "Regenerar" em cada bloco. Ele pede só aquele bloco ao Gemini e mantém os outros iguais.

## T11 — Exportar e importar JSON (Etapa 2)
**Cole:**
> Tarefa T11: adicione "Exportar kit" (baixa JSON) e "Importar kit" (lê o JSON, valida o formato e os ids e mostra o kit). Rejeite arquivos inválidos com mensagem clara.

## T12 — Publicar
**Cole:**
> Tarefa T12: prepare o deploy na Vercel. Liste as variáveis de ambiente que preciso cadastrar lá e revise se nenhuma chave está exposta no navegador. Rode build e lint.

**Antes dos testes com participantes:** use uma chave do Gemini **separada** (outro projeto no Google AI Studio) da que você usa para programar, para que a cota dos testes não acabe antes da hora.

---
## Se algo der errado
- A IA mudou coisa que você não pediu → diga: "Desfaça as mudanças fora da tarefa atual e refaça só a tarefa."
- O visual ficou diferente → mande o print do Figma e do resultado lado a lado e peça só a diferença que mais incomoda.
- A IA inventou algo → peça para citar de qual arquivo ou documentação tirou a informação.
- Acabou o limite do dia → faça os ajustes pequenos com o modelo local e volte nas tarefas grandes no dia seguinte.

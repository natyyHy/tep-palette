# O que falta a autora fornecer ou decidir

## Decidido pelo Claude nas telas (a autora ajusta depois)
A autora pediu para seguir os prints e usar as medidas que parecessem boas. O que o Figma/PDF não trazia ficou assim:

- **Foco visível:** contorno de 2 px na cor `gradient-2` (`#6ED0FF`), afastado 3 px (`:focus-visible` em `app/globals.css`).
- **Estados:** hover clareia o botão (fundo branco a 10% nos contornados); desabilitado fica a 50%; o chip selecionado usa `btn` (`#9C7ADF`). Com 3 sensações escolhidas, os outros chips ficam desabilitados.
- **Medidas de layout** (tiradas dos prints, a 1728 px): cabeçalho 92 px; logo 131 × 32; painel lateral 350 px; mascote 410 px na abertura, 180 px na chamada final e 118 px no gerador.
- **"Gerar Ideias":** degradê da borda diagonal (para cima e para a direita) antes de gerar, horizontal depois.
- **Ícones** (Lucide): 40 px nos cartões da home, 16 a 18 px nos botões e selects.
- **Vidro e sombra:** degradê do vidro na diagonal (canto superior esquerdo → inferior direito); sombra sem espalhamento.
- **Cor de erro:** rosa claro `#FFB7E7` (token `error`), com bom contraste sobre o fundo.
- **Ícones no kit:** a fileira de prévia do print ficou de fora, porque exigiria o pacote de cada biblioteca.
- **Imagens:** cada foto mostra "Foto: autor · Unsplash" (exigência do Unsplash e RF09), embora o print não mostre.

## Resolvido (rodada 3)
- Estilo e tags de CoreNeon e Noun Project: aprovados.
- Degradê, parada de 82,70%: `#FFB7E7` (atualizado em `TOKENS-DO-FIGMA.md`).
- Tabela de tamanhos da página inicial: conferida, fica como está.
- Serviços públicos: entraram Portal do Piauí (pi.gov.br) e Island.is (island.is/en); agora são 3 referências.
- Chave separada para os testes com participantes: guardada (comentada) no `.env.local`, para usar no deploy da Vercel na fase de testes (T12).

## Resolvido (rodada 2)
- Tokens do Figma: preenchidos em `TOKENS-DO-FIGMA.md` a partir de `palette-ai-especificacoes.pdf`.
- Chaves: Gemini (`gemini-3.6-flash`) e Unsplash configurados em `.env.local` (fora do Git).
- Vocabulário: "enérgico" (`energico`) virou "energético" (`energetico`) no vocabulário, nas tags e na especificação.
- Ícones: adicionadas CoreNeon e Noun Project.
- Limite de 100 caracteres em "Cores a evitar": aprovado.
- Mascote: entra como `<iframe>`.

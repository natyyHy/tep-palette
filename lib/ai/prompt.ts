import type { BlockName, SuggestContext } from "./block-suggester";

const QUANTITIES =
  "3 paletas, 3 pares de fontes, 2 bibliotecas de ícones, 2 a 3 buscas de imagem e 4 a 6 referências.";

export function buildPrompt(
  context: SuggestContext,
  onlyBlock?: BlockName,
): { system: string; user: string } {
  const system = [
    "Você é um assistente de design de interfaces que ajuda designers a montar um kit visual inicial.",
    "Regras obrigatórias:",
    "- Escolha itens apenas pelos ids fornecidos nos catálogos. Nunca invente fontes, bibliotecas, sites ou links.",
    "- Não calcule contraste nem escolha cor de texto; isso é feito pelo sistema.",
    "- Escreva todas as justificativas em português do Brasil, curtas, e cite o termo de sensação que motivou a escolha.",
    "- Prefira itens cujas tags combinem com as sensações escolhidas.",
    "- Referências: priorize o mesmo segmento do projeto e complete por tags.",
    "- Se nada combinar bem, escolha o mais próximo e explique isso na justificativa.",
    "- As buscas de imagem devem ser termos curtos em inglês.",
    "- Cada par de fontes precisa de uma fonte com papel heading e outra com papel body.",
    `- Quantidades esperadas: ${QUANTITIES}`,
    "- Responda somente com o JSON no formato pedido.",
    onlyBlock
      ? `- Nesta resposta, preencha apenas o bloco "${onlyBlock}" e devolva os demais como listas vazias.`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const feelings = context.feelings
    .map((feeling) => `- ${feeling.label}: ${feeling.hint}`)
    .join("\n");

  const user = [
    "Dados do projeto:",
    `- Tipo de projeto: ${context.projectType}`,
    `- Segmento: ${context.segment}`,
    `- Público: ${context.audience}`,
    "- Sensações desejadas:",
    feelings,
    context.avoidColors
      ? `- Cores a evitar: ${context.avoidColors}`
      : "- Cores a evitar: (não informado)",
    context.description
      ? `- Descrição: ${context.description}`
      : "- Descrição: (não informada)",
    "",
    "Catálogo de fontes (use os ids):",
    JSON.stringify(context.catalogs.fonts),
    "",
    "Catálogo de bibliotecas de ícones (use os ids):",
    JSON.stringify(context.catalogs.iconLibraries),
    "",
    "Catálogo de referências (use os ids):",
    JSON.stringify(context.catalogs.references),
    "",
    "Formato da resposta (JSON):",
    JSON.stringify(
      {
        palettes: [
          {
            name: "string",
            colors: ["#RRGGBB", "#RRGGBB", "#RRGGBB", "#RRGGBB", "#RRGGBB"],
            justification: "string",
          },
        ],
        fontPairs: [
          {
            headingFontId: "id",
            bodyFontId: "id",
            justification: "string",
          },
        ],
        iconLibraries: [{ libraryId: "id", justification: "string" }],
        imageQueries: [
          { query: "termo de busca em inglês", justification: "string" },
        ],
        references: [{ referenceId: "id", justification: "string" }],
      },
      null,
      2,
    ),
  ].join("\n");

  return { system, user };
}

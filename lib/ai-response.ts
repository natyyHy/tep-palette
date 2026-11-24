// Contrato da resposta da IA (ESPECIFICACAO, seção 5) e sua validação (RF13).
// Um esquema Zod por bloco é a fonte única: valida a resposta e gera o
// JSON Schema enviado ao Gemini, com os ids dos catálogos como enum.
import { z } from "zod";
import { fonts, iconLibraries, idsOf, references } from "./catalog.ts";
import type { BlockName } from "./kit-types.ts";

const justification = z.string().trim().min(1);
const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

// A regra "título + texto" do par sai do enum: só entram fontes com o papel certo.
const headingFontIds = idsOf(fonts.filter((f) => f.roles.includes("heading")));
const bodyFontIds = idsOf(fonts.filter((f) => f.roles.includes("body")));

const itemSchemas = {
  palettes: z.object({ name: z.string().trim().min(1), colors: z.array(hex).length(5), justification }),
  fontPairs: z.object({ headingFontId: z.enum(headingFontIds), bodyFontId: z.enum(bodyFontIds), justification }),
  iconLibraries: z.object({ libraryId: z.enum(idsOf(iconLibraries)), justification }),
  imageQueries: z.object({ query: z.string().trim().min(1), justification }),
  references: z.object({ referenceId: z.enum(idsOf(references)), justification }),
};

export type BlockItems = { [B in BlockName]: z.infer<(typeof itemSchemas)[B]> };

// Quantidades da ESPECIFICACAO, seção 5. Referências aceitam 0: sem nenhuma
// compatível, o servidor oferece as galerias de busca (RF10).
// Imagens: 2 a 3 buscas × até 3 fotos = 6 a 9 imagens.
export const BLOCK_COUNTS: Record<BlockName, { min: number; max: number }> = {
  palettes: { min: 3, max: 3 },
  fontPairs: { min: 3, max: 3 },
  iconLibraries: { min: 2, max: 2 },
  imageQueries: { min: 2, max: 3 },
  references: { min: 0, max: 6 },
};

/**
 * Mantém só os itens válidos (id inexistente = item descartado).
 * `complete` diz se sobraram itens suficientes ou se o bloco deve ser pedido de novo.
 */
export function parseBlockItems<B extends BlockName>(block: B, raw: unknown) {
  const { min, max } = BLOCK_COUNTS[block];
  const list = Array.isArray(raw) ? raw : [];
  const items = list
    .map((item) => itemSchemas[block].safeParse(item))
    .filter((r) => r.success)
    .map((r) => r.data as BlockItems[B])
    .slice(0, max);
  return { items, complete: Array.isArray(raw) && items.length >= min };
}

/** JSON Schema da resposta pedida ao Gemini, só com os blocos solicitados. */
export function responseJsonSchema(blocks: readonly BlockName[]) {
  const shape = Object.fromEntries(
    blocks.map((b) => [b, z.array(itemSchemas[b]).min(BLOCK_COUNTS[b].min).max(BLOCK_COUNTS[b].max)]),
  );
  // "$schema" não faz parte do que o Gemini aceita no esquema de resposta.
  const schema: Record<string, unknown> = z.toJSONSchema(z.object(shape));
  delete schema.$schema;
  return schema;
}

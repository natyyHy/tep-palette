// Exportar e importar o kit em JSON (RF15). O arquivo é tratado como não confiável:
// fontes, ícones e referências são refeitos a partir do catálogo pelo id (nome e link do
// arquivo são ignorados), a cor de texto é recalculada e só se aceitam fotos dos bancos conhecidos.
import { z } from "zod";
import { findFont, findIconLibrary, findReference, galleryLinks } from "./catalog.ts";
import { recommendedTextColor } from "./contrast.ts";
import { kitRequestSchema, type KitRequest } from "./form-schema.ts";
import type { Kit } from "./kit-types.ts";

const FORMAT = "palette-ai-kit";
const VERSION = 1;

const text = (max: number) => z.string().max(max);
const justification = text(1000);
const idRef = z.object({ id: z.string().max(60) });

// Só https e só os domínios dos bancos de imagens usados (evita link ou imagem injetada).
const httpsOn = (hosts: string[]) =>
  z.string().refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && hosts.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`));
    } catch {
      return false;
    }
  });

const photoSchema = z.object({
  url: httpsOn(["images.unsplash.com", "images.pexels.com"]),
  alt: text(300),
  author: text(120),
  authorUrl: httpsOn(["unsplash.com", "pexels.com"]),
  pageUrl: httpsOn(["unsplash.com", "pexels.com"]),
  provider: z.enum(["Unsplash", "Pexels"]),
});

const fileSchema = z.object({
  format: z.literal(FORMAT),
  version: z.literal(VERSION),
  request: kitRequestSchema,
  kit: z.object({
    palettes: z
      .array(
        z.object({
          name: text(80),
          colors: z.array(z.object({ hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/) })).length(5),
          justification,
        }),
      )
      .max(3),
    fontPairs: z.array(z.object({ heading: idRef, body: idRef, justification })).max(3),
    iconLibraries: z.array(z.object({ library: idRef, justification })).max(2),
    imageQueries: z.object({
      items: z.array(z.object({ query: text(120), justification, photos: z.array(photoSchema).max(9) })).max(3),
      error: text(300).optional(),
    }),
    references: z.object({ items: z.array(z.object({ reference: idRef, justification })).max(6) }),
  }),
});

export function exportKit(request: KitRequest, kit: Kit): string {
  return JSON.stringify({ format: FORMAT, version: VERSION, request, kit }, null, 2);
}

export type ImportResult = { ok: true; request: KitRequest; kit: Kit } | { ok: false; error: string };

class UnknownId extends Error {}

function fromCatalog<T>(find: (id: string) => T | undefined, id: string, what: string): T {
  const item = find(id);
  if (!item) throw new UnknownId(`O arquivo cita ${what} que não está no catálogo (“${id}”).`);
  return item;
}

export function importKit(json: string): ImportResult {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return { ok: false, error: "O arquivo não é um JSON válido." };
  }
  const parsed = fileSchema.safeParse(data);
  if (!parsed.success) {
    return { ok: false, error: "Este arquivo não é um kit do Palette.ai ou está corrompido." };
  }

  const { request, kit } = parsed.data;
  try {
    return {
      ok: true,
      request,
      kit: {
        palettes: kit.palettes.map((p) => ({
          ...p,
          colors: p.colors.map(({ hex }) => ({ hex: hex.toUpperCase(), textColor: recommendedTextColor(hex) })),
        })),
        fontPairs: kit.fontPairs.map((p) => ({
          heading: fromCatalog(findFont, p.heading.id, "uma fonte"),
          body: fromCatalog(findFont, p.body.id, "uma fonte"),
          justification: p.justification,
        })),
        iconLibraries: kit.iconLibraries.map((i) => ({
          library: fromCatalog(findIconLibrary, i.library.id, "uma biblioteca de ícones"),
          justification: i.justification,
        })),
        imageQueries: kit.imageQueries,
        references: {
          items: kit.references.items.map((r) => ({
            reference: fromCatalog(findReference, r.reference.id, "uma referência"),
            justification: r.justification,
          })),
          // Mesma regra da geração: com menos de 4 referências, oferece as galerias.
          galleries: kit.references.items.length < 4 ? galleryLinks(request.projectType, request.segment) : [],
        },
      },
    };
  } catch (error) {
    if (error instanceof UnknownId) return { ok: false, error: error.message };
    throw error;
  }
}

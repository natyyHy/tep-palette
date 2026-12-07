// Exportar e importar o kit em JSON (RF15). O arquivo é tratado como não confiável:
// fontes, ícones e referências são refeitos a partir do catálogo pelo id (nome e link do
// arquivo são ignorados), a cor de texto é recalculada e só se aceitam fotos dos bancos conhecidos.
import { z } from "zod";
import type { CatalogSnapshot } from "./catalog-types.ts";
import { recommendedTextColor } from "./contrast.ts";
import { formSchema, type FormValues } from "./form-schema.ts";
import type { Kit, KitReference } from "./kit-types.ts";

const FORMAT = "palette-ai-kit";
const VERSION = 1;

const text = (max: number) => z.string().max(max);
const justification = text(1000);
const idRef = text(60);

// Só https e só os domínios dos bancos de imagens usados (evita link ou imagem injetada).
const httpsOn = (hosts: string[]) =>
  z.string().refine((value) => {
    try {
      const url = new URL(value);
      return (
        url.protocol === "https:" &&
        hosts.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`))
      );
    } catch {
      return false;
    }
  }, "Link não permitido.");

const photoSchema = z.object({
  url: httpsOn([
    "images.unsplash.com",
    "plus.unsplash.com",
    "images.pexels.com",
  ]),
  alt: text(300),
  creditName: text(120),
  creditUrl: httpsOn(["unsplash.com", "pexels.com"]),
  pageUrl: httpsOn(["unsplash.com", "pexels.com"]).optional(),
  provider: z.enum(["Unsplash", "Pexels"]).optional(),
});

const fileSchema = z.object({
  format: z.literal(FORMAT),
  version: z.literal(VERSION),
  request: formSchema,
  kit: z.object({
    palettes: z
      .array(
        z.object({
          name: text(80),
          colors: z.array(z.string().regex(/^#[0-9A-Fa-f]{6}$/)).length(5),
          justification,
        }),
      )
      .max(3),
    fontPairs: z
      .array(
        z.object({ headingFontId: idRef, bodyFontId: idRef, justification }),
      )
      .max(3),
    iconLibraries: z
      .array(z.object({ libraryId: idRef, justification }))
      .max(2),
    images: z
      .array(
        z.object({
          query: text(120),
          justification,
          photos: z.array(photoSchema).max(9),
          error: text(300).optional(),
        }),
      )
      .max(3),
    references: z.object({
      items: z
        .array(z.object({ referenceId: idRef, justification }))
        .max(6),
      galleries: z
        .array(z.object({ galleryId: idRef, justification }))
        .max(3),
    }),
  }),
});

export function exportKit(request: FormValues, kit: Kit): string {
  const file = {
    format: FORMAT,
    version: VERSION,
    request,
    kit: {
      palettes: kit.palettes.map((p) => ({
        name: p.name,
        colors: p.colors.map((c) => c.hex),
        justification: p.justification,
      })),
      fontPairs: kit.fontPairs.map((p) => ({
        headingFontId: p.headingFont.id,
        bodyFontId: p.bodyFont.id,
        justification: p.justification,
      })),
      iconLibraries: kit.iconLibraries.map((i) => ({
        libraryId: i.library.id,
        justification: i.justification,
      })),
      images: kit.images.map((group) => ({
        query: group.query,
        justification: group.justification,
        photos: group.photos,
        ...(group.error ? { error: group.error } : {}),
      })),
      references: {
        items: kit.references.flatMap((r) =>
          !r.isGallery && r.id
            ? [{ referenceId: r.id, justification: r.justification }]
            : [],
        ),
        galleries: kit.references.flatMap((r) =>
          r.isGallery && r.galleryId
            ? [{ galleryId: r.galleryId, justification: r.justification }]
            : [],
        ),
      },
    },
  };
  return JSON.stringify(file, null, 2);
}

export type ImportResult =
  | { ok: true; request: FormValues; kit: Kit }
  | { ok: false; error: string };

class UnknownId extends Error {}

function fromCatalog<T>(map: Map<string, T>, id: string, what: string): T {
  const item = map.get(id);
  if (!item) {
    throw new UnknownId(`O arquivo cita ${what} que não está no catálogo (“${id}”).`);
  }
  return item;
}

function membershipError(
  request: FormValues,
  catalogs: CatalogSnapshot,
): string | null {
  const hasProject = catalogs.formOptions.projectTypes.some(
    (item) => item.id === request.projectType,
  );
  const hasSegment = catalogs.formOptions.segments.some(
    (item) => item.id === request.segment,
  );
  const hasAudience = catalogs.formOptions.audiences.some(
    (item) => item.id === request.audience,
  );
  const feelingIds = new Set(catalogs.vocabulary.map((term) => term.id));

  if (!hasProject || !hasSegment || !hasAudience) {
    return "O arquivo cita opções de formulário que não estão no catálogo.";
  }
  if (request.feelings.some((id) => !feelingIds.has(id))) {
    return "O arquivo cita sensações que não estão no catálogo.";
  }
  return null;
}

export function importKit(
  json: string,
  catalogs: CatalogSnapshot,
): ImportResult {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return { ok: false, error: "O arquivo não é um JSON válido." };
  }

  const parsed = fileSchema.safeParse(data);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Este arquivo não é um kit do Palette.ai ou está corrompido.",
    };
  }

  const { request, kit } = parsed.data;
  const membership = membershipError(request, catalogs);
  if (membership) return { ok: false, error: membership };

  const projectType = catalogs.formOptions.projectTypes.find(
    (item) => item.id === request.projectType,
  );
  const segment = catalogs.formOptions.segments.find(
    (item) => item.id === request.segment,
  );
  if (!projectType || !segment) {
    return { ok: false, error: "O arquivo cita opções de formulário que não estão no catálogo." };
  }

  const fonts = new Map(catalogs.fonts.map((font) => [font.id, font]));
  const icons = new Map(catalogs.iconLibraries.map((icon) => [icon.id, icon]));
  const referencesById = new Map(
    catalogs.references.map((reference) => [reference.id, reference]),
  );
  const galleriesById = new Map(
    catalogs.designGalleries.map((gallery) => [gallery.id, gallery]),
  );

  try {
    const references: KitReference[] = [];
    for (const item of kit.references.items) {
      const reference = fromCatalog(
        referencesById,
        item.referenceId,
        "uma referência",
      );
      references.push({
        id: reference.id,
        name: reference.name,
        url: reference.url,
        description: reference.description,
        tags: reference.tags,
        justification: item.justification,
      });
    }

    for (const item of kit.references.galleries) {
      const gallery = galleriesById.get(item.galleryId);
      if (!gallery) continue;
      const url = gallery.searchUrlTemplate.replace(
        "{query}",
        encodeURIComponent(`${projectType.label} ${segment.label}`),
      );
      references.push({
        galleryId: gallery.id,
        isGallery: true,
        name: gallery.name,
        url,
        description: `Busca por referências de ${projectType.label.toLowerCase()} no segmento de ${segment.label.toLowerCase()}.`,
        justification: item.justification,
      });
    }

    return {
      ok: true,
      request,
      kit: {
        palettes: kit.palettes.map((palette) => ({
          name: palette.name,
          colors: palette.colors.map((hex) => ({
            hex: hex.toUpperCase(),
            textColor: recommendedTextColor(hex).color,
          })),
          justification: palette.justification,
        })),
        fontPairs: kit.fontPairs.map((pair) => ({
          headingFont: fromCatalog(fonts, pair.headingFontId, "uma fonte"),
          bodyFont: fromCatalog(fonts, pair.bodyFontId, "uma fonte"),
          justification: pair.justification,
        })),
        iconLibraries: kit.iconLibraries.map((item) => ({
          library: fromCatalog(icons, item.libraryId, "uma biblioteca de ícones"),
          justification: item.justification,
        })),
        images: kit.images,
        references,
      },
    };
  } catch (error) {
    if (error instanceof UnknownId) return { ok: false, error: error.message };
    throw error;
  }
}

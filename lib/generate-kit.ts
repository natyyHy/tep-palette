import { recommendedTextColor } from "./contrast.ts";
import {
  aiEnvelopeSchema,
  fontPairItemSchema,
  iconLibraryItemSchema,
  imageQueryItemSchema,
  paletteItemSchema,
  referenceItemSchema,
} from "./ai-response.ts";
import type { BlockName, BlockSuggester, SuggestContext } from "./ai/block-suggester.ts";
import type { ImageSearch } from "./images/image-search.ts";
import type {
  CatalogSnapshot,
  DesignGallery,
  FontItem,
  IconLibrary,
  ReferenceItem,
} from "./catalog-types.ts";
import type {
  Kit,
  KitFontPair,
  KitIconLibrary,
  KitImageGroup,
  KitPalette,
  KitReference,
} from "./kit-types.ts";
import { ServiceError } from "./service-error.ts";

export interface GenerateKitInput {
  projectTypeId: string;
  projectType: string;
  segmentId: string;
  segment: string;
  audience: string;
  feelings: { label: string; hint: string }[];
  avoidColors?: string;
  description?: string;
}

export interface GenerateKitDeps {
  suggester: BlockSuggester;
  imageSearch: ImageSearch | null;
  catalogs: CatalogSnapshot;
}

interface ImageQuery {
  query: string;
  justification: string;
}

const PALETTE_COUNT = 3;
const FONT_PAIR_COUNT = 3;
const ICON_COUNT = 2;
const MIN_IMAGE_QUERIES = 2;
const MAX_IMAGE_QUERIES = 3;
const MIN_REFERENCES = 4;
const MAX_REFERENCES = 6;
const MAX_RETRIES = 2;

const BLOCK_LABELS: Record<BlockName, string> = {
  palettes: "as paletas de cores",
  fontPairs: "os pares de fontes",
  iconLibraries: "as bibliotecas de ícones",
  imageQueries: "as buscas de imagem",
  references: "as referências de sites",
};

function resolvePalettes(items: unknown[]): KitPalette[] {
  const result: KitPalette[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const parsed = paletteItemSchema.safeParse(item);
    if (!parsed.success) continue;
    const signature = parsed.data.colors.join("").toUpperCase();
    if (seen.has(signature)) continue;
    seen.add(signature);
    result.push({
      name: parsed.data.name,
      colors: parsed.data.colors.map((hex) => ({
        hex: hex.toUpperCase(),
        textColor: recommendedTextColor(hex).color,
      })),
      justification: parsed.data.justification,
    });
    if (result.length >= PALETTE_COUNT) break;
  }
  return result;
}

function resolveFontPairs(items: unknown[], fonts: FontItem[]): KitFontPair[] {
  const byId = new Map(fonts.map((font) => [font.id, font]));
  const result: KitFontPair[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const parsed = fontPairItemSchema.safeParse(item);
    if (!parsed.success) continue;
    const heading = byId.get(parsed.data.headingFontId);
    const body = byId.get(parsed.data.bodyFontId);
    if (!heading || !body) continue;
    if (!heading.roles.includes("heading") || !body.roles.includes("body")) continue;
    if (heading.id === body.id) continue;
    const signature = `${heading.id}|${body.id}`;
    if (seen.has(signature)) continue;
    seen.add(signature);
    result.push({
      headingFont: heading,
      bodyFont: body,
      justification: parsed.data.justification,
    });
    if (result.length >= FONT_PAIR_COUNT) break;
  }
  return result;
}

function resolveIcons(items: unknown[], icons: IconLibrary[]): KitIconLibrary[] {
  const byId = new Map(icons.map((icon) => [icon.id, icon]));
  const result: KitIconLibrary[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const parsed = iconLibraryItemSchema.safeParse(item);
    if (!parsed.success) continue;
    const library = byId.get(parsed.data.libraryId);
    if (!library || seen.has(library.id)) continue;
    seen.add(library.id);
    result.push({ library, justification: parsed.data.justification });
    if (result.length >= ICON_COUNT) break;
  }
  return result;
}

function resolveImageQueries(items: unknown[]): ImageQuery[] {
  const result: ImageQuery[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const parsed = imageQueryItemSchema.safeParse(item);
    if (!parsed.success) continue;
    const key = parsed.data.query.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push({
      query: parsed.data.query.trim(),
      justification: parsed.data.justification,
    });
    if (result.length >= MAX_IMAGE_QUERIES) break;
  }
  return result;
}

function resolveReferences(
  items: unknown[],
  references: ReferenceItem[],
): KitReference[] {
  const byId = new Map(references.map((reference) => [reference.id, reference]));
  const result: KitReference[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const parsed = referenceItemSchema.safeParse(item);
    if (!parsed.success) continue;
    const reference = byId.get(parsed.data.referenceId);
    if (!reference || seen.has(reference.id)) continue;
    seen.add(reference.id);
    result.push({
      id: reference.id,
      name: reference.name,
      url: reference.url,
      description: reference.description,
      justification: parsed.data.justification,
      tags: reference.tags,
    });
    if (result.length >= MAX_REFERENCES) break;
  }
  return result;
}

function padWithGalleries(
  references: KitReference[],
  input: GenerateKitInput,
  galleries: DesignGallery[],
): void {
  const query = `${input.projectType} ${input.segment}`;
  for (const gallery of galleries) {
    if (references.length >= MIN_REFERENCES) break;
    const url = gallery.searchUrlTemplate.replace(
      "{query}",
      encodeURIComponent(query),
    );
    references.push({
      galleryId: gallery.id,
      name: gallery.name,
      url,
      description: `Busca por referências de ${input.projectType.toLowerCase()} no segmento de ${input.segment.toLowerCase()}.`,
      justification: `Poucas referências do catálogo combinaram; usei a busca do ${gallery.name} para ampliar as opções.`,
      isGallery: true,
    });
  }
}

function pickMore<T>(current: T[], next: T[]): T[] {
  return next.length > current.length ? next : current;
}

function buildContext(input: GenerateKitInput, deps: GenerateKitDeps): SuggestContext {
  return {
    projectType: input.projectType,
    segment: input.segment,
    audience: input.audience,
    feelings: input.feelings,
    avoidColors: input.avoidColors,
    description: input.description,
    catalogs: {
      fonts: deps.catalogs.fonts.map((font) => ({
        id: font.id,
        name: font.name,
        category: font.category,
        roles: font.roles,
        tags: font.tags,
      })),
      iconLibraries: deps.catalogs.iconLibraries.map((icon) => ({
        id: icon.id,
        name: icon.name,
        style: icon.style,
        tags: icon.tags,
      })),
      references: deps.catalogs.references.map((reference) => ({
        id: reference.id,
        name: reference.name,
        description: reference.description,
        segments: reference.segments,
        tags: reference.tags,
      })),
    },
  };
}

async function fetchImages(
  queries: ImageQuery[],
  imageSearch: ImageSearch | null,
): Promise<KitImageGroup[]> {
  const images: KitImageGroup[] = [];
  for (const query of queries) {
    if (!imageSearch) {
      images.push({
        query: query.query,
        justification: query.justification,
        photos: [],
        error: "A busca de imagens não está configurada.",
      });
      continue;
    }
    try {
      const photos = await imageSearch.search(query.query);
      images.push({
        query: query.query,
        justification: query.justification,
        photos,
        ...(photos.length === 0
          ? { error: "Nenhuma imagem encontrada para esta busca." }
          : {}),
      });
    } catch (error) {
      images.push({
        query: query.query,
        justification: query.justification,
        photos: [],
        error:
          error instanceof ServiceError
            ? error.message
            : "Não foi possível buscar as imagens.",
      });
    }
  }
  return images;
}

export async function generateKit(
  input: GenerateKitInput,
  deps: GenerateKitDeps,
): Promise<Kit> {
  const context = buildContext(input, deps);

  const initial = aiEnvelopeSchema.safeParse(await deps.suggester.suggest(context));
  const data = initial.success ? initial.data : {};

  let palettes = resolvePalettes(data.palettes ?? []);
  let fontPairs = resolveFontPairs(data.fontPairs ?? [], deps.catalogs.fonts);
  let iconLibraries = resolveIcons(data.iconLibraries ?? [], deps.catalogs.iconLibraries);
  let imageQueries = resolveImageQueries(data.imageQueries ?? []);
  let references = resolveReferences(data.references ?? [], deps.catalogs.references);

  const blocks: { name: BlockName; enough: () => boolean }[] = [
    { name: "palettes", enough: () => palettes.length >= PALETTE_COUNT },
    { name: "fontPairs", enough: () => fontPairs.length >= FONT_PAIR_COUNT },
    { name: "iconLibraries", enough: () => iconLibraries.length >= ICON_COUNT },
    { name: "imageQueries", enough: () => imageQueries.length >= MIN_IMAGE_QUERIES },
    { name: "references", enough: () => references.length >= MIN_REFERENCES },
  ];

  for (const block of blocks) {
    let attempts = 0;
    while (!block.enough() && attempts < MAX_RETRIES) {
      attempts += 1;
      const extra = aiEnvelopeSchema.safeParse(
        await deps.suggester.suggest(context, block.name),
      );
      if (!extra.success) continue;
      const extraData = extra.data;

      switch (block.name) {
        case "palettes":
          palettes = pickMore(palettes, resolvePalettes(extraData.palettes ?? []));
          break;
        case "fontPairs":
          fontPairs = pickMore(
            fontPairs,
            resolveFontPairs(extraData.fontPairs ?? [], deps.catalogs.fonts),
          );
          break;
        case "iconLibraries":
          iconLibraries = pickMore(
            iconLibraries,
            resolveIcons(extraData.iconLibraries ?? [], deps.catalogs.iconLibraries),
          );
          break;
        case "imageQueries":
          imageQueries = pickMore(
            imageQueries,
            resolveImageQueries(extraData.imageQueries ?? []),
          );
          break;
        case "references":
          references = pickMore(
            references,
            resolveReferences(extraData.references ?? [], deps.catalogs.references),
          );
          break;
      }
    }
  }

  const missing: string[] = [];
  if (palettes.length < PALETTE_COUNT) missing.push("paletas de cores");
  if (fontPairs.length < FONT_PAIR_COUNT) missing.push("pares de fontes");
  if (iconLibraries.length < ICON_COUNT) missing.push("bibliotecas de ícones");
  if (imageQueries.length < MIN_IMAGE_QUERIES) missing.push("buscas de imagem");
  if (missing.length > 0) {
    throw new ServiceError(
      502,
      `A IA não conseguiu montar: ${missing.join(", ")}. Tente de novo.`,
    );
  }

  padWithGalleries(references, input, deps.catalogs.designGalleries);
  references = references.slice(0, MAX_REFERENCES);

  const images = await fetchImages(imageQueries, deps.imageSearch);

  return {
    palettes,
    fontPairs,
    iconLibraries,
    images,
    references,
  };
}

/** RF14: pede de novo um único bloco, mantendo o resto do kit como está. */
export async function regenerateKitBlock(
  input: GenerateKitInput,
  deps: GenerateKitDeps,
  block: BlockName,
): Promise<Partial<Kit>> {
  const context = buildContext(input, deps);
  const parsed = aiEnvelopeSchema.safeParse(
    await deps.suggester.suggest(context, block),
  );
  const data = parsed.success ? parsed.data : {};
  const failed = () =>
    new ServiceError(
      502,
      `A IA não conseguiu regenerar ${BLOCK_LABELS[block]}. Tente de novo.`,
    );

  switch (block) {
    case "palettes": {
      const palettes = resolvePalettes(data.palettes ?? []);
      if (palettes.length < PALETTE_COUNT) throw failed();
      return { palettes };
    }
    case "fontPairs": {
      const fontPairs = resolveFontPairs(data.fontPairs ?? [], deps.catalogs.fonts);
      if (fontPairs.length < FONT_PAIR_COUNT) throw failed();
      return { fontPairs };
    }
    case "iconLibraries": {
      const iconLibraries = resolveIcons(
        data.iconLibraries ?? [],
        deps.catalogs.iconLibraries,
      );
      if (iconLibraries.length < ICON_COUNT) throw failed();
      return { iconLibraries };
    }
    case "imageQueries": {
      const queries = resolveImageQueries(data.imageQueries ?? []);
      if (queries.length < MIN_IMAGE_QUERIES) throw failed();
      return { images: await fetchImages(queries, deps.imageSearch) };
    }
    case "references": {
      const references = resolveReferences(
        data.references ?? [],
        deps.catalogs.references,
      );
      padWithGalleries(references, input, deps.catalogs.designGalleries);
      return { references: references.slice(0, MAX_REFERENCES) };
    }
  }
}

// Caso de uso: gerar o kit (ou só alguns blocos, para o "Regenerar" da T10).
// Recebe a IA e o banco de imagens por parâmetro (KitDeps), então não depende
// de Gemini, Unsplash nem Next; nos testes, entram dublês.
import { type BlockItems, BLOCK_COUNTS, parseBlockItems } from "./ai-response.ts";
import type { BlockSuggester } from "./ai/block-suggester.ts";
import { findFont, findIconLibrary, findReference, galleryLinks } from "./catalog.ts";
import { recommendedTextColor } from "./contrast.ts";
import type { KitRequest } from "./form-schema.ts";
import type { ImageSearch } from "./images/image-search.ts";
import { type BlockName, BLOCK_NAMES, type Kit } from "./kit-types.ts";
import { ServiceError } from "./service-error.ts";

export interface KitDeps {
  suggester: BlockSuggester;
  images: ImageSearch;
}

const MAX_RETRIES = 2; // ESPECIFICACAO, seção 6.2
const MAX_PHOTOS = 9; // RF09: de 6 a 9 imagens
const MIN_REFERENCES = 4; // abaixo disso, oferece as galerias (RF10)

type RawKit = { [B in BlockName]?: BlockItems[B][] };

// Pede os blocos à IA; os que voltarem incompletos são pedidos de novo, sozinhos.
async function suggestValidated(blocks: readonly BlockName[], request: KitRequest, deps: KitDeps): Promise<RawKit> {
  const best: RawKit = {};
  let pending = [...blocks];
  for (let attempt = 0; attempt <= MAX_RETRIES && pending.length > 0; attempt++) {
    const raw = await deps.suggester.suggest(pending, request);
    pending = pending.filter((block) => {
      const { items, complete } = parseBlockItems(block, raw[block]);
      if (items.length >= (best[block]?.length ?? 0)) (best as Record<BlockName, unknown[]>)[block] = items;
      return !complete;
    });
  }
  // Sem nenhum item válido mesmo após as novas tentativas: não há o que mostrar.
  const empty = pending.filter((b) => BLOCK_COUNTS[b].min > 0 && !best[b]?.length);
  if (empty.length > 0) {
    throw new ServiceError("A IA não conseguiu montar sugestões válidas agora. Tente gerar de novo.", 502);
  }
  return best;
}

async function buildImages(items: BlockItems["imageQueries"][], deps: KitDeps): Promise<Kit["imageQueries"]> {
  const perQuery = Math.floor(MAX_PHOTOS / Math.max(items.length, 1));
  const results = await Promise.allSettled(items.map((i) => deps.images.search(i.query, perQuery)));
  const built = items.map((item, i) => {
    const r = results[i];
    return { ...item, photos: r.status === "fulfilled" ? r.value : [] };
  });
  if (built.every((b) => b.photos.length === 0)) {
    const failure = results.find((r) => r.status === "rejected");
    const message =
      failure?.reason instanceof ServiceError ? failure.reason.message : "Nenhuma imagem encontrada para estas buscas.";
    return { items: built, error: message };
  }
  return { items: built };
}

function buildReferences(items: BlockItems["references"][], request: KitRequest): Kit["references"] {
  const built = items.flatMap(({ referenceId, justification }) => {
    const reference = findReference(referenceId);
    return reference ? [{ reference, justification }] : [];
  });
  const galleries = built.length < MIN_REFERENCES ? galleryLinks(request.projectType, request.segment) : [];
  return { items: built, galleries };
}

export async function generateBlocks(
  blocks: readonly BlockName[],
  request: KitRequest,
  deps: KitDeps,
): Promise<Partial<Kit>> {
  const raw = await suggestValidated(blocks, request, deps);
  const kit: Partial<Kit> = {};

  if (raw.palettes) {
    kit.palettes = raw.palettes.map((p) => ({
      ...p,
      colors: p.colors.map((hex) => ({ hex: hex.toUpperCase(), textColor: recommendedTextColor(hex) })),
    }));
  }
  if (raw.fontPairs) {
    // Os ids já foram validados contra o catálogo; o "!" só convence o TypeScript.
    kit.fontPairs = raw.fontPairs.map((p) => ({
      heading: findFont(p.headingFontId)!,
      body: findFont(p.bodyFontId)!,
      justification: p.justification,
    }));
  }
  if (raw.iconLibraries) {
    kit.iconLibraries = raw.iconLibraries.map((i) => ({ library: findIconLibrary(i.libraryId)!, justification: i.justification }));
  }
  if (raw.imageQueries) kit.imageQueries = await buildImages(raw.imageQueries, deps);
  if (blocks.includes("references")) kit.references = buildReferences(raw.references ?? [], request);

  return kit;
}

export async function generateKit(request: KitRequest, deps: KitDeps): Promise<Kit> {
  return (await generateBlocks(BLOCK_NAMES, request, deps)) as Kit;
}

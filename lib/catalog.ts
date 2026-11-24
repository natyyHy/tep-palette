// Acesso aos catálogos curados de /data. É o único módulo que lê os JSONs;
// o resto do sistema pede itens por id aqui.
import type {
  DesignGalleryItem,
  FontItem,
  FormOption,
  IconLibraryItem,
  ReferenceItem,
  VocabularyTerm,
} from "./catalog-types.ts";
import vocabularyJson from "../data/vocabulary.json" with { type: "json" };
import formOptionsJson from "../data/form-options.json" with { type: "json" };
import fontsJson from "../data/fonts.json" with { type: "json" };
import iconsJson from "../data/icon-libraries.json" with { type: "json" };
import referencesJson from "../data/references.json" with { type: "json" };
import galleriesJson from "../data/design-galleries.json" with { type: "json" };

// O formato dos JSONs é garantido por scripts/validate-catalogs.mjs; aqui só tipamos.
export const vocabulary = vocabularyJson.terms as VocabularyTerm[];
export const formOptions = formOptionsJson as {
  projectTypes: FormOption[];
  segments: FormOption[];
  audiences: FormOption[];
};
export const fonts = fontsJson.items as FontItem[];
export const iconLibraries = iconsJson.items as IconLibraryItem[];
export const references = referencesJson.items as ReferenceItem[];
export const designGalleries = galleriesJson.items as DesignGalleryItem[];

type WithId = { id: string };

// Tupla não vazia: é o formato que z.enum espera.
export const idsOf = (items: WithId[]) => items.map((i) => i.id) as [string, ...string[]];

function byId<T extends WithId>(items: T[]) {
  const map = new Map(items.map((i) => [i.id, i]));
  return (id: string): T | undefined => map.get(id);
}

export const findFont = byId(fonts);
export const findIconLibrary = byId(iconLibraries);
export const findReference = byId(references);
export const findTerm = byId(vocabulary);

export const labelOf = (options: FormOption[], id: string) => options.find((o) => o.id === id)?.label ?? id;

/** Links de busca nas galerias de design (RF10), montados com tipo de projeto + segmento. */
export function galleryLinks(projectType: string, segment: string) {
  const query = encodeURIComponent(
    `${labelOf(formOptions.projectTypes, projectType)} ${labelOf(formOptions.segments, segment)}`,
  );
  return designGalleries.map((g) => ({ name: g.name, url: g.searchUrlTemplate.replace("{query}", query) }));
}

// Versão enxuta enviada ao Gemini (CATALOGOS.md, "Como o pedido é montado").
export function compactCatalogs() {
  return {
    fonts: fonts.map(({ id, name, category, roles, tags }) => ({ id, name, category, roles, tags })),
    iconLibraries: iconLibraries.map(({ id, name, style, tags }) => ({ id, name, style, tags })),
    references: references.map(({ id, name, segments, tags }) => ({ id, name, segments, tags })),
  };
}

import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type {
  CatalogSnapshot,
  CompactCatalogs,
  DesignGallery,
  FontItem,
  FormOptions,
  IconLibrary,
  ReferenceItem,
  VocabularyTerm,
} from "./catalog-types";

const DATA_DIR = join(process.cwd(), "data");

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(join(DATA_DIR, file), "utf8")) as T;
}

let snapshot: CatalogSnapshot | null = null;

export function getCatalogs(): CatalogSnapshot {
  if (!snapshot) {
    snapshot = {
      vocabulary: readJson<{ terms: VocabularyTerm[] }>("vocabulary.json").terms,
      formOptions: readJson<FormOptions>("form-options.json"),
      fonts: readJson<{ items: FontItem[] }>("fonts.json").items,
      iconLibraries: readJson<{ items: IconLibrary[] }>("icon-libraries.json").items,
      references: readJson<{ items: ReferenceItem[] }>("references.json").items,
      designGalleries: readJson<{ items: DesignGallery[] }>("design-galleries.json").items,
    };
  }
  return snapshot;
}

export function toCompactCatalogs(source: CatalogSnapshot): CompactCatalogs {
  return {
    fonts: source.fonts.map((font) => ({
      id: font.id,
      name: font.name,
      category: font.category,
      roles: font.roles,
      tags: font.tags,
    })),
    iconLibraries: source.iconLibraries.map((icon) => ({
      id: icon.id,
      name: icon.name,
      style: icon.style,
      tags: icon.tags,
    })),
    references: source.references.map((reference) => ({
      id: reference.id,
      name: reference.name,
      description: reference.description,
      segments: reference.segments,
      tags: reference.tags,
    })),
  };
}

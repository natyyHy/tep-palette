import type { FontItem, IconLibrary } from "./catalog-types";

export const BLOCK_NAMES = [
  "palettes",
  "fontPairs",
  "iconLibraries",
  "imageQueries",
  "references",
] as const;

export type BlockName = (typeof BLOCK_NAMES)[number];

export interface KitColor {
  hex: string;
  textColor: string;
}

export interface KitPalette {
  name: string;
  colors: KitColor[];
  justification: string;
}

export interface KitFontPair {
  headingFont: FontItem;
  bodyFont: FontItem;
  justification: string;
}

export interface KitIconLibrary {
  library: IconLibrary;
  justification: string;
}

export interface KitImage {
  url: string;
  alt: string;
  creditName: string;
  creditUrl: string;
  pageUrl?: string;
  provider?: string;
}

export interface KitImageGroup {
  query: string;
  justification: string;
  photos: KitImage[];
  error?: string;
}

export interface KitReference {
  /** Id no catálogo (ausente nas galerias). */
  id?: string;
  /** Id da galeria em `design-galleries.json` (ausente nas referências do catálogo). */
  galleryId?: string;
  name: string;
  url: string;
  description: string;
  justification: string;
  tags?: string[];
  isGallery?: boolean;
}

export interface Kit {
  palettes: KitPalette[];
  fontPairs: KitFontPair[];
  iconLibraries: KitIconLibrary[];
  images: KitImageGroup[];
  references: KitReference[];
}

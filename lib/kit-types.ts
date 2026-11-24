// Formato do kit que a rota devolve para a tela (já validado e enriquecido pelo código).
import type { FontItem, IconLibraryItem, ReferenceItem } from "./catalog-types.ts";
import type { TextColor } from "./contrast.ts";
import type { Photo } from "./images/image-search.ts";

// Nomes iguais às chaves do JSON do Gemini (ESPECIFICACAO, seção 5).
export const BLOCK_NAMES = ["palettes", "fontPairs", "iconLibraries", "imageQueries", "references"] as const;
export type BlockName = (typeof BLOCK_NAMES)[number];

export interface Palette {
  name: string;
  colors: Array<{ hex: string; textColor: TextColor }>;
  justification: string;
}

export interface FontPair {
  heading: FontItem;
  body: FontItem;
  justification: string;
}

export interface IconSuggestion {
  library: IconLibraryItem;
  justification: string;
}

export interface ImageSuggestion {
  query: string;
  justification: string;
  photos: Photo[];
}

export interface ReferencesBlock {
  items: Array<{ reference: ReferenceItem; justification: string }>;
  // Preenchido quando há menos de 4 referências compatíveis (RF10).
  galleries: Array<{ name: string; url: string }>;
}

export interface ImagesBlock {
  items: ImageSuggestion[];
  // A busca de imagens pode falhar sem derrubar o kit (ESPECIFICACAO, 6.4).
  error?: string;
}

export interface Kit {
  palettes: Palette[];
  fontPairs: FontPair[];
  iconLibraries: IconSuggestion[];
  imageQueries: ImagesBlock;
  references: ReferencesBlock;
}

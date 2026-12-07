import type { CompactCatalogs } from "../catalog-types";
import type { BlockName } from "../kit-types";

export type { BlockName };

export interface SuggestContext {
  projectType: string;
  segment: string;
  audience: string;
  feelings: { label: string; hint: string }[];
  avoidColors?: string;
  description?: string;
  catalogs: CompactCatalogs;
}

export interface BlockSuggester {
  suggest(context: SuggestContext, onlyBlock?: BlockName): Promise<unknown>;
}

export interface VocabularyTerm {
  id: string;
  label: string;
  hint: string;
}

export interface FormOption {
  id: string;
  label: string;
}

export interface FormOptions {
  projectTypes: FormOption[];
  segments: FormOption[];
  audiences: FormOption[];
}

export type FontRole = "heading" | "body";

export interface FontItem {
  id: string;
  name: string;
  category: string;
  roles: FontRole[];
  tags: string[];
  url: string;
}

export interface IconLibrary {
  id: string;
  name: string;
  url: string;
  style: string;
  tags: string[];
}

export interface ReferenceItem {
  id: string;
  name: string;
  url: string;
  description: string;
  segments: string[];
  tags: string[];
}

export interface DesignGallery {
  id: string;
  name: string;
  url: string;
  searchUrlTemplate: string;
}

export interface CatalogSnapshot {
  vocabulary: VocabularyTerm[];
  formOptions: FormOptions;
  fonts: FontItem[];
  iconLibraries: IconLibrary[];
  references: ReferenceItem[];
  designGalleries: DesignGallery[];
}

export interface CompactFont {
  id: string;
  name: string;
  category: string;
  roles: FontRole[];
  tags: string[];
}

export interface CompactIcon {
  id: string;
  name: string;
  style: string;
  tags: string[];
}

export interface CompactReference {
  id: string;
  name: string;
  description: string;
  segments: string[];
  tags: string[];
}

export interface CompactCatalogs {
  fonts: CompactFont[];
  iconLibraries: CompactIcon[];
  references: CompactReference[];
}

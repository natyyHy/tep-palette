// Tipos dos catálogos em /data. Servem para o TypeScript avisar quando
// um arquivo JSON estiver fora do formato esperado.

/** Termo do vocabulário controlado (12 adjetivos de sensação). */
export interface VocabularyTerm {
  id: string; // usado como "tag" nos catálogos, ex.: "confiavel"
  label: string; // texto exibido na tela, ex.: "confiável"
  hint: string; // explicação curta, enviada ao Gemini para ele entender o termo
}

export interface FormOption {
  id: string;
  label: string;
}

export interface FontItem {
  id: string;
  name: string; // nome da família no Google Fonts
  category: "sans-serif" | "serif" | "display" | "handwriting";
  roles: Array<"heading" | "body">; // título, texto ou ambos
  tags: string[]; // ids do vocabulário
  url: string;
}

export interface IconLibraryItem {
  id: string;
  name: string;
  url: string;
  style: string; // descrição curta mostrada na tela
  tags: string[];
}

export interface ReferenceItem {
  id: string;
  name: string;
  url: string;
  description: string;
  segments: string[]; // ids de segmento do formulário
  tags: string[];
}

export interface DesignGalleryItem {
  id: string;
  name: string;
  url: string;
  searchUrlTemplate: string; // contém {query}
}

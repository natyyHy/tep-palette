// Porta do banco de imagens. Unsplash e Pexels implementam esta interface.

export interface Photo {
  url: string;
  alt: string;
  author: string;
  authorUrl: string;
  pageUrl: string; // página da foto no serviço
  provider: "Unsplash" | "Pexels"; // o crédito ao serviço é exigido pelos dois (RF09)
}

export interface ImageSearch {
  search(query: string, count: number): Promise<Photo[]>;
}

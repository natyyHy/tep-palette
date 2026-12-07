export interface ImageResult {
  url: string;
  alt: string;
  creditName: string;
  creditUrl: string;
  pageUrl?: string;
  provider?: string;
}

export interface ImageSearch {
  search(query: string): Promise<ImageResult[]>;
}

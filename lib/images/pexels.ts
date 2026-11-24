// Adaptador Pexels. Regras da API: crédito ao fotógrafo e link para o Pexels.
import { fetchJson } from "../http.ts";
import type { ImageSearch, Photo } from "./image-search.ts";

interface PexelsResult {
  photos: Array<{
    alt: string;
    url: string;
    photographer: string;
    photographer_url: string;
    src: { large: string };
  }>;
}

export class PexelsSearch implements ImageSearch {
  private readonly apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async search(query: string, count: number): Promise<Photo[]> {
    const url = `https://api.pexels.com/v1/search?${new URLSearchParams({ query, per_page: String(count), orientation: "landscape" })}`;
    const data = (await fetchJson(url, { headers: { Authorization: this.apiKey } }, "o Pexels")) as PexelsResult;
    return data.photos.map((p) => ({
      url: p.src.large,
      alt: p.alt || query,
      author: p.photographer,
      authorUrl: p.photographer_url,
      pageUrl: p.url,
      provider: "Pexels",
    }));
  }
}

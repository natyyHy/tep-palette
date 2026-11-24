// Adaptador Unsplash. Regras da API: hotlink das URLs devolvidas e crédito ao
// fotógrafo e ao Unsplash com parâmetros utm.
import { fetchJson } from "../http.ts";
import type { ImageSearch, Photo } from "./image-search.ts";

const UTM = "utm_source=palette_ai&utm_medium=referral";

interface UnsplashResult {
  results: Array<{
    alt_description: string | null;
    urls: { regular: string };
    links: { html: string };
    user: { name: string; links: { html: string } };
  }>;
}

export class UnsplashSearch implements ImageSearch {
  private readonly accessKey: string;

  constructor(accessKey: string) {
    this.accessKey = accessKey;
  }

  async search(query: string, count: number): Promise<Photo[]> {
    const url = `https://api.unsplash.com/search/photos?${new URLSearchParams({ query, per_page: String(count), orientation: "landscape" })}`;
    const data = (await fetchJson(url, { headers: { Authorization: `Client-ID ${this.accessKey}` } }, "o Unsplash")) as UnsplashResult;
    return data.results.map((p) => ({
      url: p.urls.regular,
      alt: p.alt_description ?? query,
      author: p.user.name,
      authorUrl: `${p.user.links.html}?${UTM}`,
      pageUrl: `${p.links.html}?${UTM}`,
      provider: "Unsplash",
    }));
  }
}

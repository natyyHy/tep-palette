import "server-only";
import { fetchJson } from "../http";
import type { ImageResult, ImageSearch } from "./image-search";

interface UnsplashPhoto {
  urls?: { regular?: string };
  alt_description?: string | null;
  description?: string | null;
  links?: { html?: string };
  user?: { name?: string; links?: { html?: string } };
}

interface UnsplashResponse {
  results?: UnsplashPhoto[];
}

export class UnsplashSearch implements ImageSearch {
  private readonly accessKey: string;

  constructor(accessKey: string) {
    this.accessKey = accessKey;
  }

  async search(query: string): Promise<ImageResult[]> {
    const url =
      "https://api.unsplash.com/search/photos" +
      `?query=${encodeURIComponent(query)}` +
      "&per_page=3&orientation=landscape&content_filter=high" +
      `&client_id=${encodeURIComponent(this.accessKey)}`;

    const data = await fetchJson<UnsplashResponse>(url, {
      serviceName: "Unsplash",
      timeoutMs: 20000,
    });

    return (data.results ?? []).flatMap((photo) => {
      const imageUrl = photo.urls?.regular;
      const creditName = photo.user?.name;
      const creditUrl = photo.user?.links?.html;
      if (!imageUrl || !creditName || !creditUrl) return [];
      return [
        {
          url: imageUrl,
          alt: photo.alt_description ?? photo.description ?? query,
          creditName,
          creditUrl,
          ...(photo.links?.html ? { pageUrl: photo.links.html } : {}),
          provider: "Unsplash",
        },
      ];
    });
  }
}

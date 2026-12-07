import "server-only";
import { ServiceError } from "./service-error";
import { GeminiSuggester } from "./ai/gemini";
import { UnsplashSearch } from "./images/unsplash";
import type { BlockSuggester } from "./ai/block-suggester";
import type { ImageSearch } from "./images/image-search";

export interface Providers {
  suggester: BlockSuggester;
  imageSearch: ImageSearch | null;
}

export function getProviders(): Providers {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";

  if (!geminiKey) {
    throw new ServiceError(
      503,
      "A geração de ideias não está configurada. Defina GEMINI_API_KEY no arquivo .env.local.",
    );
  }

  const unsplashKey = process.env.UNSPLASH_ACCESS_KEY?.trim();

  return {
    suggester: new GeminiSuggester(geminiKey, model),
    imageSearch: unsplashKey ? new UnsplashSearch(unsplashKey) : null,
  };
}

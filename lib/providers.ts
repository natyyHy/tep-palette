// Raiz de composição: o ÚNICO lugar que sabe quais implementações usar.
// Trocar de IA ou de banco de imagens = mudar só este arquivo (e o .env).
import "server-only";
import { GeminiSuggester } from "./ai/gemini.ts";
import type { KitDeps } from "./generate-kit.ts";
import type { ImageSearch } from "./images/image-search.ts";
import { PexelsSearch } from "./images/pexels.ts";
import { UnsplashSearch } from "./images/unsplash.ts";
import { ServiceError } from "./service-error.ts";

function createImageSearch(env: NodeJS.ProcessEnv): ImageSearch {
  if (env.UNSPLASH_ACCESS_KEY) return new UnsplashSearch(env.UNSPLASH_ACCESS_KEY);
  if (env.PEXELS_API_KEY) return new PexelsSearch(env.PEXELS_API_KEY);
  // Sem chave de imagens o kit sai mesmo assim; só o bloco de imagens mostra o aviso.
  return {
    search: async () => {
      throw new ServiceError("A busca de imagens não está configurada no servidor.", 503);
    },
  };
}

export function createKitDeps(env: NodeJS.ProcessEnv = process.env): KitDeps {
  if (!env.GEMINI_API_KEY || !env.GEMINI_MODEL) {
    throw new ServiceError("A IA não está configurada no servidor. Defina GEMINI_API_KEY e GEMINI_MODEL.", 503);
  }
  return {
    suggester: new GeminiSuggester(env.GEMINI_API_KEY, env.GEMINI_MODEL),
    images: createImageSearch(env),
  };
}

import "server-only";
import { buildPrompt } from "./prompt";
import { buildGeminiResponseSchema } from "../ai-response";
import { fetchJson } from "../http";
import { ServiceError } from "../service-error";
import type { BlockName, BlockSuggester, SuggestContext } from "./block-suggester";

interface GeminiPart {
  text?: string;
}

interface GeminiResponse {
  candidates?: { content?: { parts?: GeminiPart[] } }[];
  promptFeedback?: { blockReason?: string };
}

export class GeminiSuggester implements BlockSuggester {
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model: string) {
    this.apiKey = apiKey;
    this.model = model;
  }

  async suggest(context: SuggestContext, onlyBlock?: BlockName): Promise<unknown> {
    const { system, user } = buildPrompt(context, onlyBlock);
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      this.model,
    )}:generateContent?key=${encodeURIComponent(this.apiKey)}`;

    const body = {
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: buildGeminiResponseSchema(context.catalogs),
        temperature: 1,
      },
    };

    const data = await fetchJson<GeminiResponse>(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      timeoutMs: 30000,
      serviceName: "Gemini",
    });

    if (data.promptFeedback?.blockReason) {
      throw new ServiceError(
        502,
        "A IA recusou o pedido. Revise a descrição e tente de novo.",
      );
    }

    const text =
      data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? "")
        .join("") ?? "";

    if (!text) {
      throw new ServiceError(
        502,
        "Não recebemos uma resposta da IA. Tente de novo.",
      );
    }

    try {
      return JSON.parse(text) as unknown;
    } catch {
      throw new ServiceError(
        502,
        "A IA devolveu um formato inválido. Tente de novo.",
      );
    }
  }
}

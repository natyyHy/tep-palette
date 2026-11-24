// Adaptador do Google Gemini (API REST generateContent com resposta estruturada).
// Doc: https://ai.google.dev/gemini-api/docs/structured-output
import { responseJsonSchema } from "../ai-response.ts";
import type { KitRequest } from "../form-schema.ts";
import { fetchJson } from "../http.ts";
import type { BlockName } from "../kit-types.ts";
import type { BlockSuggester } from "./block-suggester.ts";
import { buildUserPrompt, SYSTEM_RULES } from "./prompt.ts";

interface GenerateContentResponse {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
}

export class GeminiSuggester implements BlockSuggester {
  private readonly apiKey: string;
  private readonly model: string;

  constructor(apiKey: string, model: string) {
    this.apiKey = apiKey;
    this.model = model;
  }

  async suggest(blocks: readonly BlockName[], request: KitRequest) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent`;
    const body = {
      system_instruction: { parts: [{ text: SYSTEM_RULES }] },
      contents: [{ role: "user", parts: [{ text: buildUserPrompt(blocks, request) }] }],
      generationConfig: {
        responseMimeType: "application/json",
        responseJsonSchema: responseJsonSchema(blocks),
      },
    };
    const data = (await fetchJson(
      url,
      { method: "POST", headers: { "x-goog-api-key": this.apiKey, "Content-Type": "application/json" }, body: JSON.stringify(body) },
      "a IA",
    )) as GenerateContentResponse;

    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    try {
      return JSON.parse(text) as Partial<Record<BlockName, unknown>>;
    } catch {
      // Resposta cortada ou bloqueada: devolve vazio e o orquestrador pede de novo.
      return {};
    }
  }
}

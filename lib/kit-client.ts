// Chamada do navegador à rota /api/kit. As mensagens de erro já vêm prontas da rota.
import type { FormValues } from "./form-schema";
import type { BlockName, Kit } from "./kit-types";

export type FieldErrors = Record<string, string>;

export type KitResponse =
  | { ok: true; kit: Partial<Kit> }
  | { ok: false; error: string; fields?: FieldErrors };

export async function requestKit(
  values: FormValues,
  block?: BlockName,
): Promise<KitResponse> {
  try {
    const response = await fetch("/api/kit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, ...(block ? { block } : {}) }),
    });
    const data = (await response.json()) as {
      kit?: Partial<Kit>;
      error?: string;
      fields?: FieldErrors;
    };
    if (response.ok && data.kit) return { ok: true, kit: data.kit };
    return {
      ok: false,
      error: data.error ?? "Algo deu errado ao gerar o kit. Tente de novo.",
      fields: data.fields,
    };
  } catch {
    return {
      ok: false,
      error: "Não foi possível falar com o servidor. Verifique a conexão e tente de novo.",
    };
  }
}

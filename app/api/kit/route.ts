// POST /api/kit — gera o kit inteiro ou, com "block", só aquele bloco (T10).
// Rota fina: valida a entrada, chama o caso de uso e traduz erros em HTTP.
import { z } from "zod";
import { kitRequestSchema } from "@/lib/form-schema.ts";
import { generateBlocks } from "@/lib/generate-kit.ts";
import { BLOCK_NAMES } from "@/lib/kit-types.ts";
import { createKitDeps } from "@/lib/providers.ts";
import { ServiceError } from "@/lib/service-error.ts";

const bodySchema = kitRequestSchema.extend({
  block: z.enum(BLOCK_NAMES, { error: "Bloco inválido." }).optional(),
});

export async function POST(req: Request) {
  const json: unknown = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return Response.json(
      { error: "Confira os campos do formulário.", fields: z.flattenError(parsed.error).fieldErrors },
      { status: 400 },
    );
  }

  const { block, ...request } = parsed.data;
  try {
    const kit = await generateBlocks(block ? [block] : BLOCK_NAMES, request, createKitDeps());
    return Response.json({ kit });
  } catch (error) {
    if (error instanceof ServiceError) return Response.json({ error: error.message }, { status: error.status });
    console.error(error);
    return Response.json({ error: "Algo deu errado ao gerar o kit. Tente de novo." }, { status: 500 });
  }
}

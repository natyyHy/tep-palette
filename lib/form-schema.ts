// Regras do formulário de contexto (ESPECIFICACAO, seção 2).
// O mesmo esquema valida no navegador e no servidor.
import { z } from "zod";
import { formOptions, idsOf, vocabulary } from "./catalog.ts";

const optionalText = (max: number, message: string) =>
  z.string().trim().max(max, message).transform((v) => v || undefined).optional();

export const kitRequestSchema = z.object({
  projectType: z.enum(idsOf(formOptions.projectTypes), { error: "Escolha o tipo de projeto." }),
  segment: z.enum(idsOf(formOptions.segments), { error: "Escolha o segmento." }),
  audience: z.enum(idsOf(formOptions.audiences), { error: "Escolha o público do projeto." }),
  feelings: z
    .array(z.enum(idsOf(vocabulary), { error: "Sensação inválida." }), { error: "Escolha de 1 a 3 sensações." })
    .min(1, "Escolha pelo menos 1 sensação.")
    .max(3, "Escolha no máximo 3 sensações.")
    .refine((list) => new Set(list).size === list.length, "Não repita sensações."),
  // ponytail: 100 caracteres é um limite de segurança do pedido à IA; o Figma não define.
  avoidColors: optionalText(100, "Cores a evitar: use no máximo 100 caracteres."),
  description: optionalText(500, "A descrição pode ter no máximo 500 caracteres."),
});

export type KitRequest = z.infer<typeof kitRequestSchema>;

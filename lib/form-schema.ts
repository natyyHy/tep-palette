import { z } from "zod";

export const MAX_AVOID_COLORS = 100;
export const MAX_DESCRIPTION = 500;

export const formSchema = z.object({
  projectType: z.string().trim().min(1, "Escolha o tipo de projeto."),
  segment: z.string().trim().min(1, "Escolha o segmento."),
  audience: z.string().trim().min(1, "Escolha o público."),
  feelings: z
    .array(z.string().trim().min(1))
    .min(1, "Escolha de 1 a 3 sensações.")
    .max(3, "Escolha de 1 a 3 sensações."),
  avoidColors: z
    .string()
    .trim()
    .max(MAX_AVOID_COLORS, "Use no máximo 100 caracteres.")
    .optional(),
  description: z
    .string()
    .trim()
    .max(MAX_DESCRIPTION, "Use no máximo 500 caracteres.")
    .optional(),
});

export type FormValues = z.infer<typeof formSchema>;

export function fieldErrorsFromZod(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !fields[key]) {
      fields[key] = issue.message;
    }
  }
  return fields;
}

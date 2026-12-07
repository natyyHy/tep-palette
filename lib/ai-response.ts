import { z } from "zod";
import type { CompactCatalogs } from "./catalog-types";

const hexColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Cor hexadecimal inválida.");

export const paletteItemSchema = z.object({
  name: z.string().min(1),
  colors: z.array(hexColorSchema).length(5),
  justification: z.string().min(1),
});

export const fontPairItemSchema = z.object({
  headingFontId: z.string().min(1),
  bodyFontId: z.string().min(1),
  justification: z.string().min(1),
});

export const iconLibraryItemSchema = z.object({
  libraryId: z.string().min(1),
  justification: z.string().min(1),
});

export const imageQueryItemSchema = z.object({
  query: z.string().min(1),
  justification: z.string().min(1),
});

export const referenceItemSchema = z.object({
  referenceId: z.string().min(1),
  justification: z.string().min(1),
});

export const aiEnvelopeSchema = z.object({
  palettes: z.array(z.unknown()).optional(),
  fontPairs: z.array(z.unknown()).optional(),
  iconLibraries: z.array(z.unknown()).optional(),
  imageQueries: z.array(z.unknown()).optional(),
  references: z.array(z.unknown()).optional(),
});

export interface GeminiSchema {
  type: "OBJECT" | "ARRAY" | "STRING";
  description?: string;
  properties?: Record<string, GeminiSchema>;
  required?: string[];
  items?: GeminiSchema;
  enum?: string[];
}

export function buildGeminiResponseSchema(
  catalogs: CompactCatalogs,
): GeminiSchema {
  const headingIds = catalogs.fonts
    .filter((font) => font.roles.includes("heading"))
    .map((font) => font.id);
  const bodyIds = catalogs.fonts
    .filter((font) => font.roles.includes("body"))
    .map((font) => font.id);
  const iconIds = catalogs.iconLibraries.map((icon) => icon.id);
  const referenceIds = catalogs.references.map((reference) => reference.id);

  return {
    type: "OBJECT",
    properties: {
      palettes: {
        type: "ARRAY",
        description: "Três paletas de cinco cores em hexadecimal.",
        items: {
          type: "OBJECT",
          properties: {
            name: { type: "STRING" },
            colors: {
              type: "ARRAY",
              items: { type: "STRING" },
            },
            justification: { type: "STRING" },
          },
          required: ["name", "colors", "justification"],
        },
      },
      fontPairs: {
        type: "ARRAY",
        description: "Três pares de fontes: título e texto.",
        items: {
          type: "OBJECT",
          properties: {
            headingFontId: { type: "STRING", enum: headingIds },
            bodyFontId: { type: "STRING", enum: bodyIds },
            justification: { type: "STRING" },
          },
          required: ["headingFontId", "bodyFontId", "justification"],
        },
      },
      iconLibraries: {
        type: "ARRAY",
        description: "Duas bibliotecas de ícones.",
        items: {
          type: "OBJECT",
          properties: {
            libraryId: { type: "STRING", enum: iconIds },
            justification: { type: "STRING" },
          },
          required: ["libraryId", "justification"],
        },
      },
      imageQueries: {
        type: "ARRAY",
        description: "De duas a três buscas de imagem, em inglês.",
        items: {
          type: "OBJECT",
          properties: {
            query: { type: "STRING" },
            justification: { type: "STRING" },
          },
          required: ["query", "justification"],
        },
      },
      references: {
        type: "ARRAY",
        description: "De quatro a seis sites de referência.",
        items: {
          type: "OBJECT",
          properties: {
            referenceId: { type: "STRING", enum: referenceIds },
            justification: { type: "STRING" },
          },
          required: ["referenceId", "justification"],
        },
      },
    },
    required: [
      "palettes",
      "fontPairs",
      "iconLibraries",
      "imageQueries",
      "references",
    ],
  };
}

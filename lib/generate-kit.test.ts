import { test } from "node:test";
import assert from "node:assert/strict";
import type { BlockSuggester } from "./ai/block-suggester.ts";
import type {
  CatalogSnapshot,
  FontItem,
  IconLibrary,
  ReferenceItem,
} from "./catalog-types.ts";
import {
  generateKit,
  regenerateKitBlock,
  type GenerateKitDeps,
  type GenerateKitInput,
} from "./generate-kit.ts";
import { ServiceError } from "./service-error.ts";

const font = (id: string, roles: FontItem["roles"]): FontItem => ({
  id,
  name: id,
  category: "Sans-serif",
  roles,
  tags: [],
  url: `https://example.com/fonts/${id}`,
});

const fonts: FontItem[] = [
  font("heading-1", ["heading"]),
  font("heading-2", ["heading"]),
  font("heading-3", ["heading"]),
  font("body-1", ["body"]),
  font("body-2", ["body"]),
  font("body-3", ["body"]),
  font("both-1", ["heading", "body"]),
];

const icon = (id: string): IconLibrary => ({
  id,
  name: id,
  url: `https://example.com/icons/${id}`,
  style: "Linha",
  tags: [],
});

const reference = (id: string): ReferenceItem => ({
  id,
  name: id,
  url: `https://example.com/refs/${id}`,
  description: `Referência ${id}.`,
  segments: ["educacao"],
  tags: [],
});

const catalogs: CatalogSnapshot = {
  vocabulary: [{ id: "confiavel", label: "Confiável", hint: "Passa segurança." }],
  formOptions: {
    projectTypes: [{ id: "site", label: "Site" }],
    segments: [{ id: "educacao", label: "Educação" }],
    audiences: [{ id: "adultos", label: "Adultos" }],
  },
  fonts,
  iconLibraries: [icon("icon-1"), icon("icon-2"), icon("icon-3")],
  references: ["ref-1", "ref-2", "ref-3", "ref-4"].map(reference),
  designGalleries: [
    {
      id: "gallery-1",
      name: "Galeria 1",
      url: "https://example.com/gallery",
      searchUrlTemplate: "https://example.com/search/{query}",
    },
  ],
};

const input: GenerateKitInput = {
  projectTypeId: "site",
  projectType: "Site",
  segmentId: "educacao",
  segment: "Educação",
  audience: "Adultos",
  feelings: [{ label: "Confiável", hint: "Passa segurança." }],
};

const palette = (name: string, base: string) => ({
  name,
  colors: Array.from(
    { length: 5 },
    (_, index) => `#${base}${(index + 1).toString(16).padStart(2, "0")}`,
  ),
  justification: `Paleta ${name}.`,
});

const palettes = [
  palette("Azul", "1122"),
  palette("Verde", "3344"),
  palette("Rosa", "5566"),
];

const validPairs = [
  { headingFontId: "heading-1", bodyFontId: "body-1", justification: "Par 1." },
  { headingFontId: "heading-2", bodyFontId: "body-2", justification: "Par 2." },
  { headingFontId: "heading-3", bodyFontId: "body-3", justification: "Par 3." },
];

const validIcons = [
  { libraryId: "icon-1", justification: "Ícones 1." },
  { libraryId: "icon-2", justification: "Ícones 2." },
];

const validQueries = [
  { query: "classroom", justification: "Busca 1." },
  { query: "students", justification: "Busca 2." },
];

const validReferences = ["ref-1", "ref-2", "ref-3", "ref-4"].map((id) => ({
  referenceId: id,
  justification: `Referência ${id}.`,
}));

function aiResponse(overrides: Record<string, unknown> = {}) {
  return {
    palettes,
    fontPairs: validPairs,
    iconLibraries: validIcons,
    imageQueries: validQueries,
    references: validReferences,
    ...overrides,
  };
}

function deps(response: unknown): GenerateKitDeps {
  const suggester: BlockSuggester = {
    suggest: async () => response,
  };
  return { suggester, imageSearch: null, catalogs };
}

const pairIds = (pair: { headingFont: FontItem; bodyFont: FontItem }) =>
  `${pair.headingFont.id}/${pair.bodyFont.id}`;

test("descarta par de fontes com id fora do catálogo", async () => {
  const kit = await generateKit(
    input,
    deps(
      aiResponse({
        fontPairs: [
          {
            headingFontId: "fonte-fora-do-catalogo",
            bodyFontId: "body-1",
            justification: "Fonte inventada.",
          },
          ...validPairs,
        ],
      }),
    ),
  );

  assert.equal(kit.fontPairs.length, 3);
  assert.deepEqual(kit.fontPairs.map(pairIds), [
    "heading-1/body-1",
    "heading-2/body-2",
    "heading-3/body-3",
  ]);
});

test("descarta fonte usada no papel errado", async () => {
  const kit = await generateKit(
    input,
    deps(
      aiResponse({
        fontPairs: [
          {
            headingFontId: "body-1",
            bodyFontId: "body-1",
            justification: "Fonte de texto como título.",
          },
          {
            headingFontId: "heading-1",
            bodyFontId: "heading-1",
            justification: "Fonte de título como texto.",
          },
          ...validPairs,
        ],
      }),
    ),
  );

  assert.deepEqual(kit.fontPairs.map(pairIds), [
    "heading-1/body-1",
    "heading-2/body-2",
    "heading-3/body-3",
  ]);
});

test("descarta ícone fora do catálogo", async () => {
  const kit = await generateKit(
    input,
    deps(
      aiResponse({
        iconLibraries: [
          {
            libraryId: "icone-fora-do-catalogo",
            justification: "Biblioteca inventada.",
          },
          ...validIcons,
        ],
      }),
    ),
  );

  assert.deepEqual(
    kit.iconLibraries.map((item) => item.library.id),
    ["icon-1", "icon-2"],
  );
});

test("descarta referência fora do catálogo e completa com galeria", async () => {
  const kit = await generateKit(
    input,
    deps(
      aiResponse({
        references: [
          { referenceId: "referencia-fora", justification: "Inventada." },
          ...validReferences.slice(0, 3),
        ],
      }),
    ),
  );

  assert.equal(kit.references.length, 4);
  assert.deepEqual(
    kit.references.map((item) => item.id ?? item.galleryId),
    ["ref-1", "ref-2", "ref-3", "gallery-1"],
  );
  const gallery = kit.references[3];
  assert.equal(gallery.isGallery, true);
  assert.equal(gallery.url, "https://example.com/search/Site%20Educa%C3%A7%C3%A3o");
});

test("descarta paleta com cor fora do formato hexadecimal", async () => {
  const kit = await generateKit(
    input,
    deps(
      aiResponse({
        palettes: [
          {
            name: "Quebrada",
            colors: ["#111111", "#222222", "#zzzzzz", "#444444", "#555555"],
            justification: "Cor inválida.",
          },
          ...palettes,
        ],
      }),
    ),
  );

  assert.deepEqual(
    kit.palettes.map((item) => item.name),
    ["Azul", "Verde", "Rosa"],
  );
});

test("regenerar fontes descarta id fora do catálogo", async () => {
  const partial = await regenerateKitBlock(
    input,
    deps(
      aiResponse({
        fontPairs: [
          {
            headingFontId: "fonte-fora-do-catalogo",
            bodyFontId: "body-1",
            justification: "Fonte inventada.",
          },
          ...validPairs,
        ],
      }),
    ),
    "fontPairs",
  );

  assert.ok(partial.fontPairs);
  assert.deepEqual(partial.fontPairs.map(pairIds), [
    "heading-1/body-1",
    "heading-2/body-2",
    "heading-3/body-3",
  ]);
});

test("regenerar fontes falha se sobrar menos de três pares do catálogo", async () => {
  const promise = regenerateKitBlock(
    input,
    deps({
      fontPairs: [
        {
          headingFontId: "fonte-fora-do-catalogo",
          bodyFontId: "body-1",
          justification: "Fonte inventada.",
        },
        validPairs[0],
        validPairs[1],
      ],
    }),
    "fontPairs",
  );

  await assert.rejects(
    promise,
    (error: unknown) =>
      error instanceof ServiceError && /pares de fontes/.test(error.message),
  );
});

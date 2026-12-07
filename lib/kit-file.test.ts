import { test } from "node:test";
import assert from "node:assert/strict";
import type {
  CatalogSnapshot,
  DesignGallery,
  FontItem,
  IconLibrary,
  ReferenceItem,
} from "./catalog-types.ts";
import type { FormValues } from "./form-schema.ts";
import { exportKit, importKit } from "./kit-file.ts";
import type { Kit } from "./kit-types.ts";

const font: FontItem = {
  id: "inter",
  name: "Inter",
  category: "Sans-serif",
  roles: ["heading", "body"],
  tags: ["confiavel"],
  url: "https://fonts.google.com/specimen/Inter",
};

const icon: IconLibrary = {
  id: "lucide",
  name: "Lucide",
  url: "https://lucide.dev",
  style: "Linha",
  tags: ["confiavel"],
};

const reference: ReferenceItem = {
  id: "coursera",
  name: "Coursera",
  url: "https://www.coursera.org",
  description: "Cursos online com interface clara.",
  segments: ["educacao"],
  tags: ["confiavel"],
};

const gallery: DesignGallery = {
  id: "dribbble",
  name: "Dribbble",
  url: "https://dribbble.com",
  searchUrlTemplate: "https://dribbble.com/search/{query}",
};

const catalogs: CatalogSnapshot = {
  vocabulary: [{ id: "confiavel", label: "Confiável", hint: "Passa segurança." }],
  formOptions: {
    projectTypes: [{ id: "site", label: "Site" }],
    segments: [{ id: "educacao", label: "Educação" }],
    audiences: [{ id: "adultos", label: "Adultos" }],
  },
  fonts: [font],
  iconLibraries: [icon],
  references: [reference],
  designGalleries: [gallery],
};

const request: FormValues = {
  projectType: "site",
  segment: "educacao",
  audience: "adultos",
  feelings: ["confiavel"],
  avoidColors: "",
  description: "",
};

function makeKit(): Kit {
  return {
    palettes: [
      {
        name: "Terroso",
        colors: [
          { hex: "#1E3A5F", textColor: "#000000" },
          { hex: "#F5F5DC", textColor: "#FFFFFF" },
          { hex: "#E67E22", textColor: "#FFFFFF" },
          { hex: "#123456", textColor: "#FFFFFF" },
          { hex: "#ABCDEF", textColor: "#000000" },
        ],
        justification: "Tons calmos para uma plataforma de estudos.",
      },
    ],
    fontPairs: [
      { headingFont: font, bodyFont: font, justification: "Boa leitura em tela." },
    ],
    iconLibraries: [
      { library: icon, justification: "Ícones de linha consistentes." },
    ],
    images: [
      {
        query: "salas de aula",
        justification: "Ambientes de estudo reais.",
        photos: [
          {
            url: "https://images.unsplash.com/photo-1?w=800",
            alt: "Sala de aula iluminada",
            creditName: "Ana",
            creditUrl: "https://unsplash.com/@ana",
            pageUrl: "https://unsplash.com/photos/1",
            provider: "Unsplash",
          },
        ],
      },
    ],
    references: [
      {
        id: reference.id,
        name: reference.name,
        url: reference.url,
        description: reference.description,
        justification: "Interface clara e organizada.",
        tags: reference.tags,
      },
      {
        galleryId: gallery.id,
        isGallery: true,
        name: gallery.name,
        url: "https://dribbble.com/search/Site%20Educa%C3%A7%C3%A3o",
        description: "Busca por referências de site no segmento de educação.",
        justification: "Portfólio visual para comparar estilos.",
      },
    ],
  };
}

test("exporta ids e importa reidratando pelos catálogos", () => {
  const json = exportKit(request, makeKit());
  const file = JSON.parse(json);

  assert.equal(file.format, "palette-ai-kit");
  assert.equal(file.version, 1);
  assert.equal(file.kit.fontPairs[0].headingFontId, "inter");
  assert.equal(file.kit.iconLibraries[0].libraryId, "lucide");
  assert.equal(file.kit.references.items[0].referenceId, "coursera");
  assert.equal(file.kit.references.galleries[0].galleryId, "dribbble");
  assert.equal("name" in file.kit.fontPairs[0], false);

  const result = importKit(json, catalogs);
  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.deepEqual(result.request, request);
  assert.equal(result.kit.fontPairs[0].headingFont.name, "Inter");
  assert.equal(result.kit.iconLibraries[0].library.id, "lucide");
  assert.equal(result.kit.references[0].id, "coursera");
  assert.equal(result.kit.references[0].url, reference.url);
  assert.equal(result.kit.references[1].galleryId, "dribbble");
  assert.equal(
    result.kit.references[1].url,
    "https://dribbble.com/search/Site%20Educa%C3%A7%C3%A3o",
  );
  assert.equal(
    result.kit.images[0].photos[0].url,
    "https://images.unsplash.com/photo-1?w=800",
  );
});

test("recalcula a cor de texto em vez de confiar no arquivo", () => {
  const result = importKit(exportKit(request, makeKit()), catalogs);
  assert.equal(result.ok, true);
  if (!result.ok) return;

  assert.equal(result.kit.palettes[0].colors[0].textColor, "#FFFFFF");
  assert.equal(result.kit.palettes[0].colors[1].textColor, "#000000");
});

test("rejeita ids de fonte ou referência fora do catálogo", () => {
  const file = JSON.parse(exportKit(request, makeKit()));

  file.kit.fontPairs[0].headingFontId = "fonte-inventada";
  const fontResult = importKit(JSON.stringify(file), catalogs);
  assert.equal(fontResult.ok, false);
  if (!fontResult.ok) assert.match(fontResult.error, /catálogo/);

  file.kit.fontPairs[0].headingFontId = "inter";
  file.kit.references.items[0].referenceId = "referencia-inventada";
  const referenceResult = importKit(JSON.stringify(file), catalogs);
  assert.equal(referenceResult.ok, false);
  if (!referenceResult.ok) assert.match(referenceResult.error, /catálogo/);
});

test("rejeita fotos e créditos de servidores desconhecidos", () => {
  const file = JSON.parse(exportKit(request, makeKit()));
  file.kit.images[0].photos[0].url = "https://evil.example/foto.jpg";
  file.kit.images[0].photos[0].creditUrl = "https://evil.example/@ana";

  const result = importKit(JSON.stringify(file), catalogs);
  assert.equal(result.ok, false);
});

test("rejeita JSON inválido e arquivos de outro formato", () => {
  const broken = importKit("{", catalogs);
  assert.deepEqual(broken, {
    ok: false,
    error: "O arquivo não é um JSON válido.",
  });

  const wrong = importKit(JSON.stringify({ format: "outro", version: 1 }), catalogs);
  assert.equal(wrong.ok, false);
});

test("rejeita opções de formulário fora do catálogo", () => {
  const file = JSON.parse(exportKit(request, makeKit()));
  file.request.projectType = "banco";

  const result = importKit(JSON.stringify(file), catalogs);
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.error, /formulário/);
});

test("descarta galeria desconhecida em vez de confiar no link", () => {
  const file = JSON.parse(exportKit(request, makeKit()));
  file.kit.references.galleries[0].galleryId = "galeria-inventada";

  const result = importKit(JSON.stringify(file), catalogs);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.kit.references.length, 1);
  assert.equal(result.kit.references[0].id, "coursera");
});

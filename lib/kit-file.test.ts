// Exportar/importar (RF15): ida e volta e rejeição de arquivos inválidos ou adulterados.
import { test } from "node:test";
import assert from "node:assert/strict";
import { findFont, findIconLibrary, findReference } from "./catalog.ts";
import type { KitRequest } from "./form-schema.ts";
import { exportKit, importKit } from "./kit-file.ts";
import type { Kit } from "./kit-types.ts";

const request: KitRequest = { projectType: "site", segment: "educacao", audience: "adultos-jovens", feelings: ["confiavel"] };
const why = "combina com confiável";
const kit: Kit = {
  palettes: [{ name: "Azul", colors: ["#1E3A5F", "#F5F5DC", "#E67E22", "#FFFFFF", "#000000"].map((hex) => ({ hex, textColor: "#FFFFFF" as const })), justification: why }],
  fontPairs: [{ heading: findFont("inter")!, body: findFont("inter")!, justification: why }],
  iconLibraries: [{ library: findIconLibrary("lucide")!, justification: why }],
  imageQueries: {
    items: [{ query: "books", justification: why, photos: [{ url: "https://images.unsplash.com/photo-1", alt: "livros", author: "Ana", authorUrl: "https://unsplash.com/@ana", pageUrl: "https://unsplash.com/photos/1", provider: "Unsplash" }] }],
  },
  references: { items: [{ reference: findReference("coursera")!, justification: why }], galleries: [] },
};

// Edita o JSON exportado para simular um arquivo adulterado.
const tamper = (edit: (data: { kit: Record<string, unknown> & Kit }) => void) => {
  const data = JSON.parse(exportKit(request, kit));
  edit(data);
  return JSON.stringify(data);
};

test("ida e volta: importa o que foi exportado e recalcula a cor de texto", () => {
  const result = importKit(exportKit(request, kit));
  assert.ok(result.ok);
  assert.deepEqual(result.request, request);
  assert.equal(result.kit.palettes[0].colors[1].textColor, "#000000"); // #F5F5DC → preto, mesmo o arquivo dizendo branco
  assert.equal(result.kit.references.galleries.length, 3); // só 1 referência → galerias
});

test("nome e link do arquivo são ignorados: vêm do catálogo pelo id", () => {
  const result = importKit(tamper((d) => { d.kit.references.items[0].reference.url = "javascript:alert(1)"; }));
  assert.ok(result.ok);
  assert.equal(result.kit.references.items[0].reference.url, findReference("coursera")!.url);
});

test("id fora do catálogo é rejeitado com mensagem clara", () => {
  const result = importKit(tamper((d) => { d.kit.fontPairs[0].heading.id = "fonte-inventada"; }));
  assert.ok(!result.ok);
  assert.match(result.error, /fonte.*fonte-inventada/);
});

test("foto de outro domínio é rejeitada", () => {
  const result = importKit(tamper((d) => { d.kit.imageQueries.items[0].photos[0].url = "https://site-estranho.com/x.png"; }));
  assert.ok(!result.ok);
});

test("JSON quebrado e arquivo de outro formato", () => {
  assert.match((importKit("{ isto não é json") as { error: string }).error, /JSON válido/);
  assert.match((importKit('{"format":"outro"}') as { error: string }).error, /não é um kit/);
});

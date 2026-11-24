// Testa o caso de uso com dublês da IA e do banco de imagens (sem rede, sem chave).
import { test } from "node:test";
import assert from "node:assert/strict";
import type { BlockSuggester } from "./ai/block-suggester.ts";
import type { KitRequest } from "./form-schema.ts";
import { generateBlocks, generateKit, type KitDeps } from "./generate-kit.ts";
import type { ImageSearch, Photo } from "./images/image-search.ts";
import type { BlockName } from "./kit-types.ts";

const request: KitRequest = { projectType: "site", segment: "educacao", audience: "adultos-jovens", feelings: ["confiavel"] };

const why = "combina com confiável";
const validAnswer: Record<BlockName, unknown> = {
  palettes: Array.from({ length: 3 }, (_, i) => ({
    name: `Paleta ${i}`,
    colors: ["#1E3A5F", "#F5F5DC", "#E67E22", "#ffffff", "#000000"],
    justification: why,
  })),
  fontPairs: Array.from({ length: 3 }, () => ({ headingFontId: "inter", bodyFontId: "inter", justification: why })),
  iconLibraries: [
    { libraryId: "lucide", justification: why },
    { libraryId: "lucide", justification: why },
  ],
  imageQueries: [
    { query: "books", justification: why },
    { query: "classroom", justification: why },
    { query: "students", justification: why },
  ],
  references: Array.from({ length: 4 }, () => ({ referenceId: "coursera", justification: why })),
};

// IA de mentira: devolve as respostas da fila em ordem e registra o que foi pedido.
function fakeSuggester(answers: Array<Partial<Record<BlockName, unknown>>>) {
  const calls: BlockName[][] = [];
  const suggester: BlockSuggester = {
    suggest: async (blocks) => {
      calls.push([...blocks]);
      return answers.shift() ?? {};
    },
  };
  return { suggester, calls };
}

const photo: Photo = { url: "u", alt: "a", author: "x", authorUrl: "y", pageUrl: "z", provider: "Unsplash" };
const okImages: ImageSearch = { search: async (_q, n) => Array.from({ length: n }, () => photo) };
const deps = (suggester: BlockSuggester, images = okImages): KitDeps => ({ suggester, images });

test("kit completo: cor de texto calculada pelo código e 9 fotos", async () => {
  const { suggester } = fakeSuggester([validAnswer]);
  const kit = await generateKit(request, deps(suggester));
  assert.deepEqual(
    kit.palettes[0].colors.map((c) => c.textColor),
    ["#FFFFFF", "#000000", "#000000", "#000000", "#FFFFFF"],
  );
  assert.equal(kit.fontPairs[0].heading.name, "Inter");
  assert.equal(kit.imageQueries.items.flatMap((i) => i.photos).length, 9);
  assert.equal(kit.references.galleries.length, 0);
});

test("id inexistente: descarta e pede de novo só aquele bloco", async () => {
  const bad = { ...validAnswer, iconLibraries: [{ libraryId: "inventada", justification: why }, validAnswer.iconLibraries] };
  const { suggester, calls } = fakeSuggester([bad, { iconLibraries: validAnswer.iconLibraries }]);
  const kit = await generateKit(request, deps(suggester));
  assert.deepEqual(calls[1], ["iconLibraries"]);
  assert.equal(kit.iconLibraries.length, 2);
});

test("bloco sempre inválido: erro amigável após 2 novas tentativas", async () => {
  const { suggester, calls } = fakeSuggester([{ palettes: "lixo" }, { palettes: [] }, {}]);
  await assert.rejects(generateBlocks(["palettes"], request, deps(suggester)), /Tente gerar de novo/);
  assert.equal(calls.length, 3);
});

test("menos de 4 referências: oferece as galerias de busca com o contexto", async () => {
  const { suggester } = fakeSuggester([{ references: [] }]);
  const kit = await generateBlocks(["references"], request, deps(suggester));
  assert.equal(kit.references?.galleries.length, 3);
  assert.match(kit.references!.galleries[0].url, /Site%20Educa%C3%A7%C3%A3o/);
});

test("falha do banco de imagens não derruba o bloco", async () => {
  const { suggester } = fakeSuggester([{ imageQueries: validAnswer.imageQueries }]);
  const failing: ImageSearch = { search: async () => Promise.reject(new Error("fora do ar")) };
  const kit = await generateBlocks(["imageQueries"], request, deps(suggester, failing));
  assert.ok(kit.imageQueries?.error);
});

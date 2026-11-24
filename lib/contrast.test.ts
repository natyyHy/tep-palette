// Testes obrigatórios da ESPECIFICACAO, seção 6.3.
import { test } from "node:test";
import assert from "node:assert/strict";
import { contrastRatio, recommendedTextColor } from "./contrast.ts";

const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} ≠ ${expected}`);

test("preto sobre branco = 21:1", () => near(contrastRatio("#000000", "#FFFFFF"), 21));
test("cor igual sobre ela mesma = 1:1", () => near(contrastRatio("#1E3A5F", "#1E3A5F"), 1));

test("#1E3A5F → branco (≈11,5 contra ≈1,83)", () => {
  near(contrastRatio("#1E3A5F", "#FFFFFF"), 11.5);
  assert.equal(recommendedTextColor("#1E3A5F"), "#FFFFFF");
});

test("#F5F5DC → preto", () => assert.equal(recommendedTextColor("#F5F5DC"), "#000000"));

test("#E67E22 → preto (≈7,37 contra ≈2,85)", () => {
  near(contrastRatio("#E67E22", "#000000"), 7.37);
  assert.equal(recommendedTextColor("#E67E22"), "#000000");
});

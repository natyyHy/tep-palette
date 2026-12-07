import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BLACK,
  WHITE,
  contrastRatio,
  hexToRgb,
  recommendedTextColor,
} from "./contrast.ts";

const nearly = (actual: number, expected: number, tolerance = 0.05) =>
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `esperado ~${expected}, recebido ${actual}`,
  );

test("preto sobre branco tem razão 21", () => {
  nearly(contrastRatio(BLACK, WHITE), 21);
});

test("cor igual tem razão 1", () => {
  nearly(contrastRatio("#123456", "#123456"), 1);
});

test("#1E3A5F recomenda texto branco", () => {
  const result = recommendedTextColor("#1E3A5F");
  assert.equal(result.color, WHITE);
  nearly(result.ratio, 11.5);
  nearly(contrastRatio("#1E3A5F", BLACK), 1.83);
});

test("#F5F5DC recomenda texto preto", () => {
  assert.equal(recommendedTextColor("#F5F5DC").color, BLACK);
});

test("#E67E22 recomenda texto preto", () => {
  const result = recommendedTextColor("#E67E22");
  assert.equal(result.color, BLACK);
  nearly(result.ratio, 7.37);
  nearly(contrastRatio("#E67E22", WHITE), 2.85);
});

test("hexToRgb converte canais", () => {
  assert.deepEqual(hexToRgb("#1E3A5F"), { r: 30, g: 58, b: 95 });
});

test("hexToRgb rejeita valores inválidos", () => {
  assert.throws(() => hexToRgb("#zzzzzz"));
});

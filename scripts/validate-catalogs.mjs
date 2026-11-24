// Valida os catálogos de /data. Rode com:  node scripts/validate-catalogs.mjs
// Sai com erro (código 1) se algo estiver inconsistente.
import { readFileSync } from "node:fs";

const load = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), "utf8"));

const vocab = load("vocabulary.json").terms;
const form = load("form-options.json");
const fonts = load("fonts.json").items;
const icons = load("icon-libraries.json").items;
const refs = load("references.json").items;
const galleries = load("design-galleries.json").items;

const errors = [];
const warns = [];
const err = (m) => errors.push(m);
const warn = (m) => warns.push(m);

const vocabIds = new Set(vocab.map((t) => t.id));
const segmentIds = new Set(form.segments.map((s) => s.id));

if (vocab.length !== 12) err(`vocabulary: esperado 12 termos, encontrado ${vocab.length}`);

function checkIds(name, items) {
  const seen = new Set();
  for (const it of items) {
    if (!it.id) err(`${name}: item sem id (${it.name ?? "?"})`);
    else if (seen.has(it.id)) err(`${name}: id repetido "${it.id}"`);
    else if (!/^[a-z0-9-]+$/.test(it.id)) err(`${name}: id inválido "${it.id}" (use minúsculas, números e hífen)`);
    seen.add(it.id);
  }
}

function checkTags(name, items) {
  const used = new Map([...vocabIds].map((id) => [id, 0]));
  for (const it of items) {
    if (!Array.isArray(it.tags) || it.tags.length < 2 || it.tags.length > 3) warn(`${name}: "${it.id}" deveria ter de 2 a 3 tags`);
    for (const t of it.tags ?? []) {
      if (!vocabIds.has(t)) err(`${name}: tag "${t}" não existe no vocabulário (item "${it.id}")`);
      else used.set(t, used.get(t) + 1);
    }
  }
  for (const [t, n] of used) if (n === 0) warn(`${name}: nenhum item usa a tag "${t}"`);
}

function checkUrl(name, id, u) {
  try {
    const url = new URL(u);
    if (url.protocol !== "https:") err(`${name}: "${id}" deve usar https`);
  } catch {
    err(`${name}: URL inválida em "${id}": ${u}`);
  }
}

for (const [name, items] of [["fonts", fonts], ["icon-libraries", icons], ["references", refs], ["design-galleries", galleries]]) {
  checkIds(name, items);
  for (const it of items) checkUrl(name, it.id, it.url);
}
checkTags("fonts", fonts);
checkTags("icon-libraries", icons);
checkTags("references", refs);

for (const f of fonts) {
  if (!f.roles?.length || f.roles.some((r) => r !== "heading" && r !== "body")) err(`fonts: roles inválido em "${f.id}"`);
}
for (const r of refs) {
  if (!r.segments?.length) err(`references: "${r.id}" sem segmento`);
  for (const s of r.segments ?? []) if (!segmentIds.has(s)) err(`references: segmento "${s}" não existe em form-options (item "${r.id}")`);
}
for (const g of galleries) if (!g.searchUrlTemplate.includes("{query}")) err(`design-galleries: "${g.id}" sem {query} no modelo de busca`);

// Mínimos do EPP (seção 5.2.4)
if (fonts.length < 30) err(`fonts: mínimo 30 (EPP), encontrado ${fonts.length}`);
if (refs.length < 20) err(`references: mínimo 20 (EPP), encontrado ${refs.length}`);
if (icons.length < 2) err(`icon-libraries: mínimo 2 (o kit sugere 2), encontrado ${icons.length}`);
if (!fonts.some((f) => f.roles.includes("heading")) || !fonts.some((f) => f.roles.includes("body"))) err("fonts: faltam fontes de título ou de texto");

// Cobertura de segmentos (aviso, não erro)
for (const s of segmentIds) {
  const n = refs.filter((r) => r.segments.includes(s)).length;
  if (n < 2) warn(`references: segmento "${s}" tem só ${n} referência(s)`);
}

console.log(`fontes: ${fonts.length} | ícones: ${icons.length} | referências: ${refs.length} | galerias: ${galleries.length}`);
for (const w of warns) console.log("AVISO:", w);
for (const e of errors) console.log("ERRO:", e);
if (errors.length) process.exit(1);
console.log("Catálogos válidos.");

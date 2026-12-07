import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const dataDir = join(dirname(fileURLToPath(import.meta.url)), "..", "data");
const read = (file) => JSON.parse(readFileSync(join(dataDir, file), "utf8"));

const errors = [];
const fail = (message) => errors.push(message);
const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isValidUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function checkIds(items, label) {
  const seen = new Set();
  for (const item of items) {
    if (!item.id || !ID_PATTERN.test(item.id)) {
      fail(`${label}: id inválido "${item.id}"`);
    }
    if (seen.has(item.id)) {
      fail(`${label}: id repetido "${item.id}"`);
    }
    seen.add(item.id);
  }
}

function checkTags(tags, validTags, label) {
  if (!Array.isArray(tags) || tags.length < 2 || tags.length > 3) {
    fail(`${label}: use de 2 a 3 tags`);
    return;
  }
  for (const tag of tags) {
    if (!validTags.has(tag)) {
      fail(`${label}: tag inválida "${tag}"`);
    }
  }
}

const vocabulary = read("vocabulary.json");
const validTags = new Set(vocabulary.terms.map((term) => term.id));
checkIds(vocabulary.terms, "vocabulary");

const formOptions = read("form-options.json");
for (const group of ["projectTypes", "segments", "audiences"]) {
  checkIds(formOptions[group], `form-options.${group}`);
}
const validSegments = new Set(formOptions.segments.map((segment) => segment.id));

const fonts = read("fonts.json").items;
checkIds(fonts, "fonts");
for (const font of fonts) {
  const label = `fonts.${font.id}`;
  if (!["heading", "body"].some((role) => font.roles?.includes(role))) {
    fail(`${label}: precisa de papel heading ou body`);
  }
  checkTags(font.tags, validTags, label);
  if (!isValidUrl(font.url)) fail(`${label}: url inválida`);
}

const icons = read("icon-libraries.json").items;
checkIds(icons, "icon-libraries");
for (const icon of icons) {
  const label = `icon-libraries.${icon.id}`;
  if (!icon.name || !icon.style) fail(`${label}: nome ou estilo ausente`);
  checkTags(icon.tags, validTags, label);
  if (!isValidUrl(icon.url)) fail(`${label}: url inválida`);
}

const references = read("references.json").items;
checkIds(references, "references");
for (const reference of references) {
  const label = `references.${reference.id}`;
  if (!reference.name || !reference.description) {
    fail(`${label}: nome ou descrição ausente`);
  }
  if (!Array.isArray(reference.segments) || reference.segments.length === 0) {
    fail(`${label}: informe ao menos um segmento`);
  } else {
    for (const segment of reference.segments) {
      if (!validSegments.has(segment)) {
        fail(`${label}: segmento inválido "${segment}"`);
      }
    }
  }
  checkTags(reference.tags, validTags, label);
  if (!isValidUrl(reference.url)) fail(`${label}: url inválida`);
}

const galleries = read("design-galleries.json").items;
checkIds(galleries, "design-galleries");
for (const gallery of galleries) {
  const label = `design-galleries.${gallery.id}`;
  if (!isValidUrl(gallery.url)) fail(`${label}: url inválida`);
  if (
    !isValidUrl(gallery.searchUrlTemplate) ||
    !gallery.searchUrlTemplate.includes("{query}")
  ) {
    fail(`${label}: searchUrlTemplate inválido`);
  }
}

if (errors.length > 0) {
  console.error(`Encontrados ${errors.length} problema(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("Catálogos válidos.");

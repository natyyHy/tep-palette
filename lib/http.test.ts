// Mensagens de erro dos serviços externos (RNF06), com fetch de mentira.
import { test, afterEach } from "node:test";
import assert from "node:assert/strict";
import { fetchJson } from "./http.ts";

const realFetch = globalThis.fetch;
afterEach(() => (globalThis.fetch = realFetch));
const respondWith = (status: number) => (globalThis.fetch = async () => new Response("{}", { status }));

// Silencia o console.error esperado nos testes de falha.
console.error = () => {};

test("503: avisa que o serviço está com muita demanda", async () => {
  respondWith(503);
  await assert.rejects(fetchJson("https://x", {}, "a IA"), { status: 503, message: /^A IA está com muita demanda/ });
});

test("429: avisa do limite de uso", async () => {
  respondWith(429);
  await assert.rejects(fetchJson("https://x", {}, "a IA"), { status: 429, message: /limite de uso/ });
});

test("demora: mensagem própria, sem culpar a conexão", async () => {
  globalThis.fetch = async () => Promise.reject(new DOMException("tempo esgotado", "TimeoutError"));
  await assert.rejects(fetchJson("https://x", {}, "a IA"), { status: 504, message: /^A IA demorou demais/ });
});

test("falha de rede: pede para verificar a conexão", async () => {
  globalThis.fetch = async () => Promise.reject(new TypeError("fetch failed"));
  await assert.rejects(fetchJson("https://x", {}, "a IA"), { status: 503, message: /Verifique a conexão/ });
});

test("outro erro: mensagem com inicial maiúscula", async () => {
  respondWith(500);
  await assert.rejects(fetchJson("https://x", {}, "o Unsplash"), { status: 502, message: /^O Unsplash respondeu com erro/ });
});

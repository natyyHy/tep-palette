"use client";

import { useState } from "react";

/** Copia um texto e lembra qual item foi copiado por 1,5 s (para mostrar "Copiado!"). */
export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);

  async function copy(text: string, key: string = text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 1500);
    } catch {
      // Sem permissão de área de transferência: não há o que fazer além de não mostrar "Copiado!".
    }
  }

  return { copied, copy };
}

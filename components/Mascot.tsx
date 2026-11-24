"use client";

import { useEffect, useRef } from "react";

// O HTML da autora limita o mascote a min(70vmin, 420px). Com o quadro fixo em 600 px,
// o anel visível mede ~317 px; ampliamos/reduzimos com scale para chegar ao tamanho pedido.
const FRAME_SIZE = 600;
const RING_AT_FRAME = 317;

// O HTML da autora tem fundo próprio. Como é da mesma origem, deixamos
// o fundo transparente depois de carregar, sem editar o arquivo dela.
function makeTransparent(frame: HTMLIFrameElement | null) {
  const doc = frame?.contentDocument;
  if (!doc?.body) return;
  for (const el of [doc.documentElement, doc.body]) {
    el.style.background = "transparent";
    el.style.colorScheme = "dark";
  }
}

export function Mascot({ size, className = "" }: { size: number; className?: string }) {
  const frame = useRef<HTMLIFrameElement>(null);

  // O iframe pode terminar de carregar antes do React ligar o onLoad.
  useEffect(() => {
    if (frame.current?.contentDocument?.readyState === "complete") makeTransparent(frame.current);
  }, []);

  return (
    <div className={`relative shrink-0 ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <iframe
        ref={frame}
        src="/mascote-animation.html"
        title="Mascote do Palette.ai"
        tabIndex={-1}
        width={FRAME_SIZE}
        height={FRAME_SIZE}
        onLoad={(e) => makeTransparent(e.currentTarget)}
        className="pointer-events-none absolute top-1/2 left-1/2 border-0"
        style={{ transform: `translate(-50%, -50%) scale(${size / RING_AT_FRAME})` }}
      />
    </div>
  );
}

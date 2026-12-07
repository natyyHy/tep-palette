"use client";

import { useCopy } from "@/components/ui/useCopy";
import type { KitPalette } from "@/lib/kit-types";
import { Justification } from "./Justification";

const edges = (i: number, last: number) =>
  i === 0 ? "rounded-l-swatch" : i === last ? "rounded-r-swatch" : "";

// Paletas (RF05, RF06, RF12): a cor de texto vem calculada pelo código; o valor da razão não aparece.
export function PalettesBlock({ palettes }: { palettes: KitPalette[] }) {
  const { copied, copy } = useCopy();

  const swatchRow = (palette: KitPalette, kind: "fundo" | "texto") => (
    <ul className="flex h-85">
      {palette.colors.map((c, i) => {
        const value = kind === "fundo" ? c.hex : c.textColor;
        const key = `${palette.name}-${kind}-${i}`;
        return (
          <li key={key} className="flex-1">
            <button
              type="button"
              onClick={() => copy(value, key)}
              aria-label={
                kind === "fundo"
                  ? `Copiar a cor ${c.hex}`
                  : `Copiar a cor de texto ${c.textColor} para o fundo ${c.hex}`
              }
              title={
                kind === "fundo"
                  ? `Copiar ${c.hex}`
                  : `Copiar a cor de texto ${c.textColor}`
              }
              className={`group flex size-full items-center justify-center text-16 ${
                kind === "fundo" ? edges(i, palette.colors.length - 1) : ""
              }`}
              style={{ backgroundColor: c.hex, color: c.textColor }}
            >
              {copied === key ? (
                "Copiado!"
              ) : kind === "fundo" ? (
                <span className="opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  {c.hex}
                </span>
              ) : (
                <>
                  <span className="group-hover:hidden group-focus-visible:hidden">Texto</span>
                  <span className="hidden group-hover:inline group-focus-visible:inline">
                    {c.textColor}
                  </span>
                </>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div>
      <div className="grid grid-cols-3 gap-33">
        {palettes.map((p) => (
          <div key={p.name}>
            <h3 className="text-16 text-neutral">{p.name}</h3>
            <div className="mt-15">{swatchRow(p, "fundo")}</div>
          </div>
        ))}
      </div>

      <h3 className="mt-34 text-16 text-neutral">Contraste do texto recomendado</h3>
      <div className="mt-15 grid grid-cols-3 gap-33">
        {palettes.map((p) => (
          <div key={p.name}>{swatchRow(p, "texto")}</div>
        ))}
      </div>

      <Justification
        items={palettes.map((p) => ({ label: p.name, text: p.justification }))}
      />
    </div>
  );
}

"use client";

import { buttonStyles } from "@/components/ui/button-styles";
import { useCopy } from "@/components/ui/useCopy";
import type { KitFontPair } from "@/lib/kit-types";
import { Justification } from "./Justification";

const CATEGORY: Record<string, string> = {
  serif: "serifado",
  "sans-serif": "sem serifa",
  display: "decorativo",
  handwriting: "manuscrito",
};

// Folha do Google Fonts só com as famílias sugeridas, para a prévia do par (RF07).
function googleFontsUrl(pairs: KitFontPair[]) {
  const families = [
    ...new Set(pairs.flatMap((p) => [p.headingFont.name, p.bodyFont.name])),
  ];
  return `https://fonts.googleapis.com/css2?${families
    .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}`)
    .join("&")}&display=swap`;
}

export function FontPairsBlock({ pairs }: { pairs: KitFontPair[] }) {
  const { copied, copy } = useCopy();

  return (
    <div>
      {/* React 19 sobe este <link> para o <head>. */}
      <link rel="stylesheet" href={googleFontsUrl(pairs)} precedence="default" />
      <ul className="flex flex-col gap-25">
        {pairs.map((p) => {
          const names = `${p.headingFont.name} + ${p.bodyFont.name}`;
          return (
            <li
              key={names}
              className="flex items-start justify-between gap-16 rounded-subcard bg-subcard px-30 py-20"
            >
              <div>
                <p className="text-16 text-white">
                  <span style={{ fontFamily: `"${p.headingFont.name}"` }}>
                    {p.headingFont.name}
                  </span>
                  <span className="text-neutral"> + </span>
                  <span
                    className="text-neutral"
                    style={{ fontFamily: `"${p.bodyFont.name}"` }}
                  >
                    {p.bodyFont.name}
                  </span>
                </p>
                <p className="mt-20 text-15 text-neutral">
                  título {CATEGORY[p.headingFont.category] ?? p.headingFont.category} ·
                  texto {CATEGORY[p.bodyFont.category] ?? p.bodyFont.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copy(names)}
                className={`${buttonStyles.action} h-32 shrink-0`}
              >
                {copied === names ? "Copiado!" : "Copiar nomes"}
              </button>
            </li>
          );
        })}
      </ul>
      <Justification
        items={pairs.map((p) => ({
          label: `${p.headingFont.name} + ${p.bodyFont.name}`,
          text: p.justification,
        }))}
      />
    </div>
  );
}

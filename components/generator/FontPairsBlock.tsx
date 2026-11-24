"use client";

import { buttonStyles } from "@/components/ui/button-styles";
import { useCopy } from "@/components/ui/useCopy";
import type { FontItem } from "@/lib/catalog-types";
import type { FontPair } from "@/lib/kit-types";
import { Justification } from "./Justification";

const CATEGORY: Record<FontItem["category"], string> = {
  serif: "serifado",
  "sans-serif": "sem serifa",
  display: "decorativo",
  handwriting: "manuscrito",
};

// Folha do Google Fonts só com as famílias sugeridas, para a prévia do par (RF07).
function googleFontsUrl(pairs: FontPair[]) {
  const families = [...new Set(pairs.flatMap((p) => [p.heading.name, p.body.name]))];
  return `https://fonts.googleapis.com/css2?${families.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}`).join("&")}&display=swap`;
}

export function FontPairsBlock({ pairs }: { pairs: FontPair[] }) {
  const { copied, copy } = useCopy();

  return (
    <div>
      {/* React 19 sobe este <link> para o <head>. */}
      <link rel="stylesheet" href={googleFontsUrl(pairs)} precedence="default" />
      <ul className="flex flex-col gap-25">
        {pairs.map((p) => {
          const names = `${p.heading.name} + ${p.body.name}`;
          return (
            <li key={names} className="flex items-start justify-between gap-16 rounded-subcard bg-subcard px-30 py-20">
              <div>
                <p className="text-16 text-white">
                  <span style={{ fontFamily: `"${p.heading.name}"` }}>{p.heading.name}</span>
                  <span className="text-neutral"> + </span>
                  <span className="text-neutral" style={{ fontFamily: `"${p.body.name}"` }}>
                    {p.body.name}
                  </span>
                </p>
                <p className="mt-20 text-15 text-neutral">
                  título {CATEGORY[p.heading.category]} · texto {CATEGORY[p.body.category]}
                </p>
              </div>
              <button type="button" onClick={() => copy(names)} className={`${buttonStyles.action} h-32 shrink-0`}>
                {copied === names ? "Copiado!" : "Copiar nomes"}
              </button>
            </li>
          );
        })}
      </ul>
      <Justification items={pairs.map((p) => ({ label: `${p.heading.name} + ${p.body.name}`, text: p.justification }))} />
    </div>
  );
}

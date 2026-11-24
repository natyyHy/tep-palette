"use client";

import { useState } from "react";
import { findTerm } from "@/lib/catalog";
import type { ReferencesBlock as References } from "@/lib/kit-types";
import { ExternalLink } from "./ExternalLink";
import { Justification } from "./Justification";

const FIRST_ROW = 3;
const domainOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");

// Referências de sites (RF10). Sem referências suficientes, mostra os links de busca nas galerias.
export function ReferencesBlock({ data }: { data: References }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? data.items : data.items.slice(0, FIRST_ROW);

  return (
    <div>
      {data.items.length === 0 && (
        <p className="text-16 text-neutral">Nenhuma referência do catálogo combinou com este projeto.</p>
      )}
      <ul className="grid grid-cols-3 gap-25">
        {visible.map(({ reference }) => (
          <li key={reference.id} className="flex items-start justify-between gap-12 rounded-reference bg-subcard px-20 py-17">
            <div className="min-w-0">
              <p className="text-16 text-white">{reference.name}</p>
              <p className="mt-8 truncate text-15 text-neutral">
                {domainOf(reference.url)} · {findTerm(reference.tags[0])?.label}
              </p>
            </div>
            <ExternalLink href={reference.url} name={reference.name} />
          </li>
        ))}
      </ul>

      {data.items.length > FIRST_ROW && (
        <div className="mt-20 text-right">
          <button type="button" onClick={() => setShowAll((v) => !v)} className="text-15 text-neutral hover:text-white">
            {showAll ? "Ver menos" : "Ver mais…"}
          </button>
        </div>
      )}

      {data.galleries.length > 0 && (
        <p className="mt-20 text-15 text-neutral">
          Procure mais ideias em:{" "}
          {data.galleries.map((g, i) => (
            <span key={g.name}>
              {i > 0 && " · "}
              <a href={g.url} target="_blank" rel="noopener noreferrer" className="text-white underline hover:text-gradient-2">
                {g.name}
              </a>
            </span>
          ))}
        </p>
      )}

      <Justification items={data.items.map((i) => ({ label: i.reference.name, text: i.justification }))} />
    </div>
  );
}

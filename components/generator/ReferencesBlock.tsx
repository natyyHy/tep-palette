"use client";

import { useState } from "react";
import type { KitReference } from "@/lib/kit-types";
import { ExternalLink } from "./ExternalLink";
import { Justification } from "./Justification";

const FIRST_ROW = 3;

function domainOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

// Referências de sites (RF10). Sem referências suficientes, mostra os links de busca nas galerias.
export function ReferencesBlock({
  references,
  tagLabels,
}: {
  references: KitReference[];
  tagLabels: Record<string, string>;
}) {
  const [showAll, setShowAll] = useState(false);
  const items = references.filter((reference) => !reference.isGallery);
  const galleries = references.filter((reference) => reference.isGallery);
  const visible = showAll ? items : items.slice(0, FIRST_ROW);

  return (
    <div>
      {items.length === 0 && (
        <p className="text-16 text-neutral">
          Nenhuma referência do catálogo combinou com este projeto.
        </p>
      )}
      <ul className="grid grid-cols-3 gap-25">
        {visible.map((reference) => {
          const tag = reference.tags?.[0];
          const tagLabel = tag ? tagLabels[tag] : undefined;
          return (
            <li
              key={reference.url}
              className="flex items-start justify-between gap-12 rounded-reference bg-subcard px-20 py-17"
            >
              <div className="min-w-0">
                <p className="text-16 text-white">{reference.name}</p>
                <p className="mt-8 truncate text-15 text-neutral">
                  {domainOf(reference.url)}
                  {tagLabel ? ` · ${tagLabel}` : ""}
                </p>
              </div>
              <ExternalLink href={reference.url} name={reference.name} />
            </li>
          );
        })}
      </ul>

      {items.length > FIRST_ROW && (
        <div className="mt-20 text-right">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="text-15 text-neutral hover:text-white"
          >
            {showAll ? "Ver menos" : "Ver mais…"}
          </button>
        </div>
      )}

      {galleries.length > 0 && (
        <p className="mt-20 text-15 text-neutral">
          Procure mais ideias em:{" "}
          {galleries.map((g, i) => (
            <span key={g.name}>
              {i > 0 && " · "}
              <a
                href={g.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline hover:text-gradient-2"
              >
                {g.name}
              </a>
            </span>
          ))}
        </p>
      )}

      <Justification
        items={items.map((reference) => ({
          label: reference.name,
          text: reference.justification,
        }))}
      />
    </div>
  );
}

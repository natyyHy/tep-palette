"use client";

import Image from "next/image";
import { useState } from "react";
import type { KitImageGroup } from "@/lib/kit-types";
import { Justification } from "./Justification";

const FIRST_ROW = 4;

// Imagens (RF09). As URLs são usadas direto (unoptimized): o Unsplash exige hotlink e crédito ao autor.
export function ImagesBlock({ groups }: { groups: KitImageGroup[] }) {
  const [showAll, setShowAll] = useState(false);
  const photos = groups.flatMap((group) => group.photos);
  const visible = showAll ? photos : photos.slice(0, FIRST_ROW);
  const errors = groups.flatMap((group) => (group.error ? [group.error] : []));

  return (
    <div>
      {errors.length > 0 && (
        <p className="text-16 text-error">{errors.join(" ")}</p>
      )}
      <ul className="grid grid-cols-4 gap-20">
        {visible.map((photo) => (
          <li key={photo.url}>
            <figure>
              <Image
                src={photo.url}
                alt={photo.alt}
                width={286}
                height={169}
                unoptimized
                className="h-169 w-full rounded-subcard object-cover"
              />
              <figcaption className="mt-6 truncate text-12 text-neutral/70">
                Foto:{" "}
                <a
                  href={photo.creditUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-white"
                >
                  {photo.creditName}
                </a>
                {photo.pageUrl || photo.provider ? (
                  <>
                    {" · "}
                    <a
                      href={photo.pageUrl ?? photo.creditUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-white"
                    >
                      {photo.provider ?? "Unsplash"}
                    </a>
                  </>
                ) : null}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      {photos.length > FIRST_ROW && (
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

      <Justification
        items={groups.map((group) => ({
          label: group.query,
          text: group.justification,
        }))}
        showLabels={false}
      />
    </div>
  );
}

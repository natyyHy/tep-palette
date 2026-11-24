"use client";

import Image from "next/image";
import { useState } from "react";
import type { ImagesBlock as Images } from "@/lib/kit-types";
import { Justification } from "./Justification";

const FIRST_ROW = 4;

// Imagens (RF09). As URLs são usadas direto (unoptimized): o Unsplash exige hotlink e crédito ao autor.
export function ImagesBlock({ data }: { data: Images }) {
  const [showAll, setShowAll] = useState(false);
  const photos = data.items.flatMap((i) => i.photos);
  const visible = showAll ? photos : photos.slice(0, FIRST_ROW);

  return (
    <div>
      {data.error && <p className="text-16 text-error">{data.error}</p>}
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
                <a href={photo.authorUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
                  {photo.author}
                </a>{" "}
                ·{" "}
                <a href={photo.pageUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
                  {photo.provider}
                </a>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>

      {photos.length > FIRST_ROW && (
        <div className="mt-20 text-right">
          <button type="button" onClick={() => setShowAll((v) => !v)} className="text-15 text-neutral hover:text-white">
            {showAll ? "Ver menos" : "Ver mais…"}
          </button>
        </div>
      )}

      <Justification items={data.items.map((i) => ({ label: i.query, text: i.justification }))} showLabels={false} />
    </div>
  );
}

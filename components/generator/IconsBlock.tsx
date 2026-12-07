import type { KitIconLibrary } from "@/lib/kit-types";
import { ExternalLink } from "./ExternalLink";
import { Justification } from "./Justification";

// Bibliotecas de ícones (RF08). A fileira de prévia do print ficou de fora: exigiria o pacote de cada biblioteca.
export function IconsBlock({ items }: { items: KitIconLibrary[] }) {
  return (
    <div>
      <ul className="flex flex-col gap-25">
        {items.map(({ library }) => (
          <li
            key={library.id}
            className="flex items-start justify-between gap-16 rounded-subcard bg-subcard px-30 py-20"
          >
            <div>
              <p className="text-16 text-white">{library.name}</p>
              <p className="mt-6 text-15 text-neutral">{library.style}</p>
            </div>
            <ExternalLink href={library.url} name={library.name} />
          </li>
        ))}
      </ul>
      <Justification
        items={items.map((i) => ({ label: i.library.name, text: i.justification }))}
      />
    </div>
  );
}

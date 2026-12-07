import type { VocabularyTerm } from "@/lib/catalog-types";
import { FieldError } from "./FieldError";

const MAX_FEELINGS = 3; // RF03

interface Props {
  terms: VocabularyTerm[];
  value: string[];
  error?: string;
  onChange: (value: string[]) => void;
}

// Chips do vocabulário controlado. Com 3 escolhidos, os outros ficam desabilitados.
export function FeelingChips({ terms, value, error, onChange }: Props) {
  const full = value.length >= MAX_FEELINGS;
  const toggle = (id: string) =>
    onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);

  return (
    <fieldset aria-describedby={error ? "sensacoes-erro" : undefined}>
      <legend className="text-12 text-neutral">Sensação desejada (escolha de 1 a 3)</legend>
      <div className="mt-15 flex flex-wrap gap-x-10 gap-y-5">
        {terms.map((term) => {
          const selected = value.includes(term.id);
          return (
            <button
              key={term.id}
              type="button"
              aria-pressed={selected}
              disabled={full && !selected}
              title={term.hint}
              onClick={() => toggle(term.id)}
              className={`h-40 rounded-pill px-17 font-poppins text-12 leading-figma-relaxed capitalize transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                selected
                  ? "border border-btn bg-btn text-white"
                  : "border border-neutral/60 bg-bg/60 text-white hover:bg-white/10"
              }`}
            >
              {term.label}
            </button>
          );
        })}
      </div>
      <FieldError id="sensacoes-erro" message={error} />
    </fieldset>
  );
}

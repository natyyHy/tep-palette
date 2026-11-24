import { ChevronDown } from "lucide-react";
import type { FormOption } from "@/lib/catalog-types";
import { FieldError } from "./FieldError";

interface Props {
  id: string;
  label: string;
  options: FormOption[];
  value: string;
  errors?: string[];
  onChange: (value: string) => void;
}

// <select> nativo (acessível de graça) com o visual de pílula do Figma.
export function SelectField({ id, label, options, value, errors, onChange }: Props) {
  const errorId = `${id}-erro`;
  return (
    <div>
      <label htmlFor={id} className="block text-12 text-neutral">
        {label}
      </label>
      <div className="relative mt-15">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={errors?.length ? true : undefined}
          aria-describedby={errors?.length ? errorId : undefined}
          className="h-40 w-full appearance-none rounded-pill border border-neutral/60 bg-bg/60 pr-44 pl-17 font-poppins text-12 leading-figma-relaxed text-white"
        >
          <option value="">Selecione</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-17 size-16 -translate-y-1/2 text-white"
          aria-hidden="true"
        />
      </div>
      <FieldError id={errorId} messages={errors} />
    </div>
  );
}

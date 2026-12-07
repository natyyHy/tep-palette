import { Send, Sparkle } from "lucide-react";
import type { FormOption, VocabularyTerm } from "@/lib/catalog-types";
import { MAX_AVOID_COLORS, MAX_DESCRIPTION, type FormValues } from "@/lib/form-schema";
import { FeelingChips } from "./FeelingChips";
import { FieldError } from "./FieldError";
import { SelectField } from "./SelectField";

interface Props {
  projectTypes: FormOption[];
  segments: FormOption[];
  audiences: FormOption[];
  feelings: VocabularyTerm[];
  values: FormValues;
  errors: Record<string, string>;
  busy: boolean;
  generated: boolean;
  onChange: (values: FormValues) => void;
  onSubmit: () => void;
}

// Painel lateral (RF02–RF04). A validação fica no Generator, com o mesmo esquema do servidor.
export function KitForm({
  projectTypes,
  segments,
  audiences,
  feelings,
  values,
  errors,
  busy,
  generated,
  onChange,
  onSubmit,
}: Props) {
  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
    onChange({ ...values, [key]: value });
  const textField =
    "w-full border border-neutral/60 bg-bg/60 px-17 font-poppins text-12 leading-figma-relaxed text-white placeholder:text-neutral/70";

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="flex flex-col gap-13"
      aria-label="Ideia do projeto"
    >
      <h2 className="mb-6 flex items-center gap-10 text-14 font-semibold text-neutral">
        <Sparkle className="size-18 fill-white text-white" aria-hidden="true" />
        Preencha a ideia do seu projeto
      </h2>

      <SelectField
        id="tipo"
        label="Tipo de projeto"
        options={projectTypes}
        value={values.projectType}
        error={errors.projectType}
        onChange={(v) => set("projectType", v)}
      />
      <SelectField
        id="segmento"
        label="Segmento"
        options={segments}
        value={values.segment}
        error={errors.segment}
        onChange={(v) => set("segment", v)}
      />
      <SelectField
        id="publico"
        label="Público do projeto"
        options={audiences}
        value={values.audience}
        error={errors.audience}
        onChange={(v) => set("audience", v)}
      />
      <FeelingChips
        terms={feelings}
        value={values.feelings}
        error={errors.feelings}
        onChange={(v) => set("feelings", v)}
      />

      <div>
        <label htmlFor="evitar" className="block text-12 text-neutral">
          Cores a evitar (opcional)
        </label>
        <input
          id="evitar"
          type="text"
          maxLength={MAX_AVOID_COLORS}
          value={values.avoidColors ?? ""}
          onChange={(e) => set("avoidColors", e.target.value)}
          placeholder="Ex.: vermelho vivo"
          className={`${textField} mt-15 h-40 rounded-pill`}
        />
        <FieldError id="evitar-erro" message={errors.avoidColors} />
      </div>

      <div>
        <label htmlFor="descricao" className="block text-12 text-neutral">
          Descrição livre (opcional)
        </label>
        <textarea
          id="descricao"
          maxLength={MAX_DESCRIPTION}
          value={values.description ?? ""}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Conte em poucas palavras a ideia do projeto"
          aria-describedby="descricao-contador"
          className={`${textField} mt-15 h-131 resize-none rounded-textarea py-15`}
        />
        <p id="descricao-contador" className="mt-6 text-right text-12 text-neutral/70">
          {(values.description ?? "").length}/{MAX_DESCRIPTION}
        </p>
        <FieldError id="descricao-erro" message={errors.description} />
      </div>

      <button
        type="submit"
        disabled={busy}
        className={`mt-6 flex h-46 items-center justify-center gap-10 rounded-generate text-14 font-medium text-white transition hover:brightness-125 disabled:cursor-wait disabled:opacity-50 ${
          generated ? "border-gradient-brand" : "border-gradient-brand-diagonal"
        }`}
      >
        <Send className="size-18" aria-hidden="true" />
        {busy ? "Gerando…" : "Gerar Ideias"}
      </button>
    </form>
  );
}

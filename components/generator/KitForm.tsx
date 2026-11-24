import { Send, Sparkle } from "lucide-react";
import { formOptions } from "@/lib/catalog";
import type { FieldErrors } from "@/lib/kit-client";
import { FeelingChips } from "./FeelingChips";
import { FieldError } from "./FieldError";
import type { FormValues } from "./form-values";
import { SelectField } from "./SelectField";

const DESCRIPTION_MAX = 500;

interface Props {
  values: FormValues;
  errors: FieldErrors;
  busy: boolean;
  generated: boolean;
  onChange: (values: FormValues) => void;
  onSubmit: () => void;
}

// Painel lateral (RF02–RF04). A validação fica no Generator, com o mesmo esquema do servidor.
export function KitForm({ values, errors, busy, generated, onChange, onSubmit }: Props) {
  const set = <K extends keyof FormValues>(key: K, value: FormValues[K]) => onChange({ ...values, [key]: value });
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
        options={formOptions.projectTypes}
        value={values.projectType}
        errors={errors.projectType}
        onChange={(v) => set("projectType", v)}
      />
      <SelectField
        id="segmento"
        label="Segmento"
        options={formOptions.segments}
        value={values.segment}
        errors={errors.segment}
        onChange={(v) => set("segment", v)}
      />
      <SelectField
        id="publico"
        label="Público do projeto"
        options={formOptions.audiences}
        value={values.audience}
        errors={errors.audience}
        onChange={(v) => set("audience", v)}
      />
      <FeelingChips value={values.feelings} errors={errors.feelings} onChange={(v) => set("feelings", v)} />

      <div>
        <label htmlFor="evitar" className="block text-12 text-neutral">
          Cores a evitar (opcional)
        </label>
        <input
          id="evitar"
          type="text"
          maxLength={100}
          value={values.avoidColors}
          onChange={(e) => set("avoidColors", e.target.value)}
          placeholder="Ex.: vermelho vivo"
          className={`${textField} mt-15 h-40 rounded-pill`}
        />
        <FieldError id="evitar-erro" messages={errors.avoidColors} />
      </div>

      <div>
        <label htmlFor="descricao" className="block text-12 text-neutral">
          Descrição livre (opcional)
        </label>
        <textarea
          id="descricao"
          maxLength={DESCRIPTION_MAX}
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Conte em poucas palavras a ideia do projeto"
          aria-describedby="descricao-contador"
          className={`${textField} mt-15 h-131 resize-none rounded-textarea py-15`}
        />
        <p id="descricao-contador" className="mt-6 text-right text-12 text-neutral/70">
          {values.description.length}/{DESCRIPTION_MAX}
        </p>
        <FieldError id="descricao-erro" messages={errors.description} />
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

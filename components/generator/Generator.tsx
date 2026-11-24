"use client";

import { useState } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import { z } from "zod";
import { kitRequestSchema, type KitRequest } from "@/lib/form-schema";
import { type FieldErrors, requestKit } from "@/lib/kit-client";
import { exportKit, importKit } from "@/lib/kit-file";
import { BLOCK_NAMES, type BlockName, type Kit } from "@/lib/kit-types";
import { emptyForm, formFromRequest, type FormValues } from "./form-values";
import { FontPairsBlock } from "./FontPairsBlock";
import { GeneratorIntro } from "./GeneratorIntro";
import { IconsBlock } from "./IconsBlock";
import { ImagesBlock } from "./ImagesBlock";
import { KitFileButtons } from "./KitFileButtons";
import { KitForm } from "./KitForm";
import { PalettesBlock } from "./PalettesBlock";
import { ReferencesBlock } from "./ReferencesBlock";
import { type BlockState, ResultCard } from "./ResultCard";

type BlockStates = Record<BlockName, BlockState>;
const allBlocks = (state: BlockState) => Object.fromEntries(BLOCK_NAMES.map((b) => [b, state])) as BlockStates;

// Dono do estado da tela /gerar: formulário, último pedido gerado e o kit.
export function Generator() {
  const [values, setValues] = useState<FormValues>(emptyForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [kit, setKit] = useState<Partial<Kit>>({});
  const [states, setStates] = useState<BlockStates>(allBlocks({ status: "empty" }));
  // canRetry: só a falha de geração oferece "Tentar de novo" (erro de importação não).
  const [failure, setFailure] = useState<{ message: string; canRetry: boolean } | null>(null);
  // Último pedido que gerou o kit: o Regenerar usa este, não o formulário editado depois.
  const [lastRequest, setLastRequest] = useState<KitRequest | null>(null);

  const loading = BLOCK_NAMES.some((b) => states[b].status === "loading");
  const hasKit = BLOCK_NAMES.some((b) => states[b].status === "ready");

  async function generate() {
    const parsed = kitRequestSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(z.flattenError(parsed.error).fieldErrors);
      return;
    }
    await run(parsed.data);
  }

  async function run(request: KitRequest) {
    const previous = states;
    setErrors({});
    setFailure(null);
    setStates(allBlocks({ status: "loading" }));
    const res = await requestKit(request);
    if (!res.ok) {
      // Um aviso só, acima dos cartões; o kit anterior (se houver) continua na tela.
      setErrors(res.fields ?? {});
      setFailure({ message: res.error, canRetry: true });
      setStates(previous);
      return;
    }
    setKit(res.kit);
    setLastRequest(request);
    setStates(allBlocks({ status: "ready" }));
  }

  // RF14: pede só um bloco; os outros ficam como estão.
  async function regenerate(block: BlockName) {
    if (!lastRequest) return;
    setStates((s) => ({ ...s, [block]: { status: "loading" } }));
    const res = await requestKit(lastRequest, block);
    if (!res.ok) {
      setStates((s) => ({ ...s, [block]: { status: "error", message: res.error } }));
      return;
    }
    setKit((k) => ({ ...k, ...res.kit }));
    setStates((s) => ({ ...s, [block]: { status: "ready" } }));
  }

  // RF15: o arquivo importado volta para o formulário e para o kit, como se tivesse sido gerado.
  function importFile(json: string) {
    const result = importKit(json);
    if (!result.ok) {
      setFailure({ message: result.error, canRetry: false });
      return;
    }
    setFailure(null);
    setErrors({});
    setValues(formFromRequest(result.request));
    setLastRequest(result.request);
    setKit(result.kit);
    setStates(allBlocks({ status: "ready" }));
  }

  const complete = !loading && lastRequest && BLOCK_NAMES.every((b) => states[b].status === "ready" && kit[b]);
  const exportJson = complete ? exportKit(lastRequest, kit as Kit) : null;

  // Liga Regenerar e "Tentar de novo" (erro do bloco) ao mesmo pedido.
  const blockActions = (block: BlockName) =>
    lastRequest ? { onRegenerate: () => regenerate(block), onRetry: () => regenerate(block) } : {};

  return (
    <div className="flex flex-1 items-start">
      <aside className="w-350 shrink-0 rounded-r-panel bg-glass-gradient px-22 py-40 backdrop-blur-glass">
        <KitForm
          values={values}
          errors={errors}
          busy={loading}
          generated={hasKit}
          onChange={setValues}
          onSubmit={generate}
        />
      </aside>

      <main className="min-w-0 flex-1 px-56 py-65">
        <GeneratorIntro phase={loading ? "loading" : hasKit ? "ready" : "idle"} />

        <div className="mt-57">
          <KitFileButtons exportJson={exportJson} onImport={importFile} />
        </div>

        {failure && (
          <div role="alert" className="mt-30 flex items-center justify-between gap-16 rounded-card bg-main-card px-35 py-20">
            <p className="text-16 text-error">{failure.message}</p>
            {failure.canRetry && (
              <button type="button" onClick={generate} className={buttonStyles.regenerate}>
                Tentar de novo
              </button>
            )}
          </div>
        )}

        <div className={`${failure ? "mt-30" : "mt-55"} flex flex-col gap-25`}>
          <ResultCard {...blockActions("palettes")} id="paletas" title="Paletas de cores" state={states.palettes} padding="px-35 py-37">
            {kit.palettes && <PalettesBlock palettes={kit.palettes} />}
          </ResultCard>
          <div className="grid grid-cols-2 items-start gap-10">
            <ResultCard {...blockActions("fontPairs")} id="tipografias" title="Tipografias" state={states.fontPairs} padding="px-25 py-39">
              {kit.fontPairs && <FontPairsBlock pairs={kit.fontPairs} />}
            </ResultCard>
            <ResultCard {...blockActions("iconLibraries")} id="icones" title="Ícones" state={states.iconLibraries} padding="px-25 py-39">
              {kit.iconLibraries && <IconsBlock items={kit.iconLibraries} />}
            </ResultCard>
          </div>
          <ResultCard {...blockActions("references")} id="referencias" title="Referências de sites" state={states.references} padding="px-25 py-23">
            {kit.references && <ReferencesBlock data={kit.references} />}
          </ResultCard>
          <ResultCard {...blockActions("imageQueries")} id="imagens" title="Imagens" state={states.imageQueries} padding="px-25 py-23">
            {kit.imageQueries && <ImagesBlock data={kit.imageQueries} />}
          </ResultCard>
        </div>
      </main>
    </div>
  );
}

"use client";

import { useState } from "react";
import { buttonStyles } from "@/components/ui/button-styles";
import type { CatalogSnapshot } from "@/lib/catalog-types";
import {
  fieldErrorsFromZod,
  formSchema,
  type FormValues,
} from "@/lib/form-schema";
import { exportKit, importKit } from "@/lib/kit-file";
import { requestKit } from "@/lib/kit-client";
import { BLOCK_NAMES, type BlockName, type Kit } from "@/lib/kit-types";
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

const allBlocks = (state: BlockState): BlockStates =>
  Object.fromEntries(BLOCK_NAMES.map((block) => [block, state])) as BlockStates;

// Campo do kit que cada bloco preenche, usado para saber quando o kit está completo.
const KIT_FIELD: Record<BlockName, keyof Kit> = {
  palettes: "palettes",
  fontPairs: "fontPairs",
  iconLibraries: "iconLibraries",
  imageQueries: "images",
  references: "references",
};

const emptyForm: FormValues = {
  projectType: "",
  segment: "",
  audience: "",
  feelings: [],
  avoidColors: "",
  description: "",
};

interface GeneratorProps {
  catalogs: CatalogSnapshot;
}

// Dono do estado da tela: formulário, último pedido gerado e o kit.
export function Generator({ catalogs }: GeneratorProps) {
  const { projectTypes, segments, audiences } = catalogs.formOptions;
  const feelings = catalogs.vocabulary;
  const [values, setValues] = useState<FormValues>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [kit, setKit] = useState<Partial<Kit>>({});
  const [states, setStates] = useState<BlockStates>(allBlocks({ status: "empty" }));
  const [failure, setFailure] = useState<{ message: string; canRetry: boolean } | null>(null);
  // Último pedido que gerou o kit: o Regenerar usa este, não o formulário editado depois.
  const [lastRequest, setLastRequest] = useState<FormValues | null>(null);

  const tagLabels = Object.fromEntries(feelings.map((term) => [term.id, term.label]));
  const loading = BLOCK_NAMES.some((block) => states[block].status === "loading");
  const hasKit = BLOCK_NAMES.some((block) => states[block].status === "ready");
  const complete =
    lastRequest !== null &&
    BLOCK_NAMES.every(
      (block) => states[block].status === "ready" && Boolean(kit[KIT_FIELD[block]]),
    );
  const exportJson =
    complete && lastRequest ? exportKit(lastRequest, kit as Kit) : null;

  async function generate() {
    const parsed = formSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrorsFromZod(parsed.error));
      return;
    }
    await run(parsed.data);
  }

  async function run(request: FormValues) {
    const previous = states;
    setErrors({});
    setFailure(null);
    setStates(allBlocks({ status: "loading" }));

    const result = await requestKit(request);
    if (!result.ok) {
      // Um aviso só, acima dos cartões; o kit anterior (se houver) continua na tela.
      setErrors(result.fields ?? {});
      setFailure({ message: result.error, canRetry: true });
      setStates(previous);
      return;
    }

    setKit(result.kit);
    setLastRequest(request);
    setStates(allBlocks({ status: "ready" }));
  }

  // Pede só um bloco; os outros ficam como estão.
  async function regenerate(block: BlockName) {
    if (!lastRequest) return;
    setStates((current) => ({ ...current, [block]: { status: "loading" } }));

    const result = await requestKit(lastRequest, block);
    if (!result.ok) {
      setStates((current) => ({
        ...current,
        [block]: { status: "error", message: result.error },
      }));
      return;
    }

    setKit((current) => ({ ...current, ...result.kit }));
    setStates((current) => ({ ...current, [block]: { status: "ready" } }));
  }

  // Troca o kit inteiro pelo arquivo importado; o formulário volta ao pedido de origem.
  function importFile(json: string) {
    const result = importKit(json, catalogs);
    if (!result.ok) {
      setFailure({ message: result.error, canRetry: false });
      return;
    }
    setErrors({});
    setFailure(null);
    setValues(result.request);
    setLastRequest(result.request);
    setKit(result.kit);
    setStates(allBlocks({ status: "ready" }));
  }

  const blockActions = (block: BlockName) =>
    lastRequest
      ? { onRegenerate: () => regenerate(block), onRetry: () => regenerate(block) }
      : {};

  return (
    <div className="flex flex-1 items-start">
      <aside className="w-350 shrink-0 rounded-r-panel bg-glass-gradient px-22 py-40 backdrop-blur-glass">
        <KitForm
          projectTypes={projectTypes}
          segments={segments}
          audiences={audiences}
          feelings={feelings}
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
          <div
            role="alert"
            className="mt-30 flex items-center justify-between gap-16 rounded-card bg-main-card px-35 py-20"
          >
            <p className="text-16 text-error">{failure.message}</p>
            {failure.canRetry && (
              <button type="button" onClick={generate} className={buttonStyles.regenerate}>
                Tentar de novo
              </button>
            )}
          </div>
        )}

        <div className={`${failure ? "mt-30" : "mt-55"} flex flex-col gap-25`}>
          <ResultCard
            {...blockActions("palettes")}
            id="paletas"
            title="Paletas de cores"
            state={states.palettes}
            padding="px-35 py-37"
          >
            {kit.palettes && <PalettesBlock palettes={kit.palettes} />}
          </ResultCard>

          <div className="grid grid-cols-2 items-start gap-10">
            <ResultCard
              {...blockActions("fontPairs")}
              id="tipografias"
              title="Tipografias"
              state={states.fontPairs}
              padding="px-25 py-39"
            >
              {kit.fontPairs && <FontPairsBlock pairs={kit.fontPairs} />}
            </ResultCard>
            <ResultCard
              {...blockActions("iconLibraries")}
              id="icones"
              title="Ícones"
              state={states.iconLibraries}
              padding="px-25 py-39"
            >
              {kit.iconLibraries && <IconsBlock items={kit.iconLibraries} />}
            </ResultCard>
          </div>

          <ResultCard
            {...blockActions("references")}
            id="referencias"
            title="Referências de sites"
            state={states.references}
            padding="px-25 py-23"
          >
            {kit.references && (
              <ReferencesBlock references={kit.references} tagLabels={tagLabels} />
            )}
          </ResultCard>

          <ResultCard
            {...blockActions("imageQueries")}
            id="imagens"
            title="Imagens"
            state={states.imageQueries}
            padding="px-25 py-23"
          >
            {kit.images && <ImagesBlock groups={kit.images} />}
          </ResultCard>
        </div>
      </main>
    </div>
  );
}

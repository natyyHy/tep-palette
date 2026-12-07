import { NextResponse } from "next/server";
import { formSchema, fieldErrorsFromZod, type FormValues } from "@/lib/form-schema";
import { getCatalogs } from "@/lib/catalog";
import { getProviders } from "@/lib/providers";
import {
  generateKit,
  regenerateKitBlock,
  type GenerateKitInput,
} from "@/lib/generate-kit";
import { BLOCK_NAMES, type BlockName } from "@/lib/kit-types";
import { ServiceError } from "@/lib/service-error";
import type { CatalogSnapshot } from "@/lib/catalog-types";

const BLOCK_SET = new Set<string>(BLOCK_NAMES);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function validateMembership(
  values: FormValues,
  catalogs: CatalogSnapshot,
): Record<string, string> {
  const fields: Record<string, string> = {};
  const projectIds = new Set(catalogs.formOptions.projectTypes.map((item) => item.id));
  const segmentIds = new Set(catalogs.formOptions.segments.map((item) => item.id));
  const audienceIds = new Set(catalogs.formOptions.audiences.map((item) => item.id));
  const vocabularyIds = new Set(catalogs.vocabulary.map((term) => term.id));

  if (!projectIds.has(values.projectType)) {
    fields.projectType = "Escolha uma opção da lista.";
  }
  if (!segmentIds.has(values.segment)) {
    fields.segment = "Escolha uma opção da lista.";
  }
  if (!audienceIds.has(values.audience)) {
    fields.audience = "Escolha uma opção da lista.";
  }
  for (const feeling of values.feelings) {
    if (!vocabularyIds.has(feeling)) {
      fields.feelings = "Escolha de 1 a 3 sensações da lista.";
      break;
    }
  }
  return fields;
}

function buildInput(
  values: FormValues,
  catalogs: CatalogSnapshot,
): GenerateKitInput {
  const projectType = catalogs.formOptions.projectTypes.find(
    (item) => item.id === values.projectType,
  );
  const segment = catalogs.formOptions.segments.find(
    (item) => item.id === values.segment,
  );
  const audience = catalogs.formOptions.audiences.find(
    (item) => item.id === values.audience,
  );

  if (!projectType || !segment || !audience) {
    throw new ServiceError(400, "Confira os campos destacados.");
  }

  const feelings = values.feelings.flatMap((id) => {
    const term = catalogs.vocabulary.find((item) => item.id === id);
    return term ? [{ label: term.label, hint: term.hint }] : [];
  });

  return {
    projectTypeId: projectType.id,
    projectType: projectType.label,
    segmentId: segment.id,
    segment: segment.label,
    audience: audience.label,
    feelings,
    avoidColors: values.avoidColors?.trim() || undefined,
    description: values.description?.trim() || undefined,
  };
}

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Não foi possível ler os dados enviados." },
      { status: 400 },
    );
  }

  const block =
    isRecord(raw) && typeof raw.block === "string" ? raw.block : undefined;
  if (block !== undefined && !BLOCK_SET.has(block)) {
    return NextResponse.json({ error: "Bloco inválido." }, { status: 400 });
  }

  const parsed = formSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Confira os campos destacados.",
        fields: fieldErrorsFromZod(parsed.error),
      },
      { status: 400 },
    );
  }

  const catalogs = getCatalogs();
  const membership = validateMembership(parsed.data, catalogs);
  if (Object.keys(membership).length > 0) {
    return NextResponse.json(
      { error: "Confira os campos destacados.", fields: membership },
      { status: 400 },
    );
  }

  try {
    const providers = getProviders();
    const input = buildInput(parsed.data, catalogs);
    const deps = {
      suggester: providers.suggester,
      imageSearch: providers.imageSearch,
      catalogs,
    };

    if (block !== undefined) {
      const kit = await regenerateKitBlock(input, deps, block as BlockName);
      return NextResponse.json({ kit });
    }

    const kit = await generateKit(input, deps);
    return NextResponse.json({ kit });
  } catch (error) {
    if (error instanceof ServiceError) {
      return NextResponse.json(
        { error: error.message, fields: error.fields },
        { status: error.status },
      );
    }
    console.error("Falha ao gerar o kit:", error);
    return NextResponse.json(
      { error: "Algo deu errado ao gerar o kit. Tente de novo." },
      { status: 500 },
    );
  }
}

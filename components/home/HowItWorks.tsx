import type { ReactNode } from "react";

const steps: Array<{ title: string; text: ReactNode }> = [
  {
    title: "Conte sobre o seu projeto",
    text: "Escolha o tipo de projeto, o segmento, o público e a sensação que ele deve passar. Se quiser, descreva a ideia com suas palavras.",
  },
  {
    title: "Receba o seu kit",
    text: "O Palette.ai sugere cinco tipos de insumos. Cada um vem com um Por quê?, que explica a escolha em linguagem simples.",
  },
  {
    title: "Copie e decida",
    text: (
      <>
        Copie códigos e nomes, peça novas opções de um bloco e exporte o resultado em um arquivo.{" "}
        <em className="font-semibold">A decisão final é sua.</em>
      </>
    ),
  },
];

// Seta entre os passos: linha em degradê terminando em um ponto.
function StepArrow() {
  return (
    <div className="mx-37 mt-123 flex w-229 items-center" aria-hidden="true">
      <span className="h-2 flex-1 bg-linear-to-r from-gradient-1 via-gradient-3 to-gradient-8" />
      <span className="size-6 rounded-full bg-gradient-8" />
    </div>
  );
}

export function HowItWorks() {
  return (
    <section className="px-128 pt-282">
      <h2 className="font-poppins text-36 leading-figma-tight text-white">
        Como funciona o{" "}
        <span className="bg-linear-to-r from-gradient-5 to-gradient-8 bg-clip-text font-semibold text-transparent italic">
          Palette.ai
        </span>
      </h2>
      <p className="mt-20 font-poppins text-24 font-light text-neutral">Em três passos:</p>

      <ol className="mt-75 -ml-10 flex items-start">
        {steps.map((step, i) => (
          <li key={step.title} className="contents">
            {i > 0 && <StepArrow />}
            <div className="flex w-300 flex-col items-center text-center">
              <span className="flex size-60 items-center justify-center rounded-full border-gradient-brand font-poppins text-24 text-white">
                {i + 1}
              </span>
              <h3 className="mt-50 font-poppins text-20 font-medium text-neutral">{step.title}</h3>
              <p className="mt-50 font-poppins text-16 leading-figma-tight font-light text-neutral">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

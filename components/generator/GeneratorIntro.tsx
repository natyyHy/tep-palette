import { Mascot } from "@/components/Mascot";

const TEXTS = {
  idle: {
    title: "Vamos encontrar o visual ideal para seu projeto?",
    help: "Preencha o formulário ao lado e eu reúno os insumos. Cada um vem com uma justificativa, e as decisões continuam com você.",
  },
  loading: { title: "Estou reunindo os insumos…", help: "Isso pode levar alguns segundos." },
  ready: {
    title: "Aqui estão as sugestões para o seu projeto! Cada uma vem com um Por quê? que explica a escolha.",
    help: "",
  },
};

export function GeneratorIntro({ phase }: { phase: keyof typeof TEXTS }) {
  const { title, help } = TEXTS[phase];
  return (
    <div className="flex items-center gap-37">
      <Mascot size={118} />
      <div aria-live="polite">
        <p className="text-20 font-medium text-neutral">{title}</p>
        {help && <p className="mt-6 max-w-780 text-16 font-light text-neutral">{help}</p>}
      </div>
    </div>
  );
}

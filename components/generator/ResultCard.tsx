import type { ReactNode } from "react";
import { buttonStyles } from "@/components/ui/button-styles";

export type BlockState =
  | { status: "empty" }
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready" };

interface Props {
  id: string;
  title: string;
  state: BlockState;
  /** Padding do Figma por cartão (Paletas 35/37; Tipografias e Ícones 25/39; Referências e Imagens 25/23). */
  padding: string;
  onRegenerate?: () => void;
  onRetry?: () => void;
  children?: ReactNode;
}

// Cartão de cada bloco do kit, com os estados vazio, carregando, erro e pronto (ESPECIFICACAO, seção 7).
export function ResultCard({ id, title, state, padding, onRegenerate, onRetry, children }: Props) {
  const busy = state.status === "loading";
  return (
    <section
      aria-busy={busy}
      className={`rounded-card bg-main-card shadow-card backdrop-blur-card ${padding}`}
      aria-labelledby={`${id}-titulo`}
    >
      <div className="flex items-center justify-between gap-16">
        <h2 id={`${id}-titulo`} className="text-16 font-medium text-neutral">
          {title}
        </h2>
        <button
          type="button"
          onClick={onRegenerate}
          disabled={!onRegenerate || state.status !== "ready"}
          className={`${buttonStyles.regenerate} w-146`}
        >
          Regenerar
        </button>
      </div>

      <div className="mt-15" aria-live="polite">
        {state.status === "empty" && (
          <p className="text-center text-16 text-neutral/70">Preencha o formulário para gerar.</p>
        )}
        {state.status === "loading" && (
          <div className="flex flex-col gap-10" role="status">
            <span className="sr-only">Gerando {title.toLowerCase()}…</span>
            <div className="h-24 w-1/3 animate-pulse rounded-subcard bg-subcard" />
            <div className="h-60 animate-pulse rounded-subcard bg-subcard" />
          </div>
        )}
        {state.status === "error" && (
          <div className="flex flex-col items-center gap-12 py-10 text-center" role="alert">
            <p className="text-16 text-error">{state.message}</p>
            {onRetry && (
              <button type="button" onClick={onRetry} className={buttonStyles.regenerate}>
                Tentar de novo
              </button>
            )}
          </div>
        )}
        {state.status === "ready" && children}
      </div>
    </section>
  );
}

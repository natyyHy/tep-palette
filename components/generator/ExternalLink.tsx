import { ArrowUpRight } from "lucide-react";
import { buttonStyles } from "@/components/ui/button-styles";

// Botão "Abrir" para um site do catálogo (abre em nova aba).
export function ExternalLink({ href, name }: { href: string; name: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Abrir ${name} em nova aba`}
      className={`${buttonStyles.action} w-114 shrink-0`}
    >
      Abrir <ArrowUpRight className="size-18" aria-hidden="true" />
    </a>
  );
}

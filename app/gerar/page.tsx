import type { Metadata } from "next";
import { Generator } from "@/components/generator/Generator";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";

export const metadata: Metadata = { title: "Gerar kit · Palette.ai" };

// Tela principal (Figuras 3 e 4 do EPP): formulário à esquerda, kit à direita.
export default function GeneratePage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-aurora">
      <SiteHeader />
      <Generator />
      <SiteFooter />
    </div>
  );
}

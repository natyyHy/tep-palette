import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { buttonStyles } from "@/components/ui/button-styles";

export function FinalCta() {
  return (
    <section className="flex flex-col items-center pt-640 pb-422">
      {/* Balão de fala: deslocado para a esquerda do mascote, canto inferior direito reto. */}
      <p className="mr-247 rounded-l-pill rounded-tr-pill bg-bg px-38 py-20 font-inter text-20 font-medium text-neutral">
        Vamos começar?
      </p>
      <Mascot size={180} className="mt-20" />
      <Link href="/gerar" className={`${buttonStyles.gradient} mt-32 w-276`}>
        Começar
      </Link>
    </section>
  );
}

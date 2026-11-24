import Image from "next/image";
import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { buttonStyles } from "@/components/ui/button-styles";

// Arte da direita: cartões do Figma (group-cards.svg) sobre o mascote, com as órbitas e estrelas.
function HeroArt() {
  return (
    <div className="relative h-634 w-725 shrink-0" aria-hidden="true">
      <Mascot size={410} className="absolute top-110 left-107" z-index="10" />
      <Image src="/anel-start-yellow.svg" alt="" width={312} height={223} className="absolute top-202 -left-40"/>
      <Image src="/anel-start-pink.svg" alt="" width={246} height={214} className="absolute top-317 left-376"/>
      <Image src="/group-cards.svg" alt="" width={725} height={634} className="absolute inset-0" priority />
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative flex items-center justify-between pt-181 pr-98 pb-150 pl-116">
      <Image src="/start-white.svg" alt="" width={66} height={65} className="absolute top-128 left-617" aria-hidden="true" />
      <Image src="/start-white.svg" alt="" width={66} height={65} className="absolute top-798 left-115" aria-hidden="true" />

      <div className="mt-30 max-w-600">
        <h1 className="font-poppins text-48 leading-figma-tight text-white">
          Vamos dar a vida <span className="text-gradient-7">às</span>
          <br />
          <span className="text-gradient-brand">suas ideias?</span>
        </h1>
        <p className="mt-26 font-poppins text-20 leading-figma-relaxed font-light text-neutral">
          O Palette.ai é seu assistente criativo para ajudar na criação de interfaces digitais, reunindo assets que
          combinam com seu projeto.
        </p>
        <div className="mt-25 flex gap-35">
          <Link href="/gerar" className={`${buttonStyles.gradient} w-276`}>
            Começar
          </Link>
          <a href="#sobre" className={`${buttonStyles.outline} w-258`}>
            Sobre a plataforma
          </a>
        </div>
      </div>

      <HeroArt />
    </section>
  );
}

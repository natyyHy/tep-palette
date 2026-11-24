import Image from "next/image";
import { CircleHelp, LayoutGrid, Palette, type LucideIcon } from "lucide-react";

const benefits: Array<{ icon: LucideIcon; iconClass: string; title: string; text: string }> = [
  {
    icon: LayoutGrid,
    iconClass: "text-gradient-3",
    title: "Centraliza tudo em um só lugar",
    text: "Paletas, fontes, ícones, imagens e referências aparecem juntos, sem você precisar abrir vários sites.",
  },
  {
    icon: Palette,
    iconClass: "text-gradient-6",
    title: "Oferece insumos para criar",
    text: "Você recebe códigos de cores, nomes de fontes, bibliotecas de ícones e fotos, prontos para levar ao Figma ou a outra ferramenta de ideação visual.",
  },
  {
    icon: CircleHelp,
    iconClass: "text-gradient-8",
    title: "Ajuda você a ter ideias",
    text: "As referências e o Por quê? de cada sugestão mostram caminhos para montar a interface e ajudam a entender cada escolha.",
  },
];

export function AboutSection() {
  return (
    <section id="sobre" className="relative scroll-mt-40 pt-190 pr-95 pl-128">
      <p className="font-poppins text-16 font-medium tracking-wide text-neutral">Sobre a plataforma</p>
      <h2 className="mt-40 font-poppins text-36 leading-figma-tight text-white">
        O que o{" "}
        <span className="bg-linear-to-r from-gradient-1 to-gradient-2 bg-clip-text font-semibold text-transparent">
          Palette
        </span>{" "}
        faz por você?
      </h2>
      <p className="mt-20 font-poppins text-24 font-light text-neutral">
        Um assistente para a fase de ideação de interfaces digitais, antes de desenhar as telas.
      </p>

      {/* Órbitas antes dos cartões no HTML, para ficarem por baixo deles. */}
      <Image
        src="/anel-start-yellow.svg"
        alt=""
        width={312}
        height={223}
        className="absolute top-587 left-40"
        aria-hidden="true"
      />
      <Image
        src="/anel-start-yellow.svg"
        alt=""
        width={312}
        height={223}
        className="absolute top-282 right-37 rotate-180"
        aria-hidden="true"
      />
      <ul className="mt-75 flex justify-between">
        {benefits.map(({ icon: Icon, iconClass, title, text }) => (
          <li
            key={title}
            className="flex w-439 flex-col gap-22 rounded-benefit font-inter bg-glass-gradient px-39 py-44 shadow-card backdrop-blur-glass"
          >
            <Icon className={`size-40 ${iconClass}`} strokeWidth={1.5} aria-hidden="true" />
            <h3 className="text-24 font-semibold text-neutral">{title}</h3>
            <p className="text-20 text-neutral">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

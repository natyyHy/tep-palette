import { User, UserStar, type LucideIcon } from "lucide-react";

const audiences: Array<{ icon: LucideIcon; who: string; whoClass: string; text: string }> = [
  {
    icon: User,
    who: "iniciantes",
    whoClass: "text-gradient-4",
    text: "Aprenda os critérios por trás de cada escolha, com explicações em linguagem simples.",
  },
  {
    icon: UserStar,
    who: "experientes",
    whoClass: "text-gradient-7",
    text: "Ganhe tempo na ideação e comece o projeto com uma base organizada.",
  },
];

export function AudienceSection() {
  return (
    <section className="flex items-center justify-between pt-318 pr-95 pl-128">
      <ul className="flex gap-62">
        {audiences.map(({ icon: Icon, who, whoClass, text }) => (
          <li
            key={who}
            className="flex h-337 w-343 flex-col gap-22 rounded-audience font-inter border-2 border-card-border bg-glass px-39 py-44 backdrop-blur-card"
          >
            <Icon className="size-40 text-neutral" strokeWidth={1.25} aria-hidden="true" />
            <h3 className="text-24 font-semibold text-neutral">
              Para designers <span className={`block ${whoClass}`}>{who}</span>
            </h3>
            <p className="text-20 text-neutral">{text}</p>
          </li>
        ))}
      </ul>

      <div className="max-w-560 text-right">
        <h2 className="font-poppins text-36 leading-figma-tight text-white">
          Quem é o{" "}
          <span className="bg-linear-to-r from-gradient-4 via-gradient-5 to-gradient-7 bg-clip-text font-semibold text-transparent italic">
            público-alvo
          </span>{" "}
          desta plataforma?
        </h2>
        <p className="mt-20 font-poppins text-24 leading-figma-relaxed font-light text-neutral">
          Para quem projeta interfaces, em qualquer fase da carreira.
        </p>
      </div>
    </section>
  );
}

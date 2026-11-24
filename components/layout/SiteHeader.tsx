import Image from "next/image";
import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="relative z-10 bg-glass backdrop-blur-header">
      <div className="flex h-70 items-center px-78">
        <Link href="/" aria-label="Palette.ai, ir para a página inicial">
          {/* Logo exportado do Figma: não recriar em código. */}
          <Image src="/Logo%20tipografia.svg" alt="Palette.ai" width={90} height={32} priority />
        </Link>
      </div>
      <div className="h-2 bg-gradient-brand" aria-hidden="true" />
    </header>
  );
}

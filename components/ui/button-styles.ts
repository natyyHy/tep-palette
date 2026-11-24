// Classes dos botões dos prints, usadas em <button> e em <Link>/<a>.
// Hover, clique e desabilitado não estão no Figma: decisão do Claude (clarear um pouco; 50% desabilitado).
const base =
  "inline-flex items-center justify-center gap-8 whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export const buttonStyles = {
  /** Começar: borda em degradê, Poppins 16. */
  gradient: `${base} border-gradient-brand rounded-pill h-46 px-40 font-poppins text-16 leading-figma-relaxed text-white hover:brightness-125`,
  /** Sobre a plataforma: contorno branco. */
  outline: `${base} rounded-pill h-46 px-48 border border-white font-poppins text-16 leading-figma-relaxed text-white hover:bg-white/10`,
  /** Regenerar. */
  regenerate: `${base} rounded-action h-32 px-32 border border-neutral/60 text-16 text-neutral hover:bg-white/10`,
  /** Copiar nomes / Abrir. */
  action: `${base} rounded-action h-38 px-22 border border-gradient-1 bg-subcard text-15 font-medium text-white hover:bg-gradient-1/30`,
  /** Importar. */
  import: `${base} rounded-pill h-40 px-40 border border-gradient-1 bg-bg font-poppins text-12 leading-figma-relaxed text-white hover:bg-gradient-1/30`,
  /** Exportar. */
  export: `${base} rounded-pill h-40 px-34 bg-export font-poppins text-12 leading-figma-relaxed text-bg shadow-card hover:bg-white`,
};

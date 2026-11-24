// Porta da IA: quem escolhe os itens dos catálogos. O resto do sistema só
// conhece esta interface, então trocar o Gemini por outro modelo não muda nada fora do adaptador.
import type { KitRequest } from "../form-schema.ts";
import type { BlockName } from "../kit-types.ts";

export interface BlockSuggester {
  /** Devolve o JSON cru de cada bloco pedido; quem chama valida (lib/ai-response.ts). */
  suggest(blocks: readonly BlockName[], request: KitRequest): Promise<Partial<Record<BlockName, unknown>>>;
}

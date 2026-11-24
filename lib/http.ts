// Chamada HTTP aos serviços externos (Gemini, Unsplash, Pexels), traduzindo
// falhas em mensagens para o usuário (RNF06).
import { ServiceError } from "./service-error.ts";

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export async function fetchJson(url: string, init: RequestInit, service: string): Promise<unknown> {
  let res: Response;
  try {
    // 90 s: sob carga, o Gemini já levou mais de 60 s para montar o kit.
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(90_000) });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new ServiceError(`${capitalize(service)} demorou demais para responder. Tente de novo em instantes.`, 504);
    }
    throw new ServiceError(`Não foi possível falar com ${service}. Verifique a conexão e tente de novo.`, 503);
  }
  if (res.status === 429) {
    throw new ServiceError(`O limite de uso de ${service} foi atingido. Aguarde um pouco e tente de novo.`, 429);
  }
  if (!res.ok) {
    // Detalhe técnico só no log do servidor; o usuário recebe a mensagem curta.
    console.error(`${service} respondeu ${res.status}:`, await res.text().catch(() => ""));
    // 503 = serviço sobrecarregado (ex.: pico de demanda no Gemini); passa sozinho.
    if (res.status === 503) {
      throw new ServiceError(`${capitalize(service)} está com muita demanda agora. Tente de novo em alguns minutos.`, 503);
    }
    throw new ServiceError(`${capitalize(service)} respondeu com erro. Tente de novo em instantes.`, 502);
  }
  return res.json();
}

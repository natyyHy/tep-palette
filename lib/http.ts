import { ServiceError } from "./service-error";

interface FetchJsonOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  timeoutMs?: number;
  serviceName: string;
}

export async function fetchJson<T>(
  url: string,
  options: FetchJsonOptions,
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? 20000,
  );

  try {
    const response = await fetch(url, {
      method: options.method ?? "GET",
      headers: options.headers,
      body: options.body,
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 429) {
        throw new ServiceError(
          429,
          "Muitas solicitações em pouco tempo. Aguarde um instante e tente de novo.",
        );
      }
      throw new ServiceError(
        502,
        `O serviço ${options.serviceName} respondeu com erro (${response.status}).`,
      );
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ServiceError) throw error;
    if (error instanceof Error && error.name === "AbortError") {
      throw new ServiceError(
        504,
        `O serviço ${options.serviceName} demorou demais para responder.`,
      );
    }
    throw new ServiceError(
      502,
      `Não foi possível falar com o serviço ${options.serviceName}.`,
    );
  } finally {
    clearTimeout(timeout);
  }
}

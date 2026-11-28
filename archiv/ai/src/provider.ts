export interface AiRequest {
  question: string;
  locale: 'de-CH' | 'fr-CH' | 'it-CH' | 'en';
  consentToRemoteProcessing: boolean;
}

export interface AiAnswer {
  text: string;
  sources: { title: string; url: string }[];
  model: string;
  generatedAt: number;
}

// Implementierung ruft spaeter nur das eigene Backend auf; Provider-Key bleibt auf dem Server.
export interface AiProvider {
  readonly available: boolean;
  ask(request: AiRequest, signal?: AbortSignal): Promise<AiAnswer>;
}

export const unconfiguredAiProvider: AiProvider = {
  available: false,
  async ask() { throw new Error('AI-Backend ist noch nicht eingerichtet.'); },
};

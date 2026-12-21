import { Episode } from './episode.model';

export interface TopicFilter {
  id: string;
  labelEs: string;
  labelEn: string;
  terms: readonly string[];
  pattern?: RegExp;
}

export const TOPIC_FILTERS: readonly TopicFilter[] = [
  {
    id: 'releases',
    labelEs: 'Versiones',
    labelEn: 'Releases',
    terms: [],
    pattern: /\bangular\s+v?(?:1[6-9]|2\d)(?:\.\d+)?\b|lo nuevo de angular|what'?s new in angular/i
  },
  { id: 'signals', labelEs: 'Signals', labelEn: 'Signals', terms: ['signal'] },
  {
    id: 'ai',
    labelEs: 'IA',
    labelEn: 'AI',
    terms: [
      'ia',
      'ai',
      'llm',
      'agente',
      'agent',
      'gemini',
      'gpt',
      'copilot',
      'inteligencia artificial'
    ]
  },
  {
    id: 'architecture',
    labelEs: 'Arquitectura',
    labelEn: 'Architecture',
    terms: ['arquitect', 'architecture']
  },
  {
    id: 'performance',
    labelEs: 'Rendimiento',
    labelEn: 'Performance',
    terms: ['performance', 'rendimiento', 'optimiz']
  },
  {
    id: 'testing',
    labelEs: 'Testing',
    labelEn: 'Testing',
    terms: ['test', 'prueba', 'playwright', 'vitest', 'jest', 'cypress']
  },
  {
    id: 'microfrontends',
    labelEs: 'Microfrontends',
    labelEn: 'Microfrontends',
    terms: ['microfrontend']
  },
  {
    id: 'ssr',
    labelEs: 'SSR',
    labelEn: 'SSR',
    terms: ['ssr', 'prerender', 'hidrata', 'hydrat', 'analog']
  }
];

export function matchesEpisodeTopic(
  ep: Episode,
  topic: TopicFilter,
  normalize: (value: string) => string
): boolean {
  if (topic.pattern) {
    const titleText = normalize([ep.title, ep.titleEn ?? ''].join(' '));
    return topic.pattern.test(titleText);
  }
  const text = normalize([ep.title, ep.titleEn ?? '', ep.description].join(' '));
  return topic.terms.some((term) => {
    if (term.length <= 3) {
      return new RegExp(`\\b${term}\\b`, 'i').test(text);
    }
    return text.includes(term);
  });
}

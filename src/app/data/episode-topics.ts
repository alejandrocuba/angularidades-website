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
    id: 'upgrades',
    labelEs: 'Actualizaciones',
    labelEn: 'Upgrades',
    terms: [],
    pattern: /\bangular\s+v?(?:1[6-9]|2\d)(?:\.\d+)?\b|lo nuevo de angular|what'?s new in angular/i
  },
  {
    id: 'ai',
    labelEs: 'AI',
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
  { id: 'signals', labelEs: 'Signals', labelEn: 'Signals', terms: ['signal'] },
  {
    id: 'interviews',
    labelEs: 'Entrevistas',
    labelEn: 'Interviews',
    terms: [
      'entrevista',
      'interview',
      'carrera',
      'career',
      'historia',
      'experiencia',
      'migracion',
      'mentor',
      'libro',
      'charla',
      'panel'
    ]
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

export function findTopicByLabel(
  value: string,
  normalize: (value: string) => string
): TopicFilter | null {
  const normalized = normalize(value);
  if (!normalized) return null;
  return (
    TOPIC_FILTERS.find(
      (topic) => normalize(topic.labelEs) === normalized || normalize(topic.labelEn) === normalized
    ) ?? null
  );
}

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

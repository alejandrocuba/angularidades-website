import { HOME_CONTENT } from './cms-content';
import { Episode } from './episode.model';

export interface TopicFilter {
  id: string;
  label: string;
  terms: readonly string[];
  pattern?: RegExp;
}

const UPGRADES_RELEASE_PATTERN =
  /\bangular\s+v?(?:1[6-9]|2\d)(?:\.\d+)?\b|lo nuevo de angular|what'?s new in angular/i;

export const TOPIC_FILTERS: readonly TopicFilter[] = HOME_CONTENT.topicFilters.map((topic) => ({
  id: topic.id,
  label: topic.label,
  terms: topic.terms,
  ...(topic.id === 'upgrades' && topic.terms.length === 0
    ? { pattern: UPGRADES_RELEASE_PATTERN }
    : {})
}));

export function findTopicByLabel(
  value: string,
  normalize: (value: string) => string
): TopicFilter | null {
  const normalized = normalize(value);
  if (!normalized) return null;
  return TOPIC_FILTERS.find((topic) => normalize(topic.label) === normalized) ?? null;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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
      return new RegExp(`\\b${escapeRegExp(term)}\\b`, 'i').test(text);
    }
    return text.includes(term);
  });
}

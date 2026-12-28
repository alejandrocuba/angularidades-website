import aboutRaw from '../../content/pages/about.yaml';
import homeRaw from '../../content/pages/home.yaml';
import sponsorshipRaw from '../../content/pages/sponsorship.yaml';
import {
  AboutContent,
  CliCommandContent,
  HomeContent,
  ProductionItemContent,
  RichTextSegment,
  SponsorshipContent,
  SponsorshipFormatContent,
  TopicFilterContent
} from './cms-content.model';

function asString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function safeHttpsUrl(value: unknown): string {
  const url = asString(value);
  return url.startsWith('https://') ? url : '';
}

function asStringList(value: unknown): readonly string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => (typeof item === 'string' ? item.trim() : '')).filter(Boolean);
}

function normalizeTopicFilters(raw: unknown): TopicFilterContent[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item): TopicFilterContent | null => {
      if (!item || typeof item !== 'object') return null;
      const rec = item as Record<string, unknown>;
      const id = asString(rec['id']);
      const label = asString(rec['label']) || id;
      if (!id || !label) return null;
      return { id, label, terms: asStringList(rec['terms']) };
    })
    .filter((item): item is TopicFilterContent => item !== null);
}

function normalizeHome(raw: unknown): HomeContent {
  const rec = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    heroTitle: asString(rec['heroTitle']),
    heroSubtitle: asString(rec['heroSubtitle']),
    topicFilters: normalizeTopicFilters(rec['topicFilters'])
  };
}

function normalizeFormats(raw: unknown): SponsorshipFormatContent[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx): SponsorshipFormatContent | null => {
      if (!item || typeof item !== 'object') return null;
      const rec = item as Record<string, unknown>;
      const name = asString(rec['name']);
      if (!name) return null;
      const externalUrl = safeHttpsUrl(rec['externalUrl']);
      const ctaLabel = asString(rec['ctaLabel']);
      return {
        id: asString(rec['id']) || `format-${idx + 1}`,
        name,
        description: asString(rec['description']),
        points: asStringList(rec['points']),
        ...(externalUrl ? { externalUrl } : {}),
        ...(ctaLabel ? { ctaLabel } : {})
      };
    })
    .filter((item): item is SponsorshipFormatContent => item !== null);
}

function normalizeSponsorship(raw: unknown): SponsorshipContent {
  const rec = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    title: asString(rec['title']),
    subtitle: asString(rec['subtitle']),
    formatsTitle: asString(rec['formatsTitle']),
    formTitlePrefix: asString(rec['formTitlePrefix']),
    formats: normalizeFormats(rec['formats'])
  };
}

function normalizeProductionItems(raw: unknown): ProductionItemContent[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item): ProductionItemContent | null => {
      if (!item || typeof item !== 'object') return null;
      const rec = item as Record<string, unknown>;
      const name = asString(rec['name']);
      const href = safeHttpsUrl(rec['href']);
      if (!name || !href) return null;
      return {
        name,
        role: asString(rec['role']),
        href,
        affiliate: Boolean(rec['affiliate'])
      };
    })
    .filter((item): item is ProductionItemContent => item !== null);
}

function normalizeCliCommands(raw: unknown): CliCommandContent[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item): CliCommandContent | null => {
      if (!item || typeof item !== 'object') return null;
      const rec = item as Record<string, unknown>;
      const cmd = asString(rec['cmd']);
      if (!cmd) return null;
      return {
        cmd,
        description: asString(rec['description'])
      };
    })
    .filter((item): item is CliCommandContent => item !== null);
}

function normalizeAbout(raw: unknown): AboutContent {
  const rec = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const origin = (
    rec['origin'] && typeof rec['origin'] === 'object' ? rec['origin'] : {}
  ) as Record<string, unknown>;
  const today = (rec['today'] && typeof rec['today'] === 'object' ? rec['today'] : {}) as Record<
    string,
    unknown
  >;
  const production = (
    rec['production'] && typeof rec['production'] === 'object' ? rec['production'] : {}
  ) as Record<string, unknown>;
  const cli = (rec['cli'] && typeof rec['cli'] === 'object' ? rec['cli'] : {}) as Record<
    string,
    unknown
  >;
  const host = (rec['host'] && typeof rec['host'] === 'object' ? rec['host'] : {}) as Record<
    string,
    unknown
  >;

  return {
    title: asString(rec['title']),
    subtitle: asString(rec['subtitle']),
    origin: {
      title: asString(origin['title']),
      p1: asString(origin['p1']),
      p2: asString(origin['p2']),
      storyImage: asString(origin['storyImage']),
      storyImageAlt: asString(origin['storyImageAlt']),
      storyImageCaption: asString(origin['storyImageCaption'])
    },
    today: {
      title: asString(today['title']),
      p3: asString(today['p3']),
      followUpdates: asString(today['followUpdates']),
      collaborateIntro: asString(today['collaborateIntro']),
      collaborateButton: asString(today['collaborateButton']),
      collaborateFormTitle: asString(today['collaborateFormTitle']),
      collaborateFormPlaceholder: asString(today['collaborateFormPlaceholder'])
    },
    production: {
      title: asString(production['title']),
      description: asString(production['description']),
      affiliateNote: asString(production['affiliateNote']),
      items: normalizeProductionItems(production['items'])
    },
    cli: {
      title: asString(cli['title']),
      subtitle: asString(cli['subtitle']),
      workflowBody: asString(cli['workflowBody']),
      githubButtonLabel: asString(cli['githubButtonLabel']),
      commandsTitle: asString(cli['commandsTitle']),
      commands: normalizeCliCommands(cli['commands'])
    },
    host: {
      title: asString(host['title']),
      name: asString(host['name']),
      website: safeHttpsUrl(host['website']),
      websiteLabel: asString(host['websiteLabel']),
      bio: asString(host['bio']),
      image: asString(host['image']),
      imageAlt: asString(host['imageAlt'])
    }
  };
}

export const HOME_CONTENT: HomeContent = normalizeHome(homeRaw);
export const SPONSORSHIP_CONTENT: SponsorshipContent = normalizeSponsorship(sponsorshipRaw);
export const ABOUT_CONTENT: AboutContent = normalizeAbout(aboutRaw);

const MARKDOWN_LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/**
 * Parses simple `[label](href)` Markdown links into safe render segments.
 * Only `https://` URLs and root-relative `/...` paths are promoted to links;
 * any other scheme (e.g. `javascript:`, `data:`) stays plain text.
 */
export function parseInlineLinks(text: string): RichTextSegment[] {
  if (!text) return [];
  const segments: RichTextSegment[] = [];
  let cursor = 0;

  for (const match of text.matchAll(MARKDOWN_LINK_RE)) {
    const index = match.index ?? 0;
    const [rawMatch, label, href] = match;
    if (index > cursor) {
      segments.push({ kind: 'text', text: text.slice(cursor, index) });
    }
    const isExternal = href.startsWith('https://');
    const isInternal = href.startsWith('/') && !href.startsWith('//');
    if (isExternal || isInternal) {
      segments.push({ kind: 'link', label, href, external: isExternal });
    } else {
      segments.push({ kind: 'text', text: rawMatch });
    }
    cursor = index + rawMatch.length;
  }

  if (cursor < text.length) {
    segments.push({ kind: 'text', text: text.slice(cursor) });
  }
  return segments;
}

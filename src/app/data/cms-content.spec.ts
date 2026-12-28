import { describe, expect, it } from 'vitest';
import { ABOUT_CONTENT, HOME_CONTENT, parseInlineLinks, SPONSORSHIP_CONTENT } from './cms-content';
import { matchesEpisodeTopic, TOPIC_FILTERS } from './episode-topics';
import { Episode } from './episode.model';
import { normalizeSearchText } from './episodes';

describe('cms-content', () => {
  it('loads required home editorial copy and unique topic filters', () => {
    expect(HOME_CONTENT.heroTitle.length).toBeGreaterThan(0);
    expect(HOME_CONTENT.heroSubtitle.length).toBeGreaterThan(0);
    expect(HOME_CONTENT.topicFilters.length).toBeGreaterThan(0);

    const ids = HOME_CONTENT.topicFilters.map((topic) => topic.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const topic of HOME_CONTENT.topicFilters) {
      expect(topic.label.length).toBeGreaterThan(0);
      if (topic.id !== 'upgrades') {
        expect(topic.terms.length).toBeGreaterThan(0);
      }
    }

    const upgrades = TOPIC_FILTERS.find((topic) => topic.id === 'upgrades');
    expect(upgrades?.pattern).toBeInstanceOf(RegExp);
  });

  it('loads sponsorship formats and copy', () => {
    expect(SPONSORSHIP_CONTENT.title.length).toBeGreaterThan(0);
    expect(SPONSORSHIP_CONTENT.subtitle.length).toBeGreaterThan(0);
    expect(SPONSORSHIP_CONTENT.formatsTitle.length).toBeGreaterThan(0);
    expect(SPONSORSHIP_CONTENT.formTitlePrefix.length).toBeGreaterThan(0);
    expect(SPONSORSHIP_CONTENT.formats.length).toBeGreaterThan(0);

    for (const format of SPONSORSHIP_CONTENT.formats) {
      expect(format.id.length).toBeGreaterThan(0);
      expect(format.name.length).toBeGreaterThan(0);
      expect(format.description.length).toBeGreaterThan(0);
      if (format.externalUrl) {
        expect(format.externalUrl.startsWith('https://')).toBe(true);
      } else {
        expect(format.points.length).toBeGreaterThan(0);
      }
    }
  });

  it('loads about sections, valid production URLs, and CLI commands', () => {
    expect(ABOUT_CONTENT.title.length).toBeGreaterThan(0);
    expect(ABOUT_CONTENT.subtitle.length).toBeGreaterThan(0);
    expect(ABOUT_CONTENT.origin.p1.length).toBeGreaterThan(0);
    expect(ABOUT_CONTENT.origin.p2.length).toBeGreaterThan(0);
    expect(ABOUT_CONTENT.today.p3.length).toBeGreaterThan(0);
    expect(ABOUT_CONTENT.production.items.length).toBeGreaterThan(0);
    expect(ABOUT_CONTENT.cli.commands.length).toBeGreaterThan(0);
    expect(ABOUT_CONTENT.host.name.length).toBeGreaterThan(0);
    expect(ABOUT_CONTENT.host.website.startsWith('https://')).toBe(true);

    for (const item of ABOUT_CONTENT.production.items) {
      expect(item.name.length).toBeGreaterThan(0);
      expect(item.role.length).toBeGreaterThan(0);
      expect(item.href.startsWith('https://')).toBe(true);
    }
  });

  it('parses safe external and internal inline links while rejecting unsafe schemes', () => {
    expect(parseInlineLinks('Texto simple')).toEqual([{ kind: 'text', text: 'Texto simple' }]);

    expect(
      parseInlineLinks(
        'Visita [YouTube](https://www.youtube.com/@angularidades) o [Patrocinio](/patrocinio).'
      )
    ).toEqual([
      { kind: 'text', text: 'Visita ' },
      {
        kind: 'link',
        label: 'YouTube',
        href: 'https://www.youtube.com/@angularidades',
        external: true
      },
      { kind: 'text', text: ' o ' },
      {
        kind: 'link',
        label: 'Patrocinio',
        href: '/patrocinio',
        external: false
      },
      { kind: 'text', text: '.' }
    ]);

    const unsafe = parseInlineLinks('No [click](javascript:alert) or [proto](//evil.test)');
    expect(unsafe.every((seg) => seg.kind === 'text')).toBe(true);
  });

  it('matches short topic terms containing regex metacharacters without throwing', () => {
    const sampleEp: Episode = {
      number: 1,
      slug: '01',
      videoId: 'dQw4w9WgXcQ',
      title: 'Migrando a Angular',
      publishedAt: '2025-01-01',
      youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      spotifyUrl: '',
      guests: [],
      locations: [],
      description: 'Comparativa con c++ y .js'
    };

    expect(() =>
      matchesEpisodeTopic(
        sampleEp,
        { id: 'custom', label: 'Custom', terms: ['c++', '.js'] },
        normalizeSearchText
      )
    ).not.toThrow();
  });
});

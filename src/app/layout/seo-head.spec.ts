import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildStaticRouteMeta,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  SeoHeadService,
  serializeJsonLd
} from './seo-head';

describe('seo-head', () => {
  let service: SeoHeadService;

  beforeEach(() => {
    document.head.innerHTML = '';
    TestBed.configureTestingModule({});
    service = TestBed.inject(SeoHeadService);
  });

  it('escapes closing script sequences in serialized JSON-LD', () => {
    const serialized = serializeJsonLd({ description: 'Safe </script><script>alert(1)</script>' });
    expect(serialized).not.toContain('</script>');
    expect(serialized).toContain('\\u003c/script>');
  });

  it('syncs and clears canonical link tags while normalizing trailing slashes and query params', () => {
    service.syncLinkTags('/acerca/?q=signals#top');
    const canonical = document.head.querySelector(
      'link[rel="canonical"]'
    ) as HTMLLinkElement | null;
    expect(canonical?.getAttribute('href')).toBe('https://angularidades.com/acerca');

    service.clearCanonical();
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
  });

  it('toggles robots noindex meta tag', () => {
    service.setNoIndex(true);
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe(
      'noindex, nofollow'
    );

    service.setNoIndex(false);
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });

  it('sets and clears JSON-LD script element', () => {
    service.setJsonLd({ '@type': 'PodcastSeries', name: 'Angularidades' });
    const script = document.head.querySelector('script#angularidades-jsonld');
    expect(script?.getAttribute('type')).toBe('application/ld+json');
    expect(script?.textContent).toContain('Angularidades');

    service.setJsonLd(null);
    expect(document.head.querySelector('script#angularidades-jsonld')).toBeNull();
  });

  it('builds complete Open Graph and Twitter image metadata for static routes', () => {
    const routeMeta = buildStaticRouteMeta('Title', 'Description', '/acerca');
    const meta = routeMeta.meta as Array<{ property?: string; name?: string; content: string }>;

    expect(meta).toContainEqual({ property: 'og:image', content: DEFAULT_OG_IMAGE });
    expect(meta).toContainEqual({ property: 'og:image:type', content: 'image/jpeg' });
    expect(meta).toContainEqual({ property: 'og:image:width', content: '1200' });
    expect(meta).toContainEqual({ property: 'og:image:height', content: '630' });
    expect(meta).toContainEqual({ property: 'og:image:alt', content: DEFAULT_OG_IMAGE_ALT });
    expect(meta).toContainEqual({ name: 'twitter:image', content: DEFAULT_OG_IMAGE });
    expect(meta).toContainEqual({ name: 'twitter:image:alt', content: DEFAULT_OG_IMAGE_ALT });
  });
});

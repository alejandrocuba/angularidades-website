import { DOCUMENT, inject, Injectable } from '@angular/core';
import { RouteMeta } from '@analogjs/router';

const SITE_ORIGIN = 'https://angularidades.com';

export const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/assets/brand/og-cover.jpg`;
export const DEFAULT_OG_IMAGE_TYPE = 'image/jpeg';
export const DEFAULT_OG_IMAGE_WIDTH = '1200';
export const DEFAULT_OG_IMAGE_HEIGHT = '630';
export const DEFAULT_OG_IMAGE_ALT =
  'Angularidades: Un podcast sobre Angular en español con un globo terráqueo interactivo';

export function buildStaticRouteMeta(title: string, description: string, path: string): RouteMeta {
  const url = `${SITE_ORIGIN}${path}`;
  return {
    title,
    meta: [
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:locale', content: 'es_ES' },
      { property: 'og:image', content: DEFAULT_OG_IMAGE },
      { property: 'og:image:type', content: DEFAULT_OG_IMAGE_TYPE },
      { property: 'og:image:width', content: DEFAULT_OG_IMAGE_WIDTH },
      { property: 'og:image:height', content: DEFAULT_OG_IMAGE_HEIGHT },
      { property: 'og:image:alt', content: DEFAULT_OG_IMAGE_ALT },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: DEFAULT_OG_IMAGE },
      { name: 'twitter:image:alt', content: DEFAULT_OG_IMAGE_ALT }
    ]
  };
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

@Injectable({ providedIn: 'root' })
export class SeoHeadService {
  private readonly document = inject(DOCUMENT);

  syncLinkTags(url: string): void {
    const cleanPath = this.normalizePath(url);
    const canonicalHref = `${SITE_ORIGIN}${cleanPath}`;
    this.upsertLink('link[rel="canonical"]', { rel: 'canonical', href: canonicalHref });
  }

  clearCanonical(): void {
    this.document.head?.querySelector('link[rel="canonical"]')?.remove();
  }

  setNoIndex(noIndex: boolean): void {
    const head = this.document.head;
    if (!head) return;

    const existing = head.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!noIndex) {
      existing?.remove();
      return;
    }

    const meta = existing ?? this.document.createElement('meta');
    meta.setAttribute('name', 'robots');
    meta.setAttribute('content', 'noindex, nofollow');
    if (!existing) {
      head.appendChild(meta);
    }
  }

  setJsonLd(data: Record<string, unknown> | null): void {
    const head = this.document.head;
    if (!head) return;

    const existing = head.querySelector('script#angularidades-jsonld');
    if (!data) {
      existing?.remove();
      return;
    }

    const script = (existing as HTMLScriptElement | null) ?? this.document.createElement('script');
    script.id = 'angularidades-jsonld';
    script.type = 'application/ld+json';
    script.textContent = serializeJsonLd(data);
    if (!existing) {
      head.appendChild(script);
    }
  }

  private normalizePath(url: string): string {
    const pathOnly = url.split('?')[0].split('#')[0];
    if (!pathOnly || pathOnly === '/') return '/';
    return pathOnly.replace(/\/+$/, '') || '/';
  }

  private upsertLink(selector: string, attrs: Record<string, string>): void {
    const head = this.document.head;
    if (!head) return;

    let link = head.querySelector(selector) as HTMLLinkElement | null;
    if (!link) {
      link = this.document.createElement('link');
      head.appendChild(link);
    }
    for (const [key, value] of Object.entries(attrs)) {
      link.setAttribute(key, value);
    }
  }
}

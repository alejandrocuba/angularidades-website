import { DOCUMENT, inject, Injectable } from '@angular/core';
import { ActivatedRouteSnapshot } from '@angular/router';
import { RouteMeta } from '@analogjs/router';
import {
  alternateLocalePath,
  AppLocale,
  detectLocaleFromPath,
  localePath
} from '../i18n/locale-routes';

const SITE_ORIGIN = 'https://angularidades.com';

export function resolveRouteLocale(route: ActivatedRouteSnapshot): AppLocale {
  return route.paramMap.get('locale') === 'en' ? 'en' : 'es';
}

export function buildStaticRouteMeta(
  getTitle: () => string,
  getDescription: () => string,
  basePath: string
): RouteMeta {
  return {
    title: () => getTitle(),
    meta: (route) => {
      const locale = resolveRouteLocale(route);
      const title = getTitle();
      const description = getDescription();
      const url = `${SITE_ORIGIN}${localePath(basePath, locale)}`;
      const ogLocale = locale === 'en' ? 'en_US' : 'es_ES';
      const ogAlternate = locale === 'en' ? 'es_ES' : 'en_US';
      return [
        { name: 'description', content: description },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:url', content: url },
        { property: 'og:locale', content: ogLocale },
        { property: 'og:locale:alternate', content: ogAlternate },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description }
      ];
    }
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
    const activeLocale = detectLocaleFromPath(cleanPath);
    const canonicalPath = alternateLocalePath(cleanPath, activeLocale);
    const canonicalHref = `${SITE_ORIGIN}${canonicalPath}`;
    this.upsertLink('link[rel="canonical"]', { rel: 'canonical', href: canonicalHref });

    const esPath = alternateLocalePath(cleanPath, 'es');
    const enPath = alternateLocalePath(cleanPath, 'en');
    this.upsertLink('link[rel="alternate"][hreflang="es"]', {
      rel: 'alternate',
      hreflang: 'es',
      href: `${SITE_ORIGIN}${esPath}`
    });
    this.upsertLink('link[rel="alternate"][hreflang="en"]', {
      rel: 'alternate',
      hreflang: 'en',
      href: `${SITE_ORIGIN}${enPath}`
    });
    this.upsertLink('link[rel="alternate"][hreflang="x-default"]', {
      rel: 'alternate',
      hreflang: 'x-default',
      href: `${SITE_ORIGIN}${esPath}`
    });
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

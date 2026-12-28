import { DOCUMENT } from '@angular/common';
import { afterNextRender, Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { StarfieldHost } from './ui/starfield/starfield-host';
import { SiteHeader } from './layout/site-header';
import { SiteFooter } from './layout/site-footer';
import { SeoHeadService } from './layout/seo-head';
import { getEpisodeBySlug } from './data/episodes';

function isNonIndexableRoute(url: string): boolean {
  const cleanPath = url.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  if (cleanPath === '/' || cleanPath === '/acerca' || cleanPath === '/patrocinio') {
    return false;
  }
  const episodeMatch = cleanPath.match(/^\/episodios\/([^/]+)$/);
  if (episodeMatch) {
    return !getEpisodeBySlug(episodeMatch[1]);
  }
  return true;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, StarfieldHost, SiteHeader, SiteFooter],
  template: `
    <app-starfield />
    <div class="app-shell-layer">
      <a class="skip-link" href="#main-content">Saltar al contenido principal</a>
      <app-site-header />
      <main id="main-content" class="app-main" tabindex="-1">
        <router-outlet />
      </main>
      <app-site-footer />
    </div>
  `
})
export class App {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly seoHead = inject(SeoHeadService);
  private readonly routerEvent = toSignal(this.router.events, { initialValue: null });
  private lastPath = '';

  constructor() {
    this.document.documentElement.lang = 'es';
    this.lastPath = this.router.url.split('?')[0].split('#')[0];
    if (isNonIndexableRoute(this.router.url)) {
      this.seoHead.clearCanonical();
      this.seoHead.setNoIndex(true);
    } else {
      this.seoHead.setNoIndex(false);
      this.seoHead.syncLinkTags(this.router.url);
    }

    effect(() => {
      const event = this.routerEvent();
      if (event instanceof NavigationEnd) {
        const nextUrl = event.urlAfterRedirects;
        const nextPath = nextUrl.split('?')[0].split('#')[0];
        if (isNonIndexableRoute(nextUrl)) {
          this.seoHead.clearCanonical();
          this.seoHead.setNoIndex(true);
        } else {
          this.seoHead.setNoIndex(false);
          this.seoHead.syncLinkTags(nextUrl);
        }
        if (nextPath !== this.lastPath) {
          this.lastPath = nextPath;
          const query = nextUrl.split('?')[1]?.split('#')[0] ?? '';
          const params = new URLSearchParams(query);
          if (typeof window !== 'undefined' && !params.has('q') && !params.has('location')) {
            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          }
        }
      }
    });

    afterNextRender(() => {
      if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
        void import('@oddbird/popover-polyfill');
      }
    });
  }
}

import { DOCUMENT } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { StarfieldHost } from './ui/starfield/starfield-host';
import { SiteHeader } from './layout/site-header';
import { SiteFooter } from './layout/site-footer';
import { SeoHeadService } from './layout/seo-head';
import { injectAppLocale } from './i18n/locale-routes';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, StarfieldHost, SiteHeader, SiteFooter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-starfield />
    <div class="app-shell-layer">
      <a class="skip-link" href="#main-content" i18n="@@navSkipToContent"
        >Saltar al contenido principal</a
      >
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
  private readonly locale = injectAppLocale();
  private readonly routerEvent = toSignal(this.router.events, { initialValue: null });
  private lastPath = '';

  constructor() {
    this.document.documentElement.lang = this.locale;
    this.lastPath = this.router.url.split('?')[0].split('#')[0];
    this.seoHead.syncLinkTags(this.router.url);

    effect(() => {
      const event = this.routerEvent();
      if (event instanceof NavigationEnd) {
        const nextUrl = event.urlAfterRedirects;
        const nextPath = nextUrl.split('?')[0].split('#')[0];
        this.seoHead.syncLinkTags(nextUrl);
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

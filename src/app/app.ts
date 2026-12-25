import { afterNextRender, ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { StarfieldHost } from './ui/starfield/starfield-host';
import { SiteHeader } from './layout/site-header';
import { SiteFooter } from './layout/site-footer';
import { SeoHeadService } from './layout/seo-head';
import { LanguageStore } from './i18n/language';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, StarfieldHost, SiteHeader, SiteFooter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-starfield />
    <div class="app-shell-layer">
      <a class="skip-link" href="#main-content">{{ lang.t().nav.skipToContent }}</a>
      <app-site-header />
      <main id="main-content" class="app-main" tabindex="-1">
        <router-outlet />
      </main>
      <app-site-footer />
    </div>
  `
})
export class App {
  private readonly router = inject(Router);
  private readonly seoHead = inject(SeoHeadService);
  protected readonly lang = inject(LanguageStore);
  private readonly routerEvent = toSignal(this.router.events, { initialValue: null });
  private lastPath = '';

  constructor() {
    this.lastPath = this.router.url.split('?')[0].split('#')[0];
    this.syncRouteState(this.router.url);

    effect(() => {
      const event = this.routerEvent();
      if (event instanceof NavigationEnd) {
        const nextUrl = event.urlAfterRedirects;
        const nextPath = nextUrl.split('?')[0].split('#')[0];
        this.syncRouteState(nextUrl);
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

  private syncRouteState(url: string): void {
    this.lang.syncFromPath(url);
    this.seoHead.syncLinkTags(url);
  }
}

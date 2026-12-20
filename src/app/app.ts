import { afterNextRender, ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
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

  constructor() {
    this.syncRouteState(this.router.url);

    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed()
      )
      .subscribe((event) => {
        this.syncRouteState(event.urlAfterRedirects);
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

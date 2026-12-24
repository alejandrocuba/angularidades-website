import { afterNextRender, ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { StarfieldHost } from './ui/starfield/starfield-host';
import { SiteHeader } from './layout/site-header';
import { SiteFooter } from './layout/site-footer';
import { SeoHeadService } from './layout/seo-head';
import { LanguageStore } from './i18n/language';
import { LanguagePrompt } from './i18n/language-prompt';
import { AdvisoryCenter, AdvisoryPill } from './ui/advisory-pill/advisory-pill';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, StarfieldHost, SiteHeader, SiteFooter, LanguagePrompt, AdvisoryPill],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-starfield />
    <app-language-prompt />
    @if (advisory.items().length > 0) {
      <div class="advisory-stack">
        @for (item of advisory.items(); track item.id) {
          <app-advisory-pill
            [message]="item.message"
            [actionLabel]="item.actionLabel"
            [dismissLabel]="item.dismissLabel"
            [lang]="item.lang ?? ''"
            (action)="item.onAction()"
            (dismiss)="item.onDismiss()"
          />
        }
      </div>
    }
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
  protected readonly advisory = inject(AdvisoryCenter);
  protected readonly lang = inject(LanguageStore);
  private readonly routerEvent = toSignal(this.router.events, { initialValue: null });

  constructor() {
    this.syncRouteState(this.router.url);

    effect(() => {
      const event = this.routerEvent();
      if (event instanceof NavigationEnd) {
        this.syncRouteState(event.urlAfterRedirects);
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

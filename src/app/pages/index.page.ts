import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  inject,
  PLATFORM_ID
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { RouteMeta } from '@analogjs/router';
import { LanguageStore } from '../i18n/language';

export const routeMeta: RouteMeta = {
  title: 'Angularidades | Conversaciones alrededor de Angular en español',
  meta: [
    {
      name: 'description',
      content: 'Podcast en español sobre Angular y su ecosistema.'
    }
  ]
};

@Component({
  selector: 'app-root-redirect-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="obsidian-panel mx-auto my-8 max-w-md p-6 text-center">
      <h1 class="mt-0 text-2xl font-extrabold text-[var(--ink-primary)]">Angularidades</h1>
      <p class="mt-2 text-sm text-[var(--ink-secondary)]">
        Conversaciones alrededor de Angular en español
      </p>
      <div class="mt-5 flex justify-center gap-3">
        <a
          routerLink="/es"
          class="inline-flex min-h-11 items-center rounded-xl bg-[var(--brand-orange)] px-5 py-2 text-sm font-bold text-[var(--ink-on-brand)] no-underline"
        >
          Español
        </a>
        <a
          routerLink="/en"
          class="inline-flex min-h-11 items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-5 py-2 text-sm font-bold text-[var(--ink-primary)] no-underline"
        >
          English
        </a>
      </div>
    </section>
  `
})
export default class RootRedirectPage {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly lang = inject(LanguageStore);

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const target = this.lang.detectPreferredLocale();
      this.lang.setLocale(target, false);
      void this.router.navigateByUrl(this.lang.routeFor('home', undefined, target), {
        replaceUrl: true
      });
    });
  }
}

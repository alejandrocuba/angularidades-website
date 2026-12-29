import { afterNextRender, Component, DestroyRef, inject, input, signal } from '@angular/core';
import { PODCAST_LINKS } from '../data/podcast-meta';
import { BrandIcon } from '../ui/icons/brand-icons';
import { observeCoreWebVitals } from './cwv-monitor';

@Component({
  selector: 'app-footer-technical-info',
  imports: [BrandIcon],
  template: `
    <div
      id="footer-technical-info-panel"
      class="footer-tech-panel"
      [class.is-open]="open()"
      [attr.inert]="open() ? null : ''"
      [attr.aria-hidden]="!open()"
    >
      <div class="footer-tech-panel-inner mx-auto max-w-[var(--max-w)] px-4 pt-8 pb-6 sm:px-8">
        <div class="mx-auto grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8">
          <div class="flex flex-col items-start gap-2.5 text-start">
            <app-icon name="sparkles" [size]="20" class="shrink-0 text-[var(--brand-orange)]" />
            <p class="m-0 text-base leading-[1.65] text-[var(--ink-secondary)]">
              Diseñado y construido con
              <a
                href="https://analogjs.org/"
                target="_blank"
                rel="noopener noreferrer"
                class="indicator-action inline-flex items-center gap-0.5 whitespace-nowrap align-baseline"
                ><span>AnalogJS</span
                ><app-icon
                  name="arrow-up-right"
                  [size]="14"
                  class="shrink-0 text-[var(--ink-muted)]"
              /></a>
              y
              <a
                href="https://threejs.org/"
                target="_blank"
                rel="noopener noreferrer"
                class="indicator-action inline-flex items-center gap-0.5 whitespace-nowrap align-baseline"
                ><span>Three.js</span
                ><app-icon
                  name="arrow-up-right"
                  [size]="14"
                  class="shrink-0 text-[var(--ink-muted)]"
              /></a>
              usando
              <a
                href="https://antigravity.google/"
                target="_blank"
                rel="noopener noreferrer"
                class="indicator-action inline-flex items-center gap-0.5 whitespace-nowrap align-baseline"
                ><span>Antigravity</span
                ><app-icon
                  name="arrow-up-right"
                  [size]="14"
                  class="shrink-0 text-[var(--ink-muted)]" /></a
              >.
            </p>
          </div>

          <div class="flex flex-col items-start gap-2.5 text-start">
            <app-icon name="activity" [size]="20" class="shrink-0 text-[var(--brand-orange)]" />
            <p class="m-0 text-base leading-[1.65] text-[var(--ink-secondary)]">
              Core Web Vitals en vivo:
              <abbr
                class="cwv-abbr tabular-meta"
                tabindex="0"
                title="Largest Contentful Paint (Bueno: ≤ 2.5s)"
                aria-label="Largest Contentful Paint (Bueno: menor o igual a 2.5 segundos)"
                >{{ lcp() }} LCP</abbr
              >,
              <abbr
                class="cwv-abbr tabular-meta"
                tabindex="0"
                title="Cumulative Layout Shift (Bueno: ≤ 0.10)"
                aria-label="Cumulative Layout Shift (Bueno: menor o igual a 0.10)"
                >{{ cls() }} CLS</abbr
              >
              e
              <abbr
                class="cwv-abbr tabular-meta"
                tabindex="0"
                title="Interaction to Next Paint (Bueno: ≤ 200ms)"
                aria-label="Interaction to Next Paint (Bueno: menor o igual a 200 milisegundos)"
                >{{ inp() }} INP</abbr
              >, medidos en tu navegador.
            </p>
          </div>

          <div class="flex flex-col items-start gap-2.5 text-start">
            <app-icon name="layers" [size]="20" class="shrink-0 text-[var(--brand-orange)]" />
            <p class="m-0 text-base leading-[1.65] text-[var(--ink-secondary)]">
              Prerenderizado estático SSG con hidratación en
              <a
                href="https://angular.dev/"
                target="_blank"
                rel="noopener noreferrer"
                class="indicator-action inline-flex items-center gap-0.5 whitespace-nowrap align-baseline"
                ><span>Angular</span
                ><app-icon
                  name="arrow-up-right"
                  [size]="14"
                  class="shrink-0 text-[var(--ink-muted)]" /></a
              >, publicado en
              <a
                href="https://pages.github.com/"
                target="_blank"
                rel="noopener noreferrer"
                class="indicator-action inline-flex items-center gap-0.5 whitespace-nowrap align-baseline"
                ><span>GitHub Pages</span
                ><app-icon
                  name="arrow-up-right"
                  [size]="14"
                  class="shrink-0 text-[var(--ink-muted)]"
              /></a>
              y protegido con
              <a
                href="https://www.cloudflare.com/"
                target="_blank"
                rel="noopener noreferrer"
                class="indicator-action inline-flex items-center gap-0.5 whitespace-nowrap align-baseline"
                ><span>Cloudflare</span
                ><app-icon
                  name="arrow-up-right"
                  [size]="14"
                  class="shrink-0 text-[var(--ink-muted)]" /></a
              >.
            </p>
          </div>

          <div class="flex flex-col items-start gap-2.5 text-start">
            <app-icon name="gauge" [size]="20" class="shrink-0 text-[var(--brand-orange)]" />
            <p class="m-0 text-base leading-[1.65] text-[var(--ink-secondary)]">
              Auditado con
              <a
                href="https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fangularidades.com"
                target="_blank"
                rel="noopener noreferrer"
                class="indicator-action inline-flex items-center gap-0.5 whitespace-nowrap align-baseline"
                ><span>PageSpeed Insights</span
                ><app-icon
                  name="arrow-up-right"
                  [size]="14"
                  class="shrink-0 text-[var(--ink-muted)]" /></a
              >, pruebas de accesibilidad WCAG 2.2 AA y soporte para llms.txt y RSS.
            </p>
          </div>
        </div>

        <div class="mt-7 flex justify-center">
          <a
            [href]="links.websiteRepo"
            target="_blank"
            rel="noopener noreferrer"
            class="btn-secondary"
          >
            <app-icon name="github" [size]="16" />
            <span>Examinar código fuente</span>
            <app-icon name="arrow-up-right" [size]="15" />
          </a>
        </div>
      </div>
    </div>
  `
})
export class FooterTechnicalInfo {
  private readonly destroyRef = inject(DestroyRef);

  readonly open = input.required<boolean>();

  protected readonly links = PODCAST_LINKS;
  protected readonly lcp = signal('--');
  protected readonly cls = signal('0.00');
  protected readonly inp = signal('<16ms');

  constructor() {
    afterNextRender(() => {
      const stop = observeCoreWebVitals({
        onLcp: (value) => this.lcp.set(value),
        onCls: (value) => this.cls.set(value),
        onInp: (value) => this.inp.set(value)
      });
      this.destroyRef.onDestroy(stop);
    });
  }
}

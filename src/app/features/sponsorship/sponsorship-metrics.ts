import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { CatalogStats } from '../../data/episodes';
import { LanguageStore } from '../../i18n/language';

@Component({
  selector: 'app-sponsorship-metrics',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section aria-label="Audience metrics">
      <dl class="obsidian-panel m-0 grid grid-cols-1 gap-8 p-6 sm:grid-cols-3 sm:p-8">
        <div class="flex flex-col-reverse">
          <dt class="mt-2 text-sm font-medium text-[var(--ink-secondary)] sm:text-base">
            {{ lang.t().sponsorship.metrics.episodesLabel }}
          </dt>
          <dd
            class="m-0 text-4xl font-extrabold leading-none tracking-tight text-[var(--ink-pure)] tabular-meta sm:text-5xl"
          >
            {{ stats().episodeCount }}<span class="text-[var(--brand-orange)]">+</span>
          </dd>
        </div>

        <div class="flex flex-col-reverse">
          <dt class="mt-2 text-sm font-medium text-[var(--ink-secondary)] sm:text-base">
            {{ lang.t().sponsorship.metrics.viewsLabel }}
          </dt>
          <dd
            class="m-0 text-4xl font-extrabold leading-none tracking-tight text-[var(--ink-pure)] tabular-meta sm:text-5xl"
          >
            {{ lang.t().sponsorship.metrics.viewsRange }}
          </dd>
        </div>

        <div class="flex flex-col-reverse">
          <dt class="mt-2 text-sm font-medium text-[var(--ink-secondary)] sm:text-base">
            {{ lang.t().sponsorship.metrics.durationLabel }}
          </dt>
          <dd
            class="m-0 text-4xl font-extrabold leading-none tracking-tight text-[var(--ink-pure)] tabular-meta sm:text-5xl"
          >
            {{ lang.t().sponsorship.metrics.durationRange }}
          </dd>
        </div>
      </dl>
    </section>
  `
})
export class SponsorshipMetrics {
  protected readonly lang = inject(LanguageStore);
  readonly stats = input.required<CatalogStats>();
}

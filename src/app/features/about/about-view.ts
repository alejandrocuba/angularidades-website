import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ALL_EPISODES, formatEpisodeDate } from '../../data/episodes';
import { HOST_PROFILE } from '../../data/podcast-meta';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';

@Component({
  selector: 'app-about-view',
  imports: [BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-5">
      <section class="obsidian-panel p-5 sm:p-7">
        <p class="m-0 text-xs font-bold uppercase tracking-wider text-[var(--accent-gold)]">
          {{ lang.t().about.eyebrow }}
        </p>
        <h1
          class="mt-1 mb-2 text-2xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-4xl"
        >
          {{ lang.t().about.title }}
        </h1>
        <p class="m-0 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          {{ lang.t().about.subtitle }}
        </p>
      </section>

      <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section class="obsidian-panel flex flex-col justify-between gap-4 p-5 sm:p-6">
          <div>
            <h2 class="mt-0 mb-2 text-lg font-bold text-[var(--ink-primary)]">
              {{ lang.t().about.originTitle }}
            </h2>
            <p class="m-0 max-w-[65ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
              {{ lang.t().about.originBody }}
            </p>
          </div>

          @if (launchDate(); as launched) {
            <div
              class="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4"
            >
              <span class="block text-xs font-medium text-[var(--ink-muted)]">
                {{ lang.t().about.launchLabel }}
              </span>
              <time
                [attr.datetime]="firstEpisodeDate"
                class="mt-0.5 block text-lg font-extrabold text-[var(--accent-gold)] tabular-meta"
              >
                {{ launched }}
              </time>
            </div>
          }
        </section>

        <section class="obsidian-panel flex flex-col justify-between gap-4 p-5 sm:p-6">
          <div>
            <h2 class="mt-0 mb-1 text-lg font-bold text-[var(--ink-primary)]">
              {{ lang.t().about.hostTitle }}
            </h2>
            <p class="mt-0 mb-1 text-base font-extrabold text-[var(--accent-gold)]">
              {{ host.name }}
            </p>
            <p class="mt-0 mb-3 text-xs font-semibold text-[var(--ink-muted)]">
              {{ lang.t().about.hostRole }}
            </p>
            <p class="m-0 max-w-[65ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
              {{ lang.t().about.hostBio }}
            </p>
          </div>

          <div>
            <h3
              class="mt-0 mb-2 text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]"
            >
              {{ lang.t().about.socialsTitle }}
            </h3>
            <ul class="m-0 flex list-none flex-wrap gap-2 p-0" role="list">
              @for (social of host.socials; track social.label) {
                <li>
                  <a
                    [href]="social.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex min-h-11 items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)] no-underline hover:border-[var(--border-strong)]"
                  >
                    <span>{{ social.label }}</span>
                    <app-icon name="arrow-up-right" [size]="14" />
                  </a>
                </li>
              }
            </ul>
          </div>
        </section>
      </div>

      <section class="obsidian-panel p-5 sm:p-6">
        <h2 class="mt-0 mb-1 text-lg font-bold text-[var(--ink-primary)]">
          {{ lang.t().about.stackTitle }}
        </h2>
        <p class="mt-0 mb-4 text-sm text-[var(--ink-secondary)]">
          {{ lang.t().about.stackDesc }}
        </p>
        <ul
          class="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-5"
          role="list"
        >
          @for (item of lang.t().about.stackItems; track item.name) {
            <li
              class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-3.5"
            >
              <p class="m-0 text-sm font-bold text-[var(--accent-gold)]">{{ item.name }}</p>
              <p class="mt-1 mb-0 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {{ item.role }}
              </p>
            </li>
          }
        </ul>
      </section>
    </div>
  `
})
export class AboutView {
  protected readonly lang = inject(LanguageStore);
  protected readonly host = HOST_PROFILE;

  protected readonly firstEpisodeDate =
    ALL_EPISODES[ALL_EPISODES.length - 1]?.publishedAt ?? '2023-08-13';

  protected readonly launchDate = computed(() =>
    formatEpisodeDate(this.firstEpisodeDate, this.lang.locale())
  );
}

import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PODCAST_LINKS } from '../../data/podcast-meta';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';

@Component({
  selector: 'app-cli-view',
  imports: [BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col gap-5">
      <section class="obsidian-panel p-5 sm:p-7">
        <p class="m-0 text-xs font-bold uppercase tracking-wider text-[var(--accent-gold)]">
          {{ lang.t().cli.eyebrow }}
        </p>
        <h1
          class="mt-1 mb-2 text-2xl font-extrabold tracking-tight text-[var(--ink-primary)] sm:text-4xl"
        >
          {{ lang.t().cli.title }}
        </h1>
        <p class="m-0 max-w-2xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
          {{ lang.t().cli.subtitle }}
        </p>

        <div class="mt-5">
          <a
            [href]="links.cliRepo"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--brand-orange)] px-4 py-2.5 text-sm font-bold text-[var(--ink-on-brand)] no-underline hover:bg-[var(--brand-orange-hover)]"
          >
            <app-icon name="github" [size]="18" />
            <span>{{ lang.t().cli.viewOnGithub }}</span>
            <app-icon name="arrow-up-right" [size]="16" />
          </a>
        </div>
      </section>

      <section class="obsidian-panel p-5 sm:p-6">
        <h2 id="cli-install-heading" class="mt-0 mb-3 text-lg font-bold text-[var(--ink-primary)]">
          {{ lang.t().cli.installTitle }}
        </h2>
        <pre
          role="region"
          aria-labelledby="cli-install-heading"
          tabindex="0"
          class="m-0 overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-code)] p-4 text-xs leading-relaxed text-[var(--accent-gold)] sm:text-sm"
        ><code>git clone https://github.com/alejandrocuba/angularidades-cli.git
cd angularidades-cli
pnpm install
source &lt;(angularidades completion)</code></pre>
      </section>

      <section class="obsidian-panel p-5 sm:p-6">
        <h2 class="mt-0 mb-4 text-lg font-bold text-[var(--ink-primary)]">
          {{ lang.t().cli.commandsTitle }}
        </h2>
        <ul class="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-2" role="list">
          @for (item of lang.t().cli.commands; track item.cmd) {
            <li
              class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
            >
              <pre
                tabindex="0"
                class="m-0 overflow-x-auto text-xs font-semibold text-[var(--accent-gold)] sm:text-sm"
              ><code>{{ item.cmd }}</code></pre>
              <p class="mt-2 mb-0 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {{ item.desc }}
              </p>
            </li>
          }
        </ul>
      </section>

      <section class="obsidian-panel p-5 sm:p-6">
        <h2 class="mt-0 mb-4 text-lg font-bold text-[var(--ink-primary)]">
          {{ lang.t().cli.workflowTitle }}
        </h2>
        <ol class="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-3">
          @for (step of lang.t().cli.steps; track step.title) {
            <li
              class="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4"
            >
              <h3 class="mt-0 mb-1.5 text-sm font-bold text-[var(--accent-gold)]">
                {{ step.title }}
              </h3>
              <p class="m-0 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {{ step.desc }}
              </p>
            </li>
          }
        </ol>
      </section>
    </div>
  `
})
export class CliView {
  protected readonly lang = inject(LanguageStore);
  protected readonly links = PODCAST_LINKS;
}

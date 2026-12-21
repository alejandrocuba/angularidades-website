import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { PODCAST_LINKS } from '../../data/podcast-meta';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';

const INSTALL_SNIPPET = `git clone https://github.com/alejandrocuba/angularidades-cli.git
cd angularidades-cli
pnpm install`;

@Component({
  selector: 'app-cli-view',
  imports: [BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-20 py-10 sm:gap-28 sm:py-16">
      <!-- Centered Editorial Hero (Static on Load) -->
      <header class="mx-auto max-w-3xl text-center">
        <p class="m-0 text-xs font-bold uppercase tracking-[0.18em] text-[var(--brand-orange)]">
          {{ lang.t().cli.eyebrow }}
        </p>
        <h1
          class="mt-3 mb-4 font-mono text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--ink-pure)] sm:text-6xl"
        >
          {{ lang.t().cli.title }}
        </h1>
        <p class="m-0 text-base leading-relaxed text-[var(--ink-secondary)] sm:text-xl">
          {{ lang.t().cli.subtitle }}
        </p>

        <div class="mt-7 flex justify-center">
          <a
            [href]="links.cliRepo"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--brand-orange)] px-6 py-3 text-sm font-bold text-[var(--ink-on-brand)] no-underline transition-colors hover:bg-[var(--brand-orange-hover)]"
          >
            <app-icon name="github" [size]="18" />
            <span>{{ lang.t().cli.viewOnGithub }}</span>
            <app-icon name="arrow-up-right" [size]="16" />
          </a>
        </div>
      </header>

      <!-- Terminal Showcase Window -->
      <section
        class="group relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-code)] shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
      >
        <div
          class="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3.5"
        >
          <div class="flex items-center gap-2" aria-hidden="true">
            <span class="h-3 w-3 rounded-full bg-white/15"></span>
            <span class="h-3 w-3 rounded-full bg-white/15"></span>
            <span class="h-3 w-3 rounded-full bg-white/15"></span>
          </div>
          <h2 id="cli-install-heading" class="m-0 text-xs font-semibold text-[var(--ink-muted)]">
            {{ lang.t().cli.installTitle }}
          </h2>
          <button
            type="button"
            (click)="copyInstall()"
            class="inline-flex min-h-9 items-center rounded-md border border-[var(--border-subtle)] bg-black/40 px-3 text-xs font-semibold text-[var(--ink-primary)] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 hover:border-[var(--brand-orange)] hover:text-[var(--ink-pure)] cursor-pointer [@media(hover:none)]:opacity-100"
          >
            {{
              copied()
                ? lang.locale() === 'es'
                  ? 'Copiado'
                  : 'Copied'
                : lang.locale() === 'es'
                  ? 'Copiar'
                  : 'Copy'
            }}
          </button>
        </div>

        <pre
          role="region"
          aria-labelledby="cli-install-heading"
          tabindex="0"
          class="m-0 overflow-x-auto p-6 text-sm leading-loose text-[var(--accent-gold)] sm:p-8 sm:text-base"
        ><code>{{ installSnippet }}</code></pre>
      </section>

      <!-- Open Core Commands Typographic Grid (No Boxes) -->
      <section class="reveal-on-scroll">
        <h2 class="mt-0 mb-8 text-2xl font-bold tracking-tight text-[var(--ink-pure)] sm:text-3xl">
          {{ lang.t().cli.commandsTitle }}
        </h2>
        <ul class="m-0 grid list-none grid-cols-1 gap-x-12 gap-y-10 p-0 md:grid-cols-2" role="list">
          @for (item of lang.t().cli.commands; track item.cmd) {
            <li>
              <pre
                tabindex="0"
                class="m-0 overflow-x-auto text-sm font-semibold text-[var(--accent-gold)] sm:text-base"
              ><code>{{ item.cmd }}</code></pre>
              <p
                class="mt-2.5 mb-0 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base"
              >
                {{ item.desc }}
              </p>
            </li>
          }
        </ul>
      </section>

      <!-- Open 3-Step Production Pipeline (No Boxes) -->
      <section class="reveal-on-scroll pb-4">
        <h2 class="mt-0 mb-8 text-2xl font-bold tracking-tight text-[var(--ink-pure)] sm:text-3xl">
          {{ lang.t().cli.workflowTitle }}
        </h2>
        <ol class="m-0 grid list-none grid-cols-1 gap-10 p-0 md:grid-cols-3 md:gap-10">
          @for (step of lang.t().cli.steps; track step.title; let i = $index) {
            <li>
              <span
                class="block text-5xl font-extrabold leading-none tracking-tight text-[var(--brand-orange)]/75 tabular-meta"
                aria-hidden="true"
              >
                0{{ i + 1 }}
              </span>
              <h3 class="mt-4 mb-2 text-lg font-bold text-[var(--ink-pure)]">
                {{ step.title }}
              </h3>
              <p class="m-0 text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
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
  protected readonly installSnippet = INSTALL_SNIPPET;
  protected readonly copied = signal(false);

  private copyTimer?: ReturnType<typeof setTimeout>;

  protected copyInstall(): void {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return;
    void navigator.clipboard.writeText(this.installSnippet).then(() => {
      this.copied.set(true);
      clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout(() => this.copied.set(false), 2000);
    });
  }
}

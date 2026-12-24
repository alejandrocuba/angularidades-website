import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { PODCAST_LINKS } from '../../data/podcast-meta';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';

const INSTALL_LINES = [
  'git clone https://github.com/alejandrocuba/angularidades-cli.git',
  'cd angularidades-cli',
  'pnpm install'
];

@Component({
  selector: 'app-cli-view',
  imports: [BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto flex w-full max-w-4xl flex-col gap-14 py-8 sm:gap-16 sm:py-12">
      <!-- Developer Docs Header (Static on Load, Left-Aligned) -->
      <header>
        <h1
          class="m-0 text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-[var(--ink-pure)] sm:text-5xl"
        >
          {{ lang.t().cli.title }}
        </h1>

        <p
          class="mt-3 mb-0 max-w-[65ch] text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg"
        >
          {{ lang.t().cli.subtitle }}
        </p>

        <div class="mt-6">
          <a [href]="links.cliRepo" target="_blank" rel="noopener noreferrer" class="btn-secondary">
            <app-icon name="github" [size]="17" />
            <span>{{ lang.t().cli.viewOnGithub }}</span>
            <app-icon name="arrow-up-right" [size]="16" />
          </a>
        </div>
      </header>

      <!-- Quick Setup Section -->
      <section>
        <h2
          id="cli-install-heading"
          class="mt-0 mb-5 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
        >
          {{ lang.t().cli.installTitle }}
        </h2>

        <div
          class="group relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-code)] shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
        >
          <div
            class="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-1.5"
          >
            <div class="flex items-center gap-2" aria-hidden="true">
              <span class="h-2.5 w-2.5 rounded-full bg-white/15"></span>
              <span class="h-2.5 w-2.5 rounded-full bg-white/15"></span>
              <span class="h-2.5 w-2.5 rounded-full bg-white/15"></span>
            </div>

            <button
              type="button"
              (click)="copyText('install', installSnippet)"
              [attr.aria-label]="
                copiedKey() === 'install'
                  ? lang.locale() === 'es'
                    ? 'Copiado'
                    : 'Copied'
                  : lang.locale() === 'es'
                    ? 'Copiar comandos de instalación'
                    : 'Copy setup commands'
              "
              class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink-pure)] cursor-pointer"
            >
              <app-icon
                [name]="copiedKey() === 'install' ? 'check' : 'copy'"
                [size]="15"
                [class.text-[var(--status-live)]]="copiedKey() === 'install'"
              />
            </button>
          </div>

          <pre
            role="region"
            aria-labelledby="cli-install-heading"
            tabindex="0"
            class="m-0 overflow-x-auto py-4 text-sm leading-relaxed text-[var(--accent-gold)] sm:py-5 sm:text-base"
          ><code>@for (line of installLines; track line) {<span class="block px-5 py-1 transition-colors duration-150 hover:bg-[var(--surface-hover)] sm:px-7">{{ line }}</span>}</code></pre>
        </div>
      </section>

      <!-- Narrative Production Workflow -->
      <section class="reveal-on-scroll">
        <h2
          class="mt-0 mb-4 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
        >
          {{ lang.t().cli.workflowTitle }}
        </h2>
        <p class="m-0 max-w-[65ch] text-base leading-[1.7] text-[var(--ink-secondary)] sm:text-lg">
          {{ lang.t().cli.workflowBody }}
        </p>
      </section>

      <!-- Scannable Command Reference Table -->
      <section class="reveal-on-scroll pb-4">
        <h2
          class="mt-0 mb-6 text-2xl font-bold tracking-[-0.02em] text-[var(--ink-pure)] sm:text-3xl"
        >
          {{ lang.t().cli.commandsTitle }}
        </h2>
        <ul
          class="obsidian-panel m-0 list-none divide-y divide-[var(--border-hairline)] overflow-hidden p-0"
          role="list"
        >
          @for (item of lang.t().cli.commands; track item.cmd) {
            <li
              class="grid grid-cols-1 gap-2 px-6 py-5 transition-colors duration-150 hover:bg-[var(--surface-hover)] md:grid-cols-[minmax(0,0.48fr)_minmax(0,0.52fr)] md:items-baseline md:gap-8"
            >
              <div class="flex items-center justify-between gap-2">
                <pre
                  class="m-0 min-w-0 whitespace-pre-wrap break-words font-mono text-sm font-semibold text-[var(--accent-gold)] sm:text-base"
                ><code>{{ item.cmd }}</code></pre>
                <button
                  type="button"
                  (click)="copyText(item.cmd, item.cmd)"
                  [attr.aria-label]="
                    copiedKey() === item.cmd
                      ? lang.locale() === 'es'
                        ? 'Comando copiado'
                        : 'Command copied'
                      : (lang.locale() === 'es' ? 'Copiar ' : 'Copy ') + item.cmd
                  "
                  class="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] transition-colors hover:bg-white/5 hover:text-[var(--ink-pure)] cursor-pointer"
                >
                  <app-icon
                    [name]="copiedKey() === item.cmd ? 'check' : 'copy'"
                    [size]="15"
                    [class.text-[var(--status-live)]]="copiedKey() === item.cmd"
                  />
                </button>
              </div>
              <p class="m-0 text-base leading-[1.6] text-[var(--ink-secondary)]">
                {{ item.desc }}
              </p>
            </li>
          }
        </ul>
      </section>
    </div>
  `
})
export class CliView {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly lang = inject(LanguageStore);
  protected readonly links = PODCAST_LINKS;
  protected readonly installLines = INSTALL_LINES;
  protected readonly installSnippet = INSTALL_LINES.join('\n');
  protected readonly copiedKey = signal<string | null>(null);

  private copyTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.destroyRef.onDestroy(() => clearTimeout(this.copyTimer));
  }

  protected copyText(key: string, text: string): void {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return;
    void navigator.clipboard
      .writeText(text)
      .then(() => {
        this.copiedKey.set(key);
        clearTimeout(this.copyTimer);
        this.copyTimer = setTimeout(() => this.copiedKey.set(null), 2000);
      })
      .catch(() => {
        this.copiedKey.set(null);
      });
  }
}

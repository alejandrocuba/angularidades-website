import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageStore } from '../i18n/language';
import { PODCAST_LINKS } from '../data/podcast-meta';
import { BrandIcon } from '../ui/icons/brand-icons';

@Component({
  selector: 'app-site-footer',
  imports: [BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer
      class="relative z-10 border-t border-[var(--border-subtle)] bg-[var(--surface-shell)] py-5"
    >
      <div
        class="mx-auto flex max-w-[var(--max-w)] flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-8"
      >
        <p class="m-0 text-sm text-[var(--ink-muted)]">
          &copy; {{ currentYear }} {{ lang.t().footer.rights }} · {{ lang.t().footer.tagline }}
        </p>

        <ul class="flex items-center gap-3" role="list">
          <li>
            <a
              [href]="links.youtube"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <app-icon name="youtube" [size]="18" />
            </a>
          </li>
          <li>
            <a
              [href]="links.spotify"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Spotify"
              class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <app-icon name="spotify" [size]="18" />
            </a>
          </li>
          <li>
            <a
              [href]="links.apple"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Apple Podcasts"
              class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <app-icon name="apple" [size]="18" />
            </a>
          </li>
        </ul>
      </div>
    </footer>
  `
})
export class SiteFooter {
  protected readonly lang = inject(LanguageStore);
  protected readonly links = PODCAST_LINKS;
  protected readonly currentYear = new Date().getFullYear();
}

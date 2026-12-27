import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { injectSwitchLocale } from '@analogjs/router/i18n';
import { PODCAST_LINKS } from '../data/podcast-meta';
import { alternateLocalePath, AppLocale, injectAppLocale } from '../i18n/locale-routes';
import { BrandIcon } from '../ui/icons/brand-icons';

function tryInjectSwitchLocale(): ((targetLocale: string) => void) | null {
  try {
    return injectSwitchLocale();
  } catch {
    return null;
  }
}

@Component({
  selector: 'app-site-footer',
  imports: [BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="relative z-10 bg-[var(--surface-shell)] py-6">
      <div
        class="mx-auto flex max-w-[var(--max-w)] flex-wrap items-center justify-start gap-x-3 gap-y-2 px-4 sm:flex-nowrap sm:justify-between sm:px-8"
      >
        <p class="order-3 m-0 basis-full text-sm text-[var(--ink-muted)] sm:order-1 sm:basis-auto">
          &copy; {{ currentYear }} <ng-container i18n="@@footerRights">Angularidades</ng-container>
        </p>

        <div
          class="order-2 flex items-center gap-1 text-sm sm:order-2 sm:me-auto"
          role="group"
          i18n-aria-label="@@footerLanguageGroup"
          aria-label="Idioma"
        >
          <button
            type="button"
            (click)="selectLanguage('es')"
            [attr.aria-pressed]="locale === 'es'"
            class="inline-flex min-h-11 items-center rounded px-1.5 transition-colors cursor-pointer"
            [class.font-semibold]="locale === 'es'"
            [class.text-[var(--ink-secondary)]]="locale === 'es'"
            [class.text-[var(--ink-muted)]]="locale !== 'es'"
            [class.hover:text-[var(--ink-primary)]]="locale !== 'es'"
          >
            Español
          </button>
          <span class="text-[var(--ink-muted)]" aria-hidden="true">|</span>
          <button
            type="button"
            (click)="selectLanguage('en')"
            [attr.aria-pressed]="locale === 'en'"
            class="inline-flex min-h-11 items-center rounded px-1.5 transition-colors cursor-pointer"
            [class.font-semibold]="locale === 'en'"
            [class.text-[var(--ink-secondary)]]="locale === 'en'"
            [class.text-[var(--ink-muted)]]="locale !== 'en'"
            [class.hover:text-[var(--ink-primary)]]="locale !== 'en'"
          >
            English
          </button>
        </div>

        <ul class="order-1 m-0 flex list-none items-center gap-1 p-0 sm:order-3" role="list">
          <li>
            <a
              [href]="links.youtube"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--brand-orange)]"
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
              class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--brand-orange)]"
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
              class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--brand-orange)]"
            >
              <app-icon name="apple" [size]="18" />
            </a>
          </li>
          <li>
            <a
              [href]="links.linkedin"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--brand-orange)]"
            >
              <app-icon name="linkedin" [size]="18" />
            </a>
          </li>
        </ul>
      </div>
    </footer>
  `
})
export class SiteFooter {
  protected readonly locale = injectAppLocale();
  private readonly router = inject(Router);
  private readonly switchLocaleFn = tryInjectSwitchLocale();
  protected readonly links = PODCAST_LINKS;
  protected readonly currentYear = new Date().getFullYear();

  protected selectLanguage(target: AppLocale): void {
    if (this.locale === target || typeof window === 'undefined') return;
    if (target === 'en' && this.switchLocaleFn) {
      this.switchLocaleFn('en');
      return;
    }
    window.location.href = alternateLocalePath(this.router.url, target);
  }
}

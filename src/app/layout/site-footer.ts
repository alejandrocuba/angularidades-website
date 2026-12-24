import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LanguageStore } from '../i18n/language';
import { Locale } from '../i18n/i18n.model';
import { PODCAST_LINKS } from '../data/podcast-meta';
import { BrandIcon } from '../ui/icons/brand-icons';

@Component({
  selector: 'app-site-footer',
  imports: [BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="relative z-10 bg-[var(--surface-shell)] py-6">
      <div
        class="mx-auto flex max-w-[var(--max-w)] flex-wrap items-center justify-start gap-x-4 gap-y-2 px-4 sm:flex-nowrap sm:justify-between sm:px-8"
      >
        <p class="order-3 m-0 basis-full text-sm text-[var(--ink-muted)] sm:order-1 sm:basis-auto">
          &copy; {{ currentYear }} {{ lang.t().footer.rights }} · {{ lang.t().footer.tagline }}
        </p>

        <div
          class="order-2 flex items-center gap-1 text-sm sm:order-2 sm:me-auto"
          role="group"
          [attr.aria-label]="lang.locale() === 'es' ? 'Idioma' : 'Language'"
        >
          <button
            type="button"
            (click)="selectLanguage('es')"
            [attr.aria-pressed]="lang.locale() === 'es'"
            class="inline-flex min-h-11 items-center rounded px-1.5 transition-colors cursor-pointer"
            [class.font-semibold]="lang.locale() === 'es'"
            [class.text-[var(--ink-primary)]]="lang.locale() === 'es'"
            [class.text-[var(--ink-muted)]]="lang.locale() !== 'es'"
            [class.hover:text-[var(--ink-primary)]]="lang.locale() !== 'es'"
          >
            Español
          </button>
          <span class="text-[var(--ink-muted)]" aria-hidden="true">|</span>
          <button
            type="button"
            (click)="selectLanguage('en')"
            [attr.aria-pressed]="lang.locale() === 'en'"
            class="inline-flex min-h-11 items-center rounded px-1.5 transition-colors cursor-pointer"
            [class.font-semibold]="lang.locale() === 'en'"
            [class.text-[var(--ink-primary)]]="lang.locale() === 'en'"
            [class.text-[var(--ink-muted)]]="lang.locale() !== 'en'"
            [class.hover:text-[var(--ink-primary)]]="lang.locale() !== 'en'"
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
  protected readonly lang = inject(LanguageStore);
  private readonly router = inject(Router);
  protected readonly links = PODCAST_LINKS;
  protected readonly currentYear = new Date().getFullYear();

  protected selectLanguage(target: Locale): void {
    if (this.lang.locale() === target) return;
    const savedY = typeof window !== 'undefined' ? window.scrollY : 0;
    const nextUrl = this.lang.switchLocaleUrl(this.router.url, target);
    this.lang.setLocale(target, true);
    void this.router.navigateByUrl(nextUrl).then(() => {
      if (typeof window !== 'undefined') {
        requestAnimationFrame(() => {
          window.scrollTo({ top: savedY, behavior: 'instant' as ScrollBehavior });
        });
      }
    });
  }
}

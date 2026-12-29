import { Component } from '@angular/core';
import { PODCAST_LINKS } from '../data/podcast-meta';
import { BrandIcon } from '../ui/icons/brand-icons';

declare const __BUILD_YEAR__: number;

@Component({
  selector: 'app-site-footer',
  imports: [BrandIcon],
  template: `
    <footer class="relative z-10 bg-[var(--surface-shell)] py-6">
      <div
        class="mx-auto flex max-w-[var(--max-w)] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 sm:flex-nowrap sm:px-8"
      >
        <p class="order-2 m-0 text-sm text-[var(--ink-muted)] sm:order-1">
          &copy; {{ currentYear }} Angularidades &middot; Podcast sobre Angular en español
        </p>

        <ul class="order-1 m-0 flex list-none items-center gap-1 p-0 sm:order-2" role="list">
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
          <li>
            <a
              [href]="links.websiteRepo"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Repositorio en GitHub"
              class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--ink-secondary)] transition-colors duration-150 hover:text-[var(--brand-orange)]"
            >
              <app-icon name="github" [size]="18" />
            </a>
          </li>
        </ul>
      </div>
    </footer>
  `
})
export class SiteFooter {
  protected readonly links = PODCAST_LINKS;
  protected readonly currentYear =
    typeof __BUILD_YEAR__ !== 'undefined' ? __BUILD_YEAR__ : new Date().getUTCFullYear();
}

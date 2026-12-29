import { Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { PODCAST_LINKS } from '../data/podcast-meta';
import { BrandIcon } from '../ui/icons/brand-icons';
import { FooterTechnicalInfo } from './footer-technical-info';

declare const __BUILD_YEAR__: number;

@Component({
  selector: 'app-site-footer',
  imports: [BrandIcon, FooterTechnicalInfo],
  template: `
    <footer
      #footerEl
      class="relative z-10 border-t border-[var(--border-hairline)] bg-[var(--surface-shell)]"
    >
      <app-footer-technical-info [open]="techInfoOpen()" />
      <div
        class="mx-auto flex max-w-[var(--max-w)] flex-col items-center gap-x-3 gap-y-2 px-4 py-6 text-center sm:px-8 md:flex-row md:items-center md:justify-between md:text-start"
      >
        <p
          class="contents text-base text-[var(--ink-muted)] md:order-1 md:m-0 md:flex md:flex-row md:items-center md:gap-x-1.5"
        >
          <span class="order-3 whitespace-nowrap md:order-1"
            >&copy; {{ currentYear }} Angularidades</span
          >
          <span class="hidden md:order-2 md:inline" aria-hidden="true">&middot;</span>
          <button
            type="button"
            (click)="toggleTechInfo()"
            [attr.aria-expanded]="techInfoOpen()"
            aria-controls="footer-technical-info-panel"
            class="indicator-action order-1 inline-flex min-h-11 items-center gap-1 whitespace-nowrap px-0.5 text-base text-[var(--ink-secondary)] hover:text-[var(--ink-pure)] md:order-3 cursor-pointer"
          >
            <span>Cómo está construido este sitio</span>
            <app-icon
              name="chevron-up"
              [size]="15"
              class="footer-disclosure-caret text-[var(--brand-orange)]"
              [class.is-open]="techInfoOpen()"
            />
          </button>
        </p>

        <ul class="order-2 m-0 flex list-none items-center gap-1 p-0 md:order-2" role="list">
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
  private readonly destroyRef = inject(DestroyRef);
  private readonly footerEl = viewChild<ElementRef<HTMLElement>>('footerEl');

  protected readonly links = PODCAST_LINKS;
  protected readonly currentYear =
    typeof __BUILD_YEAR__ !== 'undefined' ? __BUILD_YEAR__ : new Date().getUTCFullYear();
  protected readonly techInfoOpen = signal(false);

  private resizeObserver?: ResizeObserver;
  private settleTimer?: ReturnType<typeof setTimeout>;
  private rafId: number | null = null;

  constructor() {
    this.destroyRef.onDestroy(() => this.cleanupScrollFollow());
  }

  protected toggleTechInfo(): void {
    const next = !this.techInfoOpen();
    this.techInfoOpen.set(next);
    this.cleanupScrollFollow();

    if (!next || typeof window === 'undefined') return;
    const footer = this.footerEl()?.nativeElement;
    if (!footer) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) {
      if (typeof requestAnimationFrame === 'function') {
        this.rafId = requestAnimationFrame(() => {
          this.rafId = null;
          footer.scrollIntoView?.({ behavior: 'auto', block: 'end' });
        });
      }
      return;
    }

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        if (this.techInfoOpen()) {
          footer.scrollIntoView?.({ behavior: 'instant' as ScrollBehavior, block: 'end' });
        }
      });
      this.resizeObserver.observe(footer);
      this.settleTimer = setTimeout(() => {
        this.cleanupScrollFollow();
        if (this.techInfoOpen()) {
          footer.scrollIntoView?.({ behavior: 'smooth', block: 'end' });
        }
      }, 350);
    } else {
      footer.scrollIntoView?.({ behavior: 'smooth', block: 'end' });
    }
  }

  private cleanupScrollFollow(): void {
    this.resizeObserver?.disconnect();
    this.resizeObserver = undefined;
    if (this.settleTimer !== undefined) {
      clearTimeout(this.settleTimer);
      this.settleTimer = undefined;
    }
    if (this.rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}

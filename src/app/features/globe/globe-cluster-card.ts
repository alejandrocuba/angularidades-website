import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  viewChild
} from '@angular/core';
import { Router } from '@angular/router';
import { GlobeLocationCluster } from '../../data/episode.model';
import { BrandIcon } from '../../ui/icons/brand-icons';
import { EpisodeList } from '../archive/episode-list';

@Component({
  selector: 'app-globe-cluster-card',
  imports: [BrandIcon, EpisodeList],
  template: `
    <div
      #popoverEl
      id="location-popover"
      class="app-popover"
      popover="auto"
      (toggle)="onPopoverToggle($event)"
    >
      @if (cluster(); as active) {
        <div
          class="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-4 sm:px-6 sm:py-5"
        >
          <div class="min-w-0">
            @if (active.event) {
              <p
                class="mt-0 mb-1 inline-flex items-center gap-1.5 text-sm font-bold uppercase tracking-[0.12em] text-[var(--brand-orange)]"
              >
                <app-icon name="map-pin" [size]="14" />
                <span>{{ active.event }}</span>
              </p>
            }
            <h2
              class="m-0 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xl font-bold leading-snug tracking-tight text-[var(--ink-pure)]"
            >
              <span>{{ active.city ? active.city + ', ' + active.country : active.country }}</span>
              <span class="text-[var(--ink-muted)]" aria-hidden="true">&middot;</span>
              <span class="font-medium text-[var(--ink-muted)] tabular-meta">
                {{ episodeCountLabel() }}
              </span>
            </h2>
          </div>
          <button
            type="button"
            popovertarget="location-popover"
            popovertargetaction="hide"
            aria-label="Cerrar ficha"
            class="-me-2 -mt-1 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink-pure)] cursor-pointer"
          >
            <app-icon name="close" [size]="18" />
          </button>
        </div>

        <app-episode-list
          class="flex min-h-0 flex-1 flex-col"
          [episodes]="active.episodes"
          [showLocations]="false"
          [showGuests]="true"
          transitionSource="popover"
          (guestClick)="onGuestClick($event)"
        />
      }
    </div>
  `
})
export class GlobeClusterCard {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly popoverEl = viewChild<ElementRef<HTMLElement>>('popoverEl');
  private pendingRafId: number | null = null;

  readonly cluster = input<GlobeLocationCluster | null>(null);
  readonly closeCard = output<void>();

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.pendingRafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(this.pendingRafId);
        this.pendingRafId = null;
      }
    });
  }

  protected readonly episodeCountLabel = computed(() => {
    const active = this.cluster();
    if (!active) return '';
    const count = active.episodes.length;
    const unit = count === 1 ? 'episodio' : 'episodios';
    return `${count} ${unit}`;
  });

  protected onGuestClick(guest: string): void {
    const popover = this.popoverEl()?.nativeElement as
      (HTMLElement & { hidePopover?: () => void }) | undefined;
    popover?.hidePopover?.();
    this.closeCard.emit();
    void this.router.navigate(['/'], {
      queryParams: { q: guest },
      replaceUrl: true
    });
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (this.pendingRafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.pendingRafId);
    }
    this.pendingRafId = requestAnimationFrame(() => {
      this.pendingRafId = null;
      document.getElementById('episodes-section')?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
      const searchInput = document.getElementById(
        'episode-search-input'
      ) as HTMLInputElement | null;
      searchInput?.focus({ preventScroll: true });
    });
  }

  protected onPopoverToggle(event: Event): void {
    const toggleEvent = event as Event & { newState?: string };
    if (toggleEvent.newState === 'closed' && this.cluster() !== null) {
      this.closeCard.emit();
    }
  }
}

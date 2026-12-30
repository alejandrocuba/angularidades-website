import { Component, computed, ElementRef, input, output, viewChild } from '@angular/core';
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
          class="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-4 sm:px-6"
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
              class="m-0 text-xl font-bold leading-snug tracking-tight text-[var(--ink-pure)] text-pretty"
            >
              @if (showLocations()) {
                {{ episodeCountLabel() }} desde esta región
              } @else {
                {{ active.city ? active.city + ', ' + active.country : active.country }}
              }
            </h2>
            @if (!showLocations()) {
              <p class="mt-0.5 mb-0 text-sm font-medium text-[var(--ink-muted)] tabular-meta">
                {{ episodeCountLabel() }}
              </p>
            }
          </div>
          <button
            type="button"
            popovertarget="location-popover"
            popovertargetaction="hide"
            aria-label="Cerrar ficha"
            class="-me-2 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink-pure)] cursor-pointer"
          >
            <app-icon name="close" [size]="18" />
          </button>
        </div>
      }

      @defer (when cluster() !== null; prefetch on idle) {
        @if (cluster(); as active) {
          <app-episode-list
            class="flex min-h-0 flex-1 flex-col"
            [episodes]="active.episodes"
            [showLocations]="showLocations()"
            [locationDisplay]="locationDisplay()"
            [showGuests]="true"
            transitionSource="popover"
            (guestClick)="onGuestClick($event)"
          />
        }
      }
    </div>
  `
})
export class GlobeClusterCard {
  private readonly popoverEl = viewChild<ElementRef<HTMLElement>>('popoverEl');

  readonly cluster = input<GlobeLocationCluster | null>(null);
  readonly showLocations = input(false);
  readonly locationDisplay = input<'country' | 'city' | 'city-country'>('country');
  readonly closeCard = output<void>();
  readonly guestSelect = output<string>();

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
    this.guestSelect.emit(guest);
  }

  protected onPopoverToggle(event: Event): void {
    const toggleEvent = event as Event & { newState?: string };
    if (toggleEvent.newState === 'closed' && this.cluster() !== null) {
      this.closeCard.emit();
    }
  }
}

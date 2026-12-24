import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  viewChild
} from '@angular/core';
import { GlobeLocationCluster } from '../../data/episode.model';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';
import { EpisodeList } from '../archive/episode-list';

@Component({
  selector: 'app-globe-cluster-card',
  imports: [BrandIcon, EpisodeList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #popoverEl
      id="location-popover"
      class="app-popover"
      popover="auto"
      (toggle)="onPopoverToggle($event)"
    >
      @if (cluster(); as active) {
        <div class="flex items-start justify-between gap-3 pb-3">
          <div class="min-w-0">
            @if (active.event) {
              <p
                class="mt-0 mb-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--brand-orange)]"
              >
                <app-icon name="map-pin" [size]="14" />
                <span>{{ active.event }}</span>
              </p>
            }
            <h2
              class="m-0 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xl font-bold leading-snug tracking-tight text-[var(--ink-pure)]"
            >
              <span>{{ active.city ? active.city + ', ' + active.country : active.country }}</span>
              <span class="font-medium text-[var(--ink-muted)] tabular-meta">
                {{ episodeCountLabel() }}
              </span>
            </h2>
          </div>
          <button
            type="button"
            popovertarget="location-popover"
            popovertargetaction="hide"
            [attr.aria-label]="lang.t().globe.closeCard"
            class="-me-2 -mt-1 inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink-pure)] cursor-pointer"
          >
            <app-icon name="close" [size]="18" />
          </button>
        </div>

        @if (active.guests.length > 0) {
          <div
            class="mt-1 mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--border-hairline)] pt-3"
          >
            <span class="text-sm font-medium text-[var(--ink-muted)]">
              {{
                active.guests.length === 1
                  ? lang.locale() === 'es'
                    ? 'Invitado:'
                    : 'Guest:'
                  : lang.t().archive.guestsLabel
              }}
            </span>
            <ul class="m-0 flex list-none flex-wrap items-center gap-x-3 gap-y-1 p-0" role="list">
              @for (guest of active.guests; track guest) {
                <li>
                  <button
                    type="button"
                    (click)="toggleGuest(guest)"
                    [attr.aria-pressed]="selectedGuest() === guest"
                    class="indicator-action inline-flex min-h-11 items-center px-0.5 text-sm cursor-pointer"
                  >
                    {{ guest }}
                  </button>
                </li>
              }
            </ul>
          </div>
        }

        <div class="border-t border-[var(--border-hairline)] pt-1">
          <app-episode-list
            [episodes]="visibleEpisodes()"
            [showScrollCue]="false"
            (episodeClick)="close()"
          />
        </div>
      }
    </div>
  `
})
export class GlobeClusterCard {
  protected readonly lang = inject(LanguageStore);

  readonly cluster = input<GlobeLocationCluster | null>(null);
  readonly closeCard = output<void>();

  private readonly popoverEl = viewChild<ElementRef<HTMLElement>>('popoverEl');

  protected readonly selectedGuest = linkedSignal<GlobeLocationCluster | null, string | null>({
    source: this.cluster,
    computation: () => null
  });

  protected readonly episodeCountLabel = computed(() => {
    const active = this.cluster();
    if (!active) return '';
    const count = active.episodes.length;
    if (this.lang.locale() === 'es') {
      return `${count} ${count === 1 ? 'episodio' : 'episodios'}`;
    }
    return `${count} ${count === 1 ? 'episode' : 'episodes'}`;
  });

  protected readonly visibleEpisodes = computed(() => {
    const active = this.cluster();
    if (!active) return [];
    const guest = this.selectedGuest();
    if (!guest) return active.episodes;
    return active.episodes.filter((ep) => ep.guests.includes(guest));
  });

  protected toggleGuest(guest: string): void {
    this.selectedGuest.update((current) => (current === guest ? null : guest));
  }

  protected onPopoverToggle(event: Event): void {
    const toggleEvent = event as Event & { newState?: string };
    if (toggleEvent.newState === 'closed' && this.cluster() !== null) {
      this.closeCard.emit();
    }
  }

  protected close(): void {
    const el = this.popoverEl()?.nativeElement as
      (HTMLElement & { hidePopover?: () => void }) | undefined;
    el?.hidePopover?.();
    this.closeCard.emit();
  }
}

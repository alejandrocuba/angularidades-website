import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  viewChild
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Episode } from '../../data/episode.model';
import { buildYoutubeThumbnailUrl, formatEpisodeTitle } from '../../data/episodes';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';

@Component({
  selector: 'app-shuffle-popover',
  imports: [RouterLink, BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div #popoverEl id="shuffle-popover" class="app-popover" popover="auto">
      @if (episode(); as ep) {
        <div class="flex items-center justify-between gap-2 pb-3">
          <span class="text-xs font-bold uppercase tracking-wider text-[var(--accent-gold)]">
            {{ lang.t().archive.shuffleTitle }} · #{{ ep.slug }}
          </span>
          <button
            type="button"
            popovertarget="shuffle-popover"
            popovertargetaction="hide"
            [attr.aria-label]="lang.t().archive.closePopover"
            class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <app-icon name="close" [size]="18" />
          </button>
        </div>

        @if (thumbnailUrl(); as thumb) {
          <img
            [src]="thumb"
            [alt]="ep.title"
            width="480"
            height="270"
            loading="lazy"
            decoding="async"
            class="aspect-video w-full rounded-xl border border-[var(--border-subtle)] object-cover"
          />
        }

        <h2 class="mt-3 mb-1 text-base font-bold leading-snug text-[var(--ink-primary)]">
          {{ displayTitle(ep) }}
        </h2>

        @if (ep.guests.length > 0) {
          <p class="m-0 text-xs text-[var(--ink-secondary)]">
            {{ lang.t().archive.guestsLabel }} {{ ep.guests.join(', ') }}
          </p>
        }

        <div class="mt-4 flex flex-wrap items-center gap-2.5">
          <a
            [routerLink]="lang.routeFor('episode', ep.slug)"
            (click)="close()"
            class="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--brand-orange)] px-4 py-2 text-sm font-bold text-[var(--ink-on-brand)] no-underline hover:bg-[var(--brand-orange-hover)]"
          >
            <span>{{ lang.t().archive.watchEpisode }}</span>
            <app-icon name="arrow-up-right" [size]="16" />
          </a>

          <button
            type="button"
            (click)="respin.emit()"
            class="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-shell)] px-3.5 py-2 text-sm font-semibold text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] cursor-pointer"
          >
            <app-icon name="shuffle" [size]="16" />
            <span>{{ lang.t().archive.anotherRandom }}</span>
          </button>
        </div>
      }
    </div>
  `
})
export class ShufflePopover {
  protected readonly lang = inject(LanguageStore);
  readonly episode = input<Episode | null>(null);
  readonly respin = output<void>();

  private readonly popoverEl = viewChild<ElementRef<HTMLElement>>('popoverEl');

  protected readonly thumbnailUrl = computed(() => {
    const ep = this.episode();
    return ep ? buildYoutubeThumbnailUrl(ep.videoId, 'hqdefault') : null;
  });

  protected displayTitle(ep: Episode): string {
    const raw = this.lang.locale() === 'en' && ep.titleEn ? ep.titleEn : ep.title;
    return formatEpisodeTitle(raw);
  }

  protected close(): void {
    const el = this.popoverEl()?.nativeElement as
      (HTMLElement & { hidePopover?: () => void }) | undefined;
    el?.hidePopover?.();
  }
}

import {
  afterNextRender,
  afterRenderEffect,
  Component,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';
import { TopicFilterContent } from '../../data/cms-content.model';
import { Episode } from '../../data/episode.model';
import { BrandIcon } from '../../ui/icons/brand-icons';

interface WebMcpSubmitEvent extends SubmitEvent {
  readonly agentInvoked?: boolean;
  respondWith?: (response: Promise<unknown>) => void;
}

@Component({
  selector: 'app-episode-search-bar',
  imports: [BrandIcon],
  template: `
    <div class="shrink-0 border-b border-[var(--border-hairline)] p-4 sm:p-6">
      <search class="block">
        <form
          (submit)="onFormSubmit($event)"
          toolname="search_episodes"
          tooldescription="Filter the Angularidades Spanish Angular podcast episode archive by topic, guest, or country"
          toolautosubmit
        >
          <label for="episode-search-input" class="sr-only">
            Buscar episodios, invitados o países
          </label>
          <div class="relative flex items-center">
            <span
              class="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3.5 text-[var(--ink-muted)]"
            >
              <app-icon name="search" [size]="18" />
            </span>
            <input
              #searchInput
              id="episode-search-input"
              name="q"
              type="search"
              toolparamdescription="Search query: topic, guest name, or country"
              [value]="query()"
              (input)="onSearchInput($event)"
              placeholder="Buscar por tema, invitado o país..."
              autocomplete="off"
              class="min-h-12 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-code)] py-2.5 ps-11 pe-11 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] transition-colors duration-150 focus:border-[var(--brand-orange)] focus:outline-none"
            />
            @if (query()) {
              <button
                type="button"
                (click)="clearSearch.emit()"
                aria-label="Limpiar búsqueda"
                class="absolute inset-y-0 end-0 my-auto me-0.5 inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--ink-pure)] cursor-pointer"
              >
                <app-icon name="close" [size]="16" />
              </button>
            }
          </div>
          <button type="submit" class="sr-only">Buscar</button>
        </form>
      </search>

      <div class="relative mt-4 flex items-center">
        @if (canScrollLeft()) {
          <div
            class="pointer-events-none absolute inset-y-0 start-0 z-10 flex items-center bg-gradient-to-r from-[var(--surface-shell)] via-[var(--surface-shell)]/85 to-transparent pe-4"
          >
            <button
              type="button"
              (click)="scrollChips('left')"
              aria-label="Ver filtros anteriores"
              class="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-pure)] transition-colors duration-150 hover:border-[var(--brand-orange-hover)] hover:bg-[var(--brand-orange-hover)] hover:text-[var(--ink-on-brand)] focus-visible:border-[var(--brand-orange-hover)] focus-visible:bg-[var(--brand-orange-hover)] focus-visible:text-[var(--ink-on-brand)] sm:h-9 sm:w-9 cursor-pointer"
            >
              <app-icon name="arrow-left" [size]="16" />
            </button>
          </div>
        }

        <div
          #chipRail
          class="chip-rail flex min-w-0 flex-1 flex-nowrap items-center gap-2 overflow-x-auto scroll-smooth"
          role="group"
          aria-label="Filtrar por tema"
        >
          <span
            class="me-1 shrink-0 text-sm font-medium text-[var(--ink-muted)]"
            aria-hidden="true"
          >
            Filtrar:
          </span>

          @for (topic of topics(); track topic.id) {
            <button
              type="button"
              (click)="toggleTopic.emit(topic.id)"
              [attr.aria-pressed]="selectedTopic() === topic.id"
              class="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-sm transition-colors duration-150 sm:min-h-9 cursor-pointer"
              [class.border-[var(--brand-orange)]]="selectedTopic() === topic.id"
              [class.bg-[var(--brand-orange)]]="selectedTopic() === topic.id"
              [class.text-[var(--ink-on-brand)]]="selectedTopic() === topic.id"
              [class.font-semibold]="selectedTopic() === topic.id"
              [class.border-[var(--border-subtle)]]="selectedTopic() !== topic.id"
              [class.bg-black/25]="selectedTopic() !== topic.id"
              [class.text-[var(--ink-primary)]]="selectedTopic() !== topic.id"
              [class.font-medium]="selectedTopic() !== topic.id"
              [class.hover:border-[var(--border-strong)]]="selectedTopic() !== topic.id"
              [class.hover:bg-[var(--surface-hover)]]="selectedTopic() !== topic.id"
              [class.hover:text-[var(--ink-pure)]]="selectedTopic() !== topic.id"
            >
              {{ topic.label }}
            </button>
          }
        </div>

        @if (canScrollRight()) {
          <div
            class="pointer-events-none absolute inset-y-0 end-0 z-10 flex items-center bg-gradient-to-l from-[var(--surface-shell)] via-[var(--surface-shell)]/85 to-transparent ps-4"
          >
            <button
              type="button"
              (click)="scrollChips('right')"
              aria-label="Ver más filtros"
              class="pointer-events-auto inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-pure)] transition-colors duration-150 hover:border-[var(--brand-orange-hover)] hover:bg-[var(--brand-orange-hover)] hover:text-[var(--ink-on-brand)] focus-visible:border-[var(--brand-orange-hover)] focus-visible:bg-[var(--brand-orange-hover)] focus-visible:text-[var(--ink-on-brand)] sm:h-9 sm:w-9 cursor-pointer"
            >
              <app-icon name="arrow-right" [size]="16" />
            </button>
          </div>
        }
      </div>

      @if (locationFilter(); as loc) {
        <div class="mt-3 flex items-center gap-2">
          <span class="text-sm text-[var(--ink-muted)]">Ubicación:</span>
          <button
            type="button"
            (click)="clearLocation.emit()"
            aria-label="Quitar filtro de ubicación"
            class="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[var(--brand-orange)] px-3.5 py-1 text-sm font-semibold text-[var(--ink-on-brand)] sm:min-h-9 cursor-pointer"
          >
            <span>{{ loc }}</span>
            <app-icon name="close" [size]="14" />
          </button>
        </div>
      }
    </div>
  `
})
export class EpisodeSearchBar {
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);

  readonly query = input.required<string>();
  readonly selectedTopic = input<string | null>(null);
  readonly locationFilter = input<string | null>(null);
  readonly topics = input.required<readonly TopicFilterContent[]>();
  readonly focusTrigger = input<number>(0);
  readonly getSearchResults = input<(() => readonly Episode[]) | null>(null);

  readonly queryChange = output<string>();
  readonly clearSearch = output<void>();
  readonly toggleTopic = output<string>();
  readonly clearLocation = output<void>();

  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly chipRail = viewChild<ElementRef<HTMLElement>>('chipRail');
  protected readonly canScrollLeft = signal(false);
  protected readonly canScrollRight = signal(false);
  private lastFocusNonce = 0;

  constructor() {
    afterRenderEffect(() => {
      const nonce = this.focusTrigger();
      if (nonce <= 0 || nonce === this.lastFocusNonce) return;
      const inputEl = this.searchInput()?.nativeElement;
      if (!inputEl) return;
      this.lastFocusNonce = nonce;
      this.focusInput();
    });

    afterNextRender(() => {
      const rail = this.chipRail()?.nativeElement;
      if (!rail) return;
      this.updateChipScrollState();

      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => this.updateChipScrollState());
        ro.observe(rail);
        this.destroyRef.onDestroy(() => ro.disconnect());
      }

      let raf = 0;
      const onScroll = () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          this.updateChipScrollState();
        });
      };
      rail.addEventListener('scroll', onScroll, { passive: true });
      this.destroyRef.onDestroy(() => {
        rail.removeEventListener('scroll', onScroll);
        if (raf) cancelAnimationFrame(raf);
      });
    });
  }

  focusInput(): void {
    this.searchInput()?.nativeElement.focus({ preventScroll: true });
  }

  protected onSearchInput(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    this.queryChange.emit(input?.value ?? '');
  }

  protected onFormSubmit(event: Event): void {
    event.preventDefault();
    const form = event.currentTarget as HTMLFormElement | null;
    const rawQuery = form ? new FormData(form).get('q') : this.searchInput()?.nativeElement.value;
    const q = typeof rawQuery === 'string' ? rawQuery.trim() : '';
    this.queryChange.emit(q);

    const mcpEvent = event as WebMcpSubmitEvent;
    if (mcpEvent.agentInvoked && typeof mcpEvent.respondWith === 'function') {
      const matches = this.getSearchResults()?.() ?? [];
      mcpEvent.respondWith(
        Promise.resolve({
          query: q,
          total: matches.length,
          episodes: matches.slice(0, 10).map((ep) => ({
            number: ep.number,
            title: ep.title,
            guests: ep.guests,
            countries: Array.from(new Set(ep.locations.map((loc) => loc.country))),
            url: `https://angularidades.com/episodios/${ep.slug}`
          }))
        })
      );
    }
  }

  protected scrollChips(direction: 'left' | 'right'): void {
    const rail = this.chipRail()?.nativeElement;
    if (!rail) return;
    const distance = Math.max(160, Math.round(rail.clientWidth * 0.65));
    const reducedMotion =
      this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? false;
    rail.scrollBy({
      left: direction === 'right' ? distance : -distance,
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  }

  private updateChipScrollState(): void {
    const rail = this.chipRail()?.nativeElement;
    if (!rail) {
      this.canScrollLeft.set(false);
      this.canScrollRight.set(false);
      return;
    }
    this.canScrollLeft.set(rail.scrollLeft > 4);
    this.canScrollRight.set(rail.scrollWidth - rail.scrollLeft - rail.clientWidth > 4);
  }
}

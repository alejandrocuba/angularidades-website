import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';
import { GlobeLocationCluster } from '../../data/episode.model';
import { GlobeClusterCard } from './globe-cluster-card';
import {
  buildStaticGlobeGroups,
  computeGroupAngleDeg,
  GlobeGroup,
  projectGlobeGroups
} from './globe-clustering';
import { GlobeInteractionController } from './globe-interaction';
import { drawGlobeCanvas, GlobePalette, readGlobePalette } from './globe-renderer';

@Component({
  selector: 'app-world-globe',
  imports: [GlobeClusterCard],
  template: `
    <section
      class="relative flex items-center justify-center lg:justify-end"
      aria-label="Comunidad en el mundo"
    >
      <div
        #stage
        class="globe-stage relative aspect-square w-[123.46%] max-w-none shrink-0 cursor-grab select-none touch-pan-y active:cursor-grabbing sm:mx-auto sm:w-full sm:max-w-[34rem] lg:mx-0 lg:-my-8 lg:-me-[3.5rem] lg:max-w-[37.5rem]"
        [class.is-ready]="isReady()"
        (pointerenter)="interaction.setHovering(true)"
        (pointerleave)="interaction.setHovering(false)"
        (pointerdown)="onPointerDown($event)"
        (pointermove)="interaction.onPointerMove($event)"
        (pointerup)="interaction.onPointerUp($event, stageRef().nativeElement)"
        (pointercancel)="interaction.onPointerUp($event, stageRef().nativeElement)"
      >
        <canvas
          #canvas
          class="block h-full w-full cursor-grab active:cursor-grabbing"
          aria-hidden="true"
        ></canvas>

        @if (isReady()) {
          @for (group of globeGroups(); track group.key) {
            @let isSelected = selectedCluster()?.key === group.key;
            @let isHidden = group.horizonOpacity < 0.25;
            <button
              type="button"
              popovertarget="location-popover"
              popovertargetaction="show"
              (click)="selectGroup(group)"
              [style.transform]="pinTransform(group.xPct, group.yPct)"
              [style.opacity]="group.horizonOpacity"
              [style.pointer-events]="isHidden ? 'none' : 'auto'"
              [attr.tabindex]="isHidden ? -1 : null"
              [attr.aria-label]="groupAriaLabel(group)"
              [attr.aria-pressed]="isSelected"
              class="group absolute left-0 top-0 flex h-11 w-11 items-center justify-center rounded-full cursor-pointer will-change-[transform,opacity] hover:z-50 focus-visible:outline-none"
              [class.z-20]="group.members.length > 1"
              [class.z-10]="group.members.length === 1 && group.hasInPerson"
            >
              <span
                class="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[var(--ink-on-brand)] text-xs font-extrabold text-[var(--ink-on-brand)] shadow-lg tabular-meta transition-transform duration-150 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-[var(--brand-orange)] group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[var(--surface-canvas)]"
                [class.bg-[var(--accent-gold)]]="isSelected"
                [class.scale-110]="isSelected"
                [class.bg-[var(--brand-orange)]]="!isSelected"
              >
                {{ group.members.length }}
              </span>
              <span
                aria-hidden="true"
                class="pointer-events-none absolute bottom-full left-1/2 mb-1.5 flex -translate-x-1/2 flex-col gap-0.5 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-1.5 text-left text-xs font-medium leading-snug text-[var(--ink-pure)] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                @for (line of group.tooltipLines; track line) {
                  <span>{{ line }}</span>
                }
              </span>
            </button>
          }
        }
      </div>

      <app-globe-cluster-card
        [cluster]="selectedCluster()"
        [showLocations]="selectedIsGroup()"
        [locationDisplay]="selectedLocationDisplay()"
        (closeCard)="onCardClosed()"
        (guestSelect)="guestSelect.emit($event)"
      />

      @if (clusters().length === 0) {
        <p class="sr-only">Aún no hay ubicaciones asignadas en episodes.yaml.</p>
      }
    </section>
  `
})
export class WorldGlobe {
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);

  readonly clusters = input.required<GlobeLocationCluster[]>();
  readonly guestSelect = output<string>();

  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  protected readonly stageRef = viewChild.required<ElementRef<HTMLElement>>('stage');

  protected readonly selectedCluster = signal<GlobeLocationCluster | null>(null);
  protected readonly selectedIsGroup = signal(false);
  protected readonly selectedLocationDisplay = signal<'country' | 'city' | 'city-country'>(
    'country'
  );
  protected readonly isReady = signal(false);
  private readonly stageWidth = signal(320);

  private stageSize = 320;
  private palette?: GlobePalette;
  private resizeObserver?: ResizeObserver;
  private intersectionObserver?: IntersectionObserver;

  protected readonly interaction = new GlobeInteractionController({
    onRender: () => this.render(),
    isBlocked: () => this.selectedCluster() !== null
  });

  private readonly staticGroups = computed(() =>
    buildStaticGlobeGroups(this.clusters(), computeGroupAngleDeg(this.stageWidth()))
  );

  protected readonly globeGroups = computed<GlobeGroup[]>(() =>
    projectGlobeGroups(this.staticGroups(), this.interaction.rotLat(), this.interaction.rotLng())
  );

  constructor() {
    afterNextRender(() => {
      this.palette = readGlobePalette(this.canvasRef().nativeElement);
      this.setupCanvas();
      this.observeResize();
      this.observeVisibility();
      this.interaction.init();
    });

    this.destroyRef.onDestroy(() => {
      this.interaction.dispose();
      this.resizeObserver?.disconnect();
      this.intersectionObserver?.disconnect();
    });
  }

  protected pinTransform(xPct: number, yPct: number): string {
    const size = this.stageWidth();
    const x = Math.round((xPct / 100) * size * 100) / 100;
    const y = Math.round((yPct / 100) * size * 100) / 100;
    return `translate3d(${x - 22}px, ${y - 22}px, 0)`;
  }

  protected groupAriaLabel(group: GlobeGroup): string {
    if (group.members.length === 1) {
      const single = group.members[0];
      const eventPrefix = single.event ? `${single.event} · ` : '';
      const place = single.city ? `${single.city}, ${single.country}` : single.country;
      return `${eventPrefix}${place} (${single.episodes.length})`;
    }
    return `${group.members.length} ubicaciones: ${group.label}`;
  }

  protected selectGroup(group: GlobeGroup): void {
    if (group.members.length === 1) {
      const single = group.members[0];
      this.selectedIsGroup.set(false);
      this.selectedCluster.set(single);
      this.interaction.focusOn(single.lat, single.lng);
      return;
    }

    const episodesBySlug = new Map<string, GlobeLocationCluster['episodes'][number]>();
    const guestSet = new Set<string>();
    for (const member of group.members) {
      for (const episode of member.episodes) {
        episodesBySlug.set(episode.slug, episode);
      }
      for (const guest of member.guests) {
        guestSet.add(guest);
      }
    }
    const episodes = Array.from(episodesBySlug.values()).sort((a, b) => b.number - a.number);

    const uniqueCountries = new Set(group.members.map((m) => m.country));
    this.selectedIsGroup.set(true);
    this.selectedLocationDisplay.set(uniqueCountries.size > 1 ? 'city-country' : 'city');
    this.selectedCluster.set({
      key: group.key,
      country: '',
      lat: group.lat,
      lng: group.lng,
      guests: Array.from(guestSet),
      episodes
    });
    this.interaction.focusOn(group.lat, group.lng);
  }

  protected onCardClosed(): void {
    this.selectedCluster.set(null);
    this.selectedIsGroup.set(false);
    this.selectedLocationDisplay.set('country');
    this.interaction.pauseAndScheduleResume();
  }

  protected onPointerDown(event: PointerEvent): void {
    if ((event.target as HTMLElement)?.closest('button')) return;
    this.interaction.onPointerDown(event, this.stageRef().nativeElement);
  }

  private observeResize(): void {
    const view = this.document.defaultView;
    const onResize = () => this.setupCanvas();
    view?.addEventListener('resize', onResize, { passive: true });
    this.destroyRef.onDestroy(() => {
      view?.removeEventListener('resize', onResize);
    });

    if (typeof ResizeObserver === 'undefined') return;
    this.resizeObserver = new ResizeObserver(onResize);
    this.resizeObserver.observe(this.stageRef().nativeElement);
  }

  private observeVisibility(): void {
    const stage = this.stageRef().nativeElement;
    if (typeof IntersectionObserver !== 'undefined') {
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            this.interaction.setIntersecting(entry.isIntersecting);
          }
        },
        { threshold: 0 }
      );
      this.intersectionObserver.observe(stage);
    }

    const onVisibilityChange = () => this.interaction.onVisibilityChange();
    this.document.addEventListener('visibilitychange', onVisibilityChange);
    this.destroyRef.onDestroy(() => {
      this.document.removeEventListener('visibilitychange', onVisibilityChange);
    });
  }

  private setupCanvas(): void {
    const stage = this.stageRef().nativeElement;
    // Use layout width (not getBoundingClientRect) so CSS transform animations like
    // `globe-enter` scale(0.92) never desynchronize pin pixels from the stage.
    this.stageSize = Math.max(220, Math.round(stage.clientWidth || stage.offsetWidth || 320));
    this.stageWidth.set(this.stageSize);
    this.render();
  }

  private render(): void {
    if (!this.palette) return;
    const dpr = Math.min(this.document.defaultView?.devicePixelRatio || 1, 2);
    drawGlobeCanvas(
      this.canvasRef().nativeElement,
      this.stageSize,
      dpr,
      this.interaction.rotLat(),
      this.interaction.rotLng(),
      this.palette
    );
    if (!this.isReady()) {
      this.isReady.set(true);
    }
  }
}

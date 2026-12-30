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
import { BrandIcon } from '../../ui/icons/brand-icons';
import { GlobeClusterCard } from './globe-cluster-card';
import {
  buildExpandedGeometry,
  buildStaticGlobeGroups,
  computeGroupAngleDeg,
  formatClusterLabel,
  GlobeGroup,
  projectGlobeGroups
} from './globe-clustering';
import { GlobeInteractionController } from './globe-interaction';
import { drawGlobeCanvas, GlobePalette, readGlobePalette } from './globe-renderer';

@Component({
  selector: 'app-world-globe',
  imports: [GlobeClusterCard, BrandIcon],
  template: `
    <section class="relative flex items-center justify-center" aria-label="Comunidad en el mundo">
      <div
        #stage
        class="globe-stage relative mx-auto aspect-square w-full max-w-[30rem] cursor-grab select-none touch-pan-y active:cursor-grabbing sm:max-w-[34rem] lg:max-w-[44rem]"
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

        @if (expandedGeometry(); as geo) {
          @let size = stageWidth();
          @let center = pinCoordPx(geo.centerX, geo.centerY);
          <svg
            class="pointer-events-none absolute inset-0 z-30 h-full w-full"
            [attr.viewBox]="'0 0 ' + size + ' ' + size"
            aria-hidden="true"
          >
            @for (v of geo.vertices; track v.cluster.key; let i = $index) {
              @let end = pinCoordPx(v.xPct, v.yPct);
              <line
                class="globe-tether"
                [style.--i]="i"
                [attr.x1]="center.x"
                [attr.y1]="center.y"
                [attr.x2]="end.x"
                [attr.y2]="end.y"
                stroke="var(--brand-orange)"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-opacity="0.55"
              />
            }
          </svg>
        }

        @if (isReady()) {
          @for (group of globeGroups(); track group.key) {
            @let isDimmed = expandedGroupKey() !== null && expandedGroupKey() !== group.key;
            @if (group.members.length === 1) {
              @let single = group.members[0];
              <button
                type="button"
                popovertarget="location-popover"
                popovertargetaction="show"
                (click)="selectCluster(single)"
                [style.transform]="pinTransform(group.xPct, group.yPct)"
                [style.opacity]="isDimmed ? 0.16 : group.horizonOpacity"
                [style.pointer-events]="isPinHidden(isDimmed, group) ? 'none' : 'auto'"
                [attr.tabindex]="isPinHidden(isDimmed, group) ? -1 : null"
                [attr.aria-label]="singleAriaLabel(single)"
                [attr.aria-pressed]="selectedCluster()?.key === single.key"
                class="group absolute left-0 top-0 flex h-11 w-11 items-center justify-center rounded-full cursor-pointer will-change-[transform,opacity] focus-visible:outline-none"
                [class.z-10]="single.inPerson"
                [class.hover:z-50]="!isDimmed"
              >
                <span
                  class="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[var(--ink-on-brand)] text-xs font-extrabold text-[var(--ink-on-brand)] shadow-lg tabular-meta transition-transform duration-150 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-[var(--brand-orange)] group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[var(--surface-canvas)]"
                  [class.bg-[var(--accent-gold)]]="selectedCluster()?.key === single.key"
                  [class.scale-110]="selectedCluster()?.key === single.key"
                  [class.bg-[var(--brand-orange)]]="selectedCluster()?.key !== single.key"
                >
                  1
                </span>
                <span
                  aria-hidden="true"
                  class="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1 text-xs font-medium leading-none text-[var(--ink-pure)] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  {{ group.label }}
                </span>
              </button>
            } @else {
              <button
                type="button"
                (click)="toggleGroup(group)"
                [style.transform]="pinTransform(group.xPct, group.yPct)"
                [style.opacity]="isDimmed ? 0.16 : group.horizonOpacity"
                [style.pointer-events]="isPinHidden(isDimmed, group) ? 'none' : 'auto'"
                [attr.tabindex]="isPinHidden(isDimmed, group) ? -1 : null"
                [attr.aria-expanded]="expandedGroupKey() === group.key"
                [attr.aria-label]="clusterAriaLabel(group)"
                class="group absolute left-0 top-0 flex h-11 w-11 items-center justify-center rounded-full cursor-pointer will-change-[transform,opacity] focus-visible:outline-none"
                [class.z-40]="expandedGroupKey() === group.key"
                [class.z-20]="expandedGroupKey() !== group.key"
                [class.hover:z-50]="!isDimmed"
              >
                <span
                  class="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[var(--ink-on-brand)] text-xs font-extrabold text-[var(--ink-on-brand)] shadow-lg tabular-meta transition-transform duration-150 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-[var(--brand-orange)] group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[var(--surface-canvas)]"
                  [class.bg-[var(--accent-gold)]]="expandedGroupKey() === group.key"
                  [class.bg-[var(--brand-orange)]]="expandedGroupKey() !== group.key"
                >
                  @if (expandedGroupKey() === group.key) {
                    <app-icon name="close" [size]="12" />
                  } @else {
                    {{ group.members.length }}
                  }
                </span>
                @if (expandedGroupKey() !== group.key) {
                  <span
                    aria-hidden="true"
                    class="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1 text-xs font-medium leading-none text-[var(--ink-pure)] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    {{ group.label }}
                  </span>
                }
              </button>
            }
          }
        }

        @if (expandedGeometry(); as geo) {
          @let center = pinCoordPx(geo.centerX, geo.centerY);
          @for (v of geo.vertices; track v.cluster.key) {
            @let end = pinCoordPx(v.xPct, v.yPct);
            <button
              type="button"
              popovertarget="location-popover"
              popovertargetaction="show"
              (click)="selectCluster(v.cluster)"
              [style.transform]="pinTransform(v.xPct, v.yPct)"
              [style.--from-x]="center.x - 22 + 'px'"
              [style.--from-y]="center.y - 22 + 'px'"
              [style.--to-x]="end.x - 22 + 'px'"
              [style.--to-y]="end.y - 22 + 'px'"
              [attr.aria-label]="singleAriaLabel(v.cluster)"
              class="globe-vertex group absolute left-0 top-0 z-40 flex h-11 w-11 items-center justify-center rounded-full cursor-pointer hover:z-50 focus-visible:outline-none"
            >
              <span
                class="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[var(--ink-on-brand)] bg-[var(--brand-orange)] shadow-lg transition-transform duration-150 group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-[var(--brand-orange)] group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[var(--surface-canvas)]"
              ></span>
              <span
                aria-hidden="true"
                class="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1 text-xs font-medium leading-none text-[var(--ink-pure)] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {{ clusterLabel(v.cluster) }}
              </span>
            </button>
          }
        }
      </div>

      <app-globe-cluster-card
        [cluster]="selectedCluster()"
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
  protected readonly expandedGroupKey = signal<string | null>(null);
  protected readonly isReady = signal(false);
  private readonly stageWidth = signal(320);

  private stageSize = 320;
  private palette?: GlobePalette;
  private resizeObserver?: ResizeObserver;
  private intersectionObserver?: IntersectionObserver;

  protected readonly interaction = new GlobeInteractionController({
    onRender: () => this.render(),
    isBlocked: () => this.selectedCluster() !== null || this.expandedGroupKey() !== null
  });

  private readonly staticGroups = computed(() =>
    buildStaticGlobeGroups(this.clusters(), computeGroupAngleDeg(this.stageWidth()))
  );

  protected readonly globeGroups = computed<GlobeGroup[]>(() =>
    projectGlobeGroups(this.staticGroups(), this.interaction.rotLat(), this.interaction.rotLng())
  );

  protected readonly expandedGeometry = computed(() => {
    const key = this.expandedGroupKey();
    if (!key) return null;
    const group = this.globeGroups().find((g) => g.key === key);
    if (!group || group.members.length < 2) return null;
    return buildExpandedGeometry(group, this.stageWidth());
  });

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

  protected readonly clusterLabel = formatClusterLabel;

  protected pinCoordPx(xPct: number, yPct: number): { x: number; y: number } {
    const size = this.stageWidth();
    return {
      x: Math.round((xPct / 100) * size * 100) / 100,
      y: Math.round((yPct / 100) * size * 100) / 100
    };
  }

  protected pinTransform(xPct: number, yPct: number): string {
    const { x, y } = this.pinCoordPx(xPct, yPct);
    return `translate3d(${x - 22}px, ${y - 22}px, 0)`;
  }

  protected isPinHidden(isDimmed: boolean, group: GlobeGroup): boolean {
    return isDimmed || group.horizonOpacity < 0.25;
  }

  protected singleAriaLabel(cluster: GlobeLocationCluster): string {
    const eventPrefix = cluster.event ? `${cluster.event} · ` : '';
    const place = cluster.city ? `${cluster.city}, ${cluster.country}` : cluster.country;
    return `${eventPrefix}${place} (${cluster.episodes.length})`;
  }

  protected clusterAriaLabel(group: GlobeGroup): string {
    return `${group.members.length} ubicaciones: ${group.label}`;
  }

  protected toggleGroup(group: GlobeGroup): void {
    this.interaction.pauseAndScheduleResume();
    this.expandedGroupKey.update((current) => (current === group.key ? null : group.key));
  }

  protected selectCluster(cluster: GlobeLocationCluster): void {
    this.selectedCluster.set(cluster);
    this.expandedGroupKey.set(null);
    this.interaction.focusOn(cluster.lat, cluster.lng);
  }

  protected onCardClosed(): void {
    this.selectedCluster.set(null);
    this.interaction.pauseAndScheduleResume();
  }

  protected onPointerDown(event: PointerEvent): void {
    if ((event.target as HTMLElement)?.closest('button')) return;
    this.expandedGroupKey.set(null);
    this.interaction.onPointerDown(event, this.stageRef().nativeElement);
  }

  private observeResize(): void {
    if (typeof ResizeObserver === 'undefined') return;
    this.resizeObserver = new ResizeObserver(() => this.setupCanvas());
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
    // `globe-enter` scale(0.92) never desynchronize pin pixels from the SVG viewBox.
    this.stageSize = Math.max(220, Math.round(stage.clientWidth || stage.offsetWidth || 320));
    this.stageWidth.set(this.stageSize);
    const canvas = this.canvasRef().nativeElement;
    const dpr = Math.min(this.document.defaultView?.devicePixelRatio || 1, 2);
    canvas.width = this.stageSize * dpr;
    canvas.height = this.stageSize * dpr;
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

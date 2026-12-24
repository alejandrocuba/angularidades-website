import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';
import { GlobeLocationCluster } from '../../data/episode.model';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';
import { GlobeClusterCard } from './globe-cluster-card';
import {
  buildExpandedGeometry,
  buildStaticGlobeGroups,
  GlobeGroup,
  projectGlobeGroups
} from './globe-clustering';
import { drawGlobeCanvas, GlobePalette, readGlobePalette } from './globe-renderer';

@Component({
  selector: 'app-world-globe',
  imports: [GlobeClusterCard, BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="relative flex items-center justify-center"
      [attr.aria-label]="lang.t().globe.title"
    >
      <div
        #stage
        class="relative mx-auto aspect-square w-full max-w-[30rem] cursor-grab select-none touch-none transition-opacity duration-200 active:cursor-grabbing sm:max-w-[34rem] lg:max-w-[44rem]"
        [class.opacity-0]="!isReady()"
        [class.opacity-100]="isReady()"
        (pointerenter)="isHovering = true"
        (pointerleave)="isHovering = false"
        (pointerdown)="onPointerDown($event)"
        (pointermove)="onPointerMove($event)"
        (pointerup)="onPointerUp($event)"
        (pointercancel)="onPointerUp($event)"
      >
        <canvas
          #canvas
          class="block h-full w-full cursor-grab active:cursor-grabbing"
          aria-hidden="true"
        ></canvas>

        @if (expandedGeometry(); as geo) {
          <svg
            class="pointer-events-none absolute inset-0 z-30 h-full w-full"
            viewBox="0 0 100 100"
            aria-hidden="true"
          >
            @for (v of geo.vertices; track v.cluster.key; let i = $index) {
              <line
                class="globe-tether"
                [style.--i]="i"
                [attr.x1]="geo.centerX"
                [attr.y1]="geo.centerY"
                [attr.x2]="v.xPct"
                [attr.y2]="v.yPct"
                stroke="var(--brand-orange)"
                stroke-width="0.24"
                stroke-opacity="0.5"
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
                [style.left.%]="group.xPct"
                [style.top.%]="group.yPct"
                [style.opacity]="isDimmed ? 0.16 : group.horizonOpacity"
                [style.pointer-events]="isDimmed || group.horizonOpacity < 0.25 ? 'none' : 'auto'"
                [attr.aria-label]="
                  (single.event ? single.event + ' · ' : '') +
                  (single.city ? single.city + ', ' : '') +
                  single.country +
                  ' (' +
                  single.episodes.length +
                  ')'
                "
                [attr.aria-pressed]="selectedCluster()?.key === single.key"
                class="group absolute -translate-x-1/2 flex min-h-11 min-w-11 items-center justify-center rounded-full cursor-pointer transition-[opacity,transform] duration-200 hover:scale-110"
                [class.-translate-y-3/4]="single.inPerson"
                [class.-translate-y-1/2]="!single.inPerson"
                [class.z-10]="single.inPerson"
                [class.hover:z-50]="!isDimmed"
              >
                @if (single.inPerson) {
                  <app-icon
                    name="map-pin"
                    [size]="30"
                    class="drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)] transition-transform"
                    [class.text-[var(--accent-gold)]]="selectedCluster()?.key === single.key"
                    [class.scale-110]="selectedCluster()?.key === single.key"
                    [class.text-[var(--brand-orange)]]="selectedCluster()?.key !== single.key"
                  />
                } @else {
                  <span
                    class="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[var(--ink-on-brand)] shadow-lg"
                    [class.bg-[var(--accent-gold)]]="selectedCluster()?.key === single.key"
                    [class.scale-110]="selectedCluster()?.key === single.key"
                    [class.bg-[var(--brand-orange)]]="selectedCluster()?.key !== single.key"
                  ></span>
                }
                <span
                  class="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1 text-xs font-medium leading-none text-[var(--ink-pure)] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  {{ group.label }}
                </span>
              </button>
            } @else {
              <button
                type="button"
                (click)="toggleGroup(group)"
                [style.left.%]="group.xPct"
                [style.top.%]="group.yPct"
                [style.opacity]="isDimmed ? 0.16 : group.horizonOpacity"
                [style.pointer-events]="isDimmed || group.horizonOpacity < 0.25 ? 'none' : 'auto'"
                [attr.aria-expanded]="expandedGroupKey() === group.key"
                [attr.aria-label]="group.members.length + ' locations: ' + group.label"
                class="group absolute -translate-x-1/2 -translate-y-1/2 flex min-h-11 min-w-11 items-center justify-center rounded-full cursor-pointer transition-[opacity,transform] duration-200 hover:scale-110"
                [class.z-40]="expandedGroupKey() === group.key"
                [class.z-20]="expandedGroupKey() !== group.key"
                [class.hover:z-50]="!isDimmed"
              >
                <span
                  class="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[var(--ink-on-brand)] text-xs font-extrabold text-[var(--ink-on-brand)] shadow-lg tabular-meta"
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
          @for (v of geo.vertices; track v.cluster.key; let i = $index) {
            <button
              type="button"
              popovertarget="location-popover"
              popovertargetaction="show"
              (click)="selectCluster(v.cluster)"
              [style.left.%]="v.xPct"
              [style.top.%]="v.yPct"
              [style.--i]="i"
              [attr.aria-label]="
                (v.cluster.event ? v.cluster.event + ' · ' : '') +
                (v.cluster.city ? v.cluster.city + ', ' : '') +
                v.cluster.country
              "
              class="globe-vertex group absolute z-40 -translate-x-1/2 -translate-y-1/2 flex min-h-11 min-w-11 items-center justify-center rounded-full cursor-pointer transition-transform duration-150 hover:z-50 hover:scale-110"
            >
              @if (v.cluster.inPerson) {
                <app-icon
                  name="map-pin"
                  [size]="30"
                  class="text-[var(--accent-gold)] drop-shadow-[0_4px_10px_rgba(0,0,0,0.75)]"
                />
              } @else {
                <span
                  class="flex h-6 w-6 items-center justify-center rounded-full border-2 border-[var(--ink-on-brand)] bg-[var(--brand-orange)] shadow-lg"
                ></span>
              }
              <span
                class="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-1 text-xs font-medium leading-none text-[var(--ink-pure)] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {{ v.cluster.event || v.cluster.city || v.cluster.country }}
              </span>
            </button>
          }
        }
      </div>

      <app-globe-cluster-card
        [cluster]="selectedCluster()"
        [nearbyClusters]="nearbyClusters()"
        (selectCluster)="selectCluster($event)"
        (closeCard)="selectedCluster.set(null)"
        (filterByLocation)="filterByLocation.emit($event)"
      />

      @if (clusters().length === 0) {
        <p class="sr-only">{{ lang.t().globe.emptyLocations }}</p>
      }
    </section>
  `
})
export class WorldGlobe {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly lang = inject(LanguageStore);

  readonly clusters = input.required<GlobeLocationCluster[]>();
  readonly filterByLocation = output<string>();

  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly stageRef = viewChild.required<ElementRef<HTMLElement>>('stage');

  protected readonly selectedCluster = signal<GlobeLocationCluster | null>(null);
  protected readonly expandedGroupKey = signal<string | null>(null);
  protected readonly isReady = signal(false);
  private readonly rotLat = signal<number>(14);
  private readonly rotLng = signal<number>(-62);

  private isDragging = false;
  private isPaused = false;
  protected isHovering = false;
  private resumeTimer?: ReturnType<typeof setTimeout>;
  private spinSpeed = 0.07;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragStartLat = 14;
  private dragStartLng = -62;
  private rafId = 0;
  private stageSize = 320;
  private reducedMotion = false;
  private isIntersecting = true;
  private palette?: GlobePalette;
  private resizeObserver?: ResizeObserver;
  private intersectionObserver?: IntersectionObserver;

  private readonly staticGroups = computed(() => buildStaticGlobeGroups(this.clusters()));

  protected readonly globeGroups = computed<GlobeGroup[]>(() =>
    projectGlobeGroups(this.staticGroups(), this.rotLat(), this.rotLng())
  );

  protected readonly expandedGeometry = computed(() => {
    const key = this.expandedGroupKey();
    if (!key) return null;
    const group = this.globeGroups().find((g) => g.key === key);
    if (!group || group.members.length < 2) return null;
    return buildExpandedGeometry(group);
  });

  protected readonly nearbyClusters = computed<GlobeLocationCluster[]>(() => {
    const active = this.selectedCluster();
    if (!active) return [];
    const near = this.clusters().filter((c) => {
      if (c.inPerson !== active.inPerson && c.country !== active.country) return false;
      const dLat = c.lat - active.lat;
      const dLng = c.lng - active.lng;
      return Math.hypot(dLat, dLng) <= 5.5;
    });
    return near.length > 1 ? near : [];
  });

  constructor() {
    afterNextRender(() => {
      this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      this.palette = readGlobePalette(this.canvasRef().nativeElement);
      this.setupCanvas();
      this.observeResize();
      this.observeVisibility();
      this.startLoop();
    });

    this.destroyRef.onDestroy(() => {
      clearTimeout(this.resumeTimer);
      this.stopLoop();
      this.resizeObserver?.disconnect();
      this.intersectionObserver?.disconnect();
    });
  }

  protected toggleGroup(group: GlobeGroup): void {
    this.pauseAndScheduleResume();
    this.expandedGroupKey.update((current) => (current === group.key ? null : group.key));
  }

  protected selectCluster(cluster: GlobeLocationCluster): void {
    this.pauseAndScheduleResume();
    this.selectedCluster.set(cluster);
    this.expandedGroupKey.set(null);
    this.rotLng.set(cluster.lng);
    this.rotLat.set(Math.max(-45, Math.min(45, cluster.lat)));
    this.render();
  }

  protected onPointerDown(event: PointerEvent): void {
    if ((event.target as HTMLElement)?.closest('button')) return;
    this.pauseAndScheduleResume();
    this.expandedGroupKey.set(null);
    this.isDragging = true;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
    this.dragStartLat = this.rotLat();
    this.dragStartLng = this.rotLng();
    this.stageRef().nativeElement.setPointerCapture(event.pointerId);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.isDragging) return;
    this.pauseAndScheduleResume();
    const dx = event.clientX - this.dragStartX;
    const dy = event.clientY - this.dragStartY;
    this.rotLng.set(this.dragStartLng - dx * 0.45);
    this.rotLat.set(Math.max(-60, Math.min(60, this.dragStartLat + dy * 0.45)));
    this.render();
  }

  protected onPointerUp(event: PointerEvent): void {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.pauseAndScheduleResume();
    if (this.stageRef().nativeElement.hasPointerCapture(event.pointerId)) {
      this.stageRef().nativeElement.releasePointerCapture(event.pointerId);
    }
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
            this.isIntersecting = entry.isIntersecting;
            if (this.isIntersecting && !document.hidden) {
              this.startLoop();
            } else {
              this.stopLoop();
            }
          }
        },
        { threshold: 0 }
      );
      this.intersectionObserver.observe(stage);
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        this.stopLoop();
      } else if (this.isIntersecting) {
        this.startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    this.destroyRef.onDestroy(() => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    });
  }

  private setupCanvas(): void {
    const rect = this.stageRef().nativeElement.getBoundingClientRect();
    this.stageSize = Math.max(220, Math.round(rect.width || 320));
    const canvas = this.canvasRef().nativeElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = this.stageSize * dpr;
    canvas.height = this.stageSize * dpr;
    this.render();
  }

  private pauseAndScheduleResume(): void {
    this.isPaused = true;
    this.spinSpeed = 0;
    this.stopLoop();
    clearTimeout(this.resumeTimer);
    this.resumeTimer = setTimeout(() => {
      if (this.isDragging || this.selectedCluster() || this.expandedGroupKey()) {
        return;
      }
      this.isPaused = false;
      this.startLoop();
    }, 3000);
  }

  private startLoop(): void {
    if (
      this.reducedMotion ||
      this.isPaused ||
      this.rafId ||
      !this.isIntersecting ||
      document.hidden
    ) {
      return;
    }
    const tick = () => {
      if (this.isPaused || !this.isIntersecting || document.hidden) {
        this.rafId = 0;
        return;
      }
      const targetSpeed =
        this.isDragging || this.selectedCluster() || this.expandedGroupKey() || this.isHovering
          ? 0
          : 0.07;
      this.spinSpeed += (targetSpeed - this.spinSpeed) * 0.06;
      if (Math.abs(targetSpeed - this.spinSpeed) < 0.001) {
        this.spinSpeed = targetSpeed;
      }
      if (this.spinSpeed > 0.001) {
        this.rotLng.update((v) => (v + this.spinSpeed) % 360);
        this.render();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stopLoop(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  private render(): void {
    if (!this.palette) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    drawGlobeCanvas(
      this.canvasRef().nativeElement,
      this.stageSize,
      dpr,
      this.rotLat(),
      this.rotLng(),
      this.palette
    );
    if (!this.isReady()) {
      this.isReady.set(true);
    }
  }
}

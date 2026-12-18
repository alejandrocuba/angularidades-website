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
  PLATFORM_ID,
  signal,
  viewChild
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { GlobeLocationCluster } from '../../data/episode.model';
import { LanguageStore } from '../../i18n/language';
import { BrandIcon } from '../../ui/icons/brand-icons';
import { drawGlobeCanvas } from './globe-renderer';
import { projectSphericalPoint } from './world-land-dots';

interface ProjectedPin {
  cluster: GlobeLocationCluster;
  xPct: number;
  yPct: number;
  visible: boolean;
}

@Component({
  selector: 'app-world-globe',
  imports: [RouterLink, BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="obsidian-panel relative flex flex-col gap-3 p-4 sm:p-5"
      [attr.aria-label]="lang.t().globe.title"
    >
      <div class="flex items-start justify-between gap-3">
        <div>
          <h2 class="m-0 flex items-center gap-2 text-base font-bold text-[var(--ink-primary)]">
            <app-icon name="globe" [size]="18" />
            <span>{{ lang.t().globe.title }}</span>
          </h2>
          <p class="mt-0.5 text-xs text-[var(--ink-muted)]">{{ lang.t().globe.subtitle }}</p>
        </div>
        <span
          class="rounded-full border border-[var(--border-subtle)] px-2.5 py-1 text-[0.7rem] font-medium text-[var(--ink-secondary)]"
        >
          {{ lang.t().globe.dragHint }}
        </span>
      </div>

      <div
        #stage
        class="relative mx-auto aspect-square w-full max-w-[22rem] select-none touch-none"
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

        @for (pin of projectedPins(); track pin.cluster.key) {
          @if (pin.visible) {
            <button
              type="button"
              (click)="selectCluster(pin.cluster)"
              [style.left.%]="pin.xPct"
              [style.top.%]="pin.yPct"
              [attr.aria-label]="pin.cluster.country + ' (' + pin.cluster.episodes.length + ')'"
              [attr.aria-pressed]="selectedCluster()?.key === pin.cluster.key"
              class="absolute -translate-x-1/2 -translate-y-1/2 flex min-h-11 min-w-11 items-center justify-center rounded-full cursor-pointer transition-transform hover:scale-110"
            >
              <span
                class="flex h-4 w-4 items-center justify-center rounded-full border-2 border-[var(--ink-on-brand)] shadow-md"
                [class.bg-[var(--accent-gold)]]="selectedCluster()?.key === pin.cluster.key"
                [class.scale-125]="selectedCluster()?.key === pin.cluster.key"
                [class.bg-[var(--brand-orange)]]="selectedCluster()?.key !== pin.cluster.key"
              >
                <span class="h-1.5 w-1.5 rounded-full bg-[var(--ink-on-brand)]"></span>
              </span>
            </button>
          }
        }
      </div>

      @if (clusters().length === 0) {
        <p class="m-0 text-center text-xs text-[var(--ink-muted)]">
          {{ lang.t().globe.emptyLocations }}
        </p>
      }

      @if (selectedCluster(); as active) {
        <aside
          class="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-3.5"
          role="region"
          [attr.aria-label]="active.country"
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <h3 class="m-0 text-sm font-bold text-[var(--accent-gold)]">
                {{ active.country }}
                @if (active.city) {
                  <span class="font-normal text-[var(--ink-secondary)]"> · {{ active.city }}</span>
                }
              </h3>
              <p class="mt-0.5 text-xs text-[var(--ink-muted)] tabular-meta">
                {{ active.episodes.length }} {{ lang.t().globe.episodesCount }}
              </p>
            </div>
            <button
              type="button"
              (click)="selectedCluster.set(null)"
              [attr.aria-label]="lang.t().globe.closeCard"
              class="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              <app-icon name="close" [size]="16" />
            </button>
          </div>

          @if (active.guests.length > 0) {
            <p
              class="mt-2 mb-1 text-[0.7rem] font-semibold uppercase tracking-wider text-[var(--ink-muted)]"
            >
              {{ lang.t().globe.guestsTitle }}
            </p>
            <p class="m-0 text-xs leading-relaxed text-[var(--ink-primary)]">
              {{ active.guests.slice(0, 8).join(', ') }}
            </p>
          }

          <div class="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              (click)="filterByLocation.emit(active.country)"
              class="inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--brand-orange)] px-3.5 py-2 text-xs font-bold text-[var(--ink-on-brand)] hover:bg-[var(--brand-orange-hover)] cursor-pointer"
            >
              {{ lang.t().globe.filterByLocation }}
            </button>
            @if (active.episodes[0]; as latestEp) {
              <a
                [routerLink]="lang.routeFor('episode', latestEp.slug)"
                class="inline-flex min-h-11 items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-semibold text-[var(--ink-primary)] no-underline hover:border-[var(--border-strong)]"
              >
                <span>#{{ latestEp.slug }}</span>
                <app-icon name="arrow-up-right" [size]="14" />
              </a>
            }
          </div>
        </aside>
      }
    </section>
  `
})
export class WorldGlobe {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly lang = inject(LanguageStore);

  readonly clusters = input.required<GlobeLocationCluster[]>();
  readonly filterByLocation = output<string>();

  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly stageRef = viewChild.required<ElementRef<HTMLElement>>('stage');

  protected readonly selectedCluster = signal<GlobeLocationCluster | null>(null);
  private readonly rotLat = signal<number>(14);
  private readonly rotLng = signal<number>(-62);

  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragStartLat = 14;
  private dragStartLng = -62;
  private rafId = 0;
  private stageSize = 320;
  private reducedMotion = false;
  private resizeObserver?: ResizeObserver;

  protected readonly projectedPins = computed<ProjectedPin[]>(() => {
    const rLat = this.rotLat();
    const rLng = this.rotLng();
    return this.clusters().map((cluster) => {
      const p = projectSphericalPoint(cluster.lat, cluster.lng, rLat, rLng, 43, 50, 50);
      return { cluster, xPct: p.x, yPct: p.y, visible: p.visible };
    });
  });

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
      this.setupCanvas();
      this.observeResize();
      this.startLoop();
    });

    this.destroyRef.onDestroy(() => {
      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.resizeObserver?.disconnect();
    });
  }

  protected selectCluster(cluster: GlobeLocationCluster): void {
    this.selectedCluster.set(cluster);
    this.rotLng.set(cluster.lng);
    this.rotLat.set(Math.max(-45, Math.min(45, cluster.lat)));
    this.render();
  }

  protected onPointerDown(event: PointerEvent): void {
    if ((event.target as HTMLElement)?.closest('button')) return;
    this.isDragging = true;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
    this.dragStartLat = this.rotLat();
    this.dragStartLng = this.rotLng();
    this.stageRef().nativeElement.setPointerCapture(event.pointerId);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (!this.isDragging) return;
    const dx = event.clientX - this.dragStartX;
    const dy = event.clientY - this.dragStartY;
    this.rotLng.set(this.dragStartLng - dx * 0.45);
    this.rotLat.set(Math.max(-60, Math.min(60, this.dragStartLat + dy * 0.45)));
    this.render();
  }

  protected onPointerUp(event: PointerEvent): void {
    if (!this.isDragging) return;
    this.isDragging = false;
    if (this.stageRef().nativeElement.hasPointerCapture(event.pointerId)) {
      this.stageRef().nativeElement.releasePointerCapture(event.pointerId);
    }
  }

  private observeResize(): void {
    const stage = this.stageRef().nativeElement;
    if (typeof ResizeObserver === 'undefined') return;
    this.resizeObserver = new ResizeObserver(() => this.setupCanvas());
    this.resizeObserver.observe(stage);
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

  private startLoop(): void {
    if (this.reducedMotion) return;
    const tick = () => {
      if (!this.isDragging && !this.selectedCluster()) {
        this.rotLng.update((v) => (v + 0.14) % 360);
        this.render();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private render(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    drawGlobeCanvas(
      this.canvasRef().nativeElement,
      this.stageSize,
      dpr,
      this.rotLat(),
      this.rotLng()
    );
  }
}

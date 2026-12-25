import { createCleanupRegistry } from './starfield.model';
import { StarfieldPowerManager } from './starfield-power';
import type { StarfieldRuntime } from './starfield-runtime';

export class StarfieldController {
  private readonly cleanup = createCleanupRegistry();
  private readonly power: StarfieldPowerManager;
  private runtime?: StarfieldRuntime;
  private canvasEl?: HTMLCanvasElement;
  private snapshotEl: HTMLImageElement;
  private isInitializing = false;
  private disposed = false;
  private cancelScheduledInit?: () => void;

  constructor(private readonly hostEl: HTMLElement) {
    this.snapshotEl = document.createElement('img');
    this.snapshotEl.src = '/starfield-static.svg';
    this.snapshotEl.alt = '';
    this.snapshotEl.className = 'starfield-canvas-snapshot';
    this.snapshotEl.setAttribute('aria-hidden', 'true');
    this.snapshotEl.decoding = 'async';
    this.hostEl.prepend(this.snapshotEl);

    this.power = new StarfieldPowerManager(this.cleanup, {
      onNoticeTriggered: () => undefined,
      onNoticeCleared: () => {
        if (this.disposed || this.isReducedMotionActive()) return;
        if (!this.runtime?.isInitialized && !this.power.lowPowerActive) {
          this.scheduleInit();
        }
      }
    });

    void this.boot();
  }

  private async boot(): Promise<void> {
    if (this.disposed || typeof window === 'undefined') return;
    const hasConstraint = await this.power.setupPowerMonitoring();
    if (this.disposed) return;

    if (this.isReducedMotionActive() || hasConstraint) return;
    this.scheduleInit();
  }

  private isReducedMotionActive(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  private scheduleInit(): void {
    if (this.disposed || typeof window === 'undefined') return;
    this.cancelScheduledInit?.();

    if ('requestIdleCallback' in window) {
      const win = window as Window & {
        requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      const id = win.requestIdleCallback(
        () => {
          this.cancelScheduledInit = undefined;
          void this.initThree();
        },
        { timeout: 600 }
      );
      this.cancelScheduledInit = () => win.cancelIdleCallback?.(id);
    } else {
      const id = setTimeout(() => {
        this.cancelScheduledInit = undefined;
        void this.initThree();
      }, 30);
      this.cancelScheduledInit = () => clearTimeout(id);
    }
  }

  private async initThree(): Promise<void> {
    if (this.disposed || this.runtime?.isInitialized || this.isInitializing) return;
    if (typeof window === 'undefined' || typeof WebGLRenderingContext === 'undefined') return;

    this.isInitializing = true;
    try {
      const { StarfieldRuntime } = await import('./starfield-runtime');
      if (this.disposed) return;

      if (!this.canvasEl) {
        this.canvasEl = document.createElement('canvas');
        this.canvasEl.className = 'starfield-canvas';
        this.canvasEl.setAttribute('aria-hidden', 'true');
        this.hostEl.prepend(this.canvasEl);
      }

      if (!this.runtime) this.runtime = new StarfieldRuntime();
      const started = await this.runtime.start(
        this.canvasEl,
        this.hostEl,
        this.power,
        this.cleanup
      );
      if (this.disposed) {
        this.runtime.dispose();
        return;
      }
      if (started) {
        this.hostEl.classList.add('has-canvas');
      }
    } finally {
      this.isInitializing = false;
    }
  }

  dispose(): void {
    this.disposed = true;
    this.cancelScheduledInit?.();
    this.cancelScheduledInit = undefined;
    this.cleanup.dispose();
    this.canvasEl?.remove();
    this.snapshotEl.remove();
    this.hostEl.classList.remove('has-canvas');
  }
}

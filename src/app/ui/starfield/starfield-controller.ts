import { createCleanupRegistry, StarfieldNotice } from './starfield.model';
import { StarfieldPowerManager } from './starfield-power';
import type { StarfieldRuntime } from './starfield-runtime';

export class StarfieldController {
  private readonly cleanup = createCleanupRegistry();
  private readonly power: StarfieldPowerManager;
  private runtime?: StarfieldRuntime;
  private canvasEl?: HTMLCanvasElement;
  private snapshotEl: HTMLImageElement;
  private isForceIgnited = false;
  private isInitializing = false;
  private disposed = false;
  private cancelScheduledInit?: () => void;

  constructor(
    private readonly hostEl: HTMLElement,
    private readonly onNoticeChange: (notice: StarfieldNotice | null) => void
  ) {
    this.snapshotEl = document.createElement('img');
    this.snapshotEl.src = '/starfield-static.svg';
    this.snapshotEl.alt = '';
    this.snapshotEl.className = 'starfield-canvas-snapshot';
    this.snapshotEl.setAttribute('aria-hidden', 'true');
    this.snapshotEl.decoding = 'async';
    this.hostEl.prepend(this.snapshotEl);

    this.power = new StarfieldPowerManager(this.cleanup, {
      onNoticeTriggered: (notice) => {
        if (!this.disposed && !this.isForceIgnited) {
          this.onNoticeChange(notice);
        }
      },
      onNoticeCleared: () => {
        if (this.disposed) return;
        if (this.isReducedMotionActive() && !this.isForceIgnited) {
          this.onNoticeChange({ reason: 'reduced-motion' });
          return;
        }
        this.onNoticeChange(null);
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

    if (this.isReducedMotionActive() && !this.isForceIgnited) {
      this.onNoticeChange({ reason: 'reduced-motion' });
      return;
    }

    if (hasConstraint && !this.isForceIgnited) return;
    this.scheduleInit();
  }

  private isReducedMotionActive(): boolean {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  forceEnable(): void {
    if (this.disposed) return;
    this.isForceIgnited = true;
    this.power.deactivateLowPowerMode();
    this.onNoticeChange(null);
    void this.initThree();
  }

  dismissNotice(): void {
    this.onNoticeChange(null);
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
        this.onNoticeChange(null);
      }
    } finally {
      this.isInitializing = false;
    }
  }

  dispose(): void {
    this.disposed = true;
    this.cancelScheduledInit?.();
    this.cancelScheduledInit = undefined;
    this.onNoticeChange(null);
    this.cleanup.dispose();
    this.canvasEl?.remove();
    this.snapshotEl.remove();
    this.hostEl.classList.remove('has-canvas');
  }
}

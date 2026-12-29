import { createCleanupRegistry } from './starfield.model';
import { StarfieldPowerManager } from './starfield-power';
import type { StarfieldRuntime } from './starfield-runtime';

export class StarfieldController {
  private readonly cleanup = createCleanupRegistry();
  private readonly power: StarfieldPowerManager;
  private runtime?: StarfieldRuntime;
  private canvasEl?: HTMLCanvasElement;
  private isInitializing = false;
  private disposed = false;
  private cancelScheduledInit?: () => void;

  constructor(private readonly hostEl: HTMLElement) {
    this.power = new StarfieldPowerManager(this.cleanup, {
      onNoticeTriggered: () => {
        this.cancelScheduledInit?.();
        this.cancelScheduledInit = undefined;
        this.runtime?.stopLoop();
      },
      onNoticeCleared: () => {
        if (this.disposed || this.isReducedMotionActive() || this.power.lowPowerActive) return;
        if (this.runtime?.isInitialized) {
          this.runtime.startLoop();
        } else {
          this.scheduleInit();
        }
      }
    });

    this.setupReducedMotionListener();
    void this.boot();
  }

  private setupReducedMotionListener(): void {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (typeof mql.addEventListener !== 'function') return;

    const onChange = (event: MediaQueryListEvent) => {
      if (this.disposed) return;
      if (event.matches) {
        this.cancelScheduledInit?.();
        this.cancelScheduledInit = undefined;
        this.runtime?.stopLoop();
      } else if (!this.power.lowPowerActive) {
        if (this.runtime?.isInitialized) {
          this.runtime.startLoop();
        } else {
          this.scheduleInit();
        }
      }
    };

    mql.addEventListener('change', onChange);
    this.cleanup.onDestroy(() => mql.removeEventListener('change', onChange));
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
      if (this.disposed || !started) {
        this.runtime.dispose();
        return;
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
  }
}

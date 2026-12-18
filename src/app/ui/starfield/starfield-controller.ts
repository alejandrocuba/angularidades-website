import { createCleanupRegistry, StarfieldNotice } from './starfield.model';
import { StarfieldPowerManager } from './starfield-power';
import type { StarfieldRuntime } from './starfield-runtime';

export class StarfieldController {
  private readonly cleanup = createCleanupRegistry();
  private readonly power: StarfieldPowerManager;
  private runtime?: StarfieldRuntime;
  private canvasEl?: HTMLCanvasElement;
  private snapshotEl: HTMLImageElement;
  private advisoryEl?: HTMLElement;
  private isForceIgnited = false;
  private isInitializing = false;

  constructor(private readonly hostEl: HTMLElement) {
    this.snapshotEl = document.createElement('img');
    this.snapshotEl.src = '/starfield-static.svg';
    this.snapshotEl.alt = '';
    this.snapshotEl.className = 'starfield-canvas-snapshot';
    this.snapshotEl.setAttribute('aria-hidden', 'true');
    this.snapshotEl.decoding = 'async';
    this.hostEl.prepend(this.snapshotEl);

    this.power = new StarfieldPowerManager(this.cleanup, {
      onNoticeTriggered: (notice) => {
        if (!this.isForceIgnited) this.renderNotice(notice);
      },
      onNoticeCleared: () => {
        this.clearNotice();
        if (!this.runtime?.isInitialized && !this.power.lowPowerActive) {
          this.scheduleInit();
        }
      }
    });

    void this.boot();
  }

  private async boot(): Promise<void> {
    if (typeof window === 'undefined') return;
    const hasConstraint = await this.power.setupPowerMonitoring();
    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    if (motionQuery?.matches && !this.isForceIgnited) {
      this.renderNotice({
        reason: 'reduced-motion',
        message: 'Static Starfield',
        instruction: 'Reduced motion active',
        actionText: 'Ignite'
      });
      return;
    }

    if (hasConstraint && !this.isForceIgnited) return;
    this.scheduleInit();
  }

  forceEnable(): void {
    this.isForceIgnited = true;
    this.power.deactivateLowPowerMode();
    this.clearNotice();
    void this.initThree();
  }

  private scheduleInit(): void {
    if (typeof window === 'undefined') return;
    if ('requestIdleCallback' in window) {
      (
        window as Window & {
          requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number;
        }
      ).requestIdleCallback(() => void this.initThree(), { timeout: 600 });
    } else {
      setTimeout(() => void this.initThree(), 30);
    }
  }

  private async initThree(): Promise<void> {
    if (this.runtime?.isInitialized || this.isInitializing) return;
    if (typeof window === 'undefined' || typeof WebGLRenderingContext === 'undefined') return;

    this.isInitializing = true;
    try {
      if (!this.canvasEl) {
        this.canvasEl = document.createElement('canvas');
        this.canvasEl.className = 'starfield-canvas';
        this.canvasEl.setAttribute('aria-hidden', 'true');
        this.hostEl.prepend(this.canvasEl);
      }

      const { StarfieldRuntime } = await import('./starfield-runtime');
      if (!this.runtime) this.runtime = new StarfieldRuntime();
      const started = await this.runtime.start(
        this.canvasEl,
        this.hostEl,
        this.power,
        this.cleanup
      );
      if (started) {
        this.hostEl.classList.add('has-canvas');
        this.clearNotice();
      }
    } finally {
      this.isInitializing = false;
    }
  }

  private renderNotice(notice: StarfieldNotice): void {
    this.clearNotice();
    const aside = document.createElement('aside');
    aside.className = 'starfield-advisory';
    aside.setAttribute('role', 'status');
    aside.setAttribute('aria-live', 'polite');

    const pill = document.createElement('div');
    pill.className = 'advisory-pill';

    const text = document.createElement('span');
    text.textContent = `${notice.message} · ${notice.instruction}`;

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.className = 'advisory-action-btn';
    actionBtn.textContent = notice.actionText;
    actionBtn.addEventListener('click', () => this.forceEnable());

    const dismissBtn = document.createElement('button');
    dismissBtn.type = 'button';
    dismissBtn.className = 'advisory-dismiss-btn';
    dismissBtn.setAttribute('aria-label', 'Dismiss notice');
    dismissBtn.textContent = '×';
    dismissBtn.addEventListener('click', () => this.clearNotice());

    pill.append(text, actionBtn, dismissBtn);
    aside.append(pill);
    this.hostEl.append(aside);
    this.advisoryEl = aside;
  }

  private clearNotice(): void {
    this.advisoryEl?.remove();
    this.advisoryEl = undefined;
  }

  dispose(): void {
    this.clearNotice();
    this.cleanup.dispose();
    this.canvasEl?.remove();
    this.snapshotEl.remove();
    this.hostEl.classList.remove('has-canvas');
  }
}

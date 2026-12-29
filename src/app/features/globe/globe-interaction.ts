import { signal } from '@angular/core';

export interface GlobeInteractionCallbacks {
  onRender: () => void;
  isBlocked: () => boolean;
}

export class GlobeInteractionController {
  readonly rotLat = signal<number>(14);
  readonly rotLng = signal<number>(-62);

  private isDragging = false;
  private isHovering = false;
  private isPaused = false;
  private isIntersecting = true;
  private reducedMotion = false;
  private spinSpeed = 0.07;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragStartLat = 14;
  private dragStartLng = -62;
  private rafId = 0;
  private lastFrameTime = 0;
  private resumeTimer?: ReturnType<typeof setTimeout>;
  private motionQuery?: MediaQueryList;
  private motionListener?: (event: MediaQueryListEvent) => void;

  constructor(private readonly callbacks: GlobeInteractionCallbacks) {}

  init(): void {
    const mql =
      typeof window !== 'undefined'
        ? window.matchMedia?.('(prefers-reduced-motion: reduce)')
        : undefined;
    this.reducedMotion = mql?.matches ?? false;
    if (mql && typeof mql.addEventListener === 'function') {
      this.motionQuery = mql;
      this.motionListener = (event: MediaQueryListEvent) => {
        this.reducedMotion = event.matches;
        if (event.matches) {
          this.stopLoop();
        } else {
          this.startLoop();
        }
      };
      mql.addEventListener('change', this.motionListener);
    }
    this.startLoop();
  }

  setHovering(hovering: boolean): void {
    this.isHovering = hovering;
    if (hovering) {
      this.spinSpeed = 0;
      this.stopLoop();
    } else if (!this.isPaused && !this.callbacks.isBlocked()) {
      this.startLoop();
    }
  }

  setIntersecting(intersecting: boolean): void {
    this.isIntersecting = intersecting;
    if (intersecting && !document.hidden) {
      this.startLoop();
    } else {
      this.stopLoop();
    }
  }

  onVisibilityChange(): void {
    if (document.hidden) {
      this.stopLoop();
    } else if (this.isIntersecting) {
      this.startLoop();
    }
  }

  focusOn(lat: number, lng: number): void {
    this.pauseAndScheduleResume();
    this.rotLng.set(lng);
    this.rotLat.set(Math.max(-45, Math.min(45, lat)));
    this.callbacks.onRender();
  }

  onPointerDown(event: PointerEvent, stage: HTMLElement): void {
    this.pauseAndScheduleResume();
    this.isDragging = true;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
    this.dragStartLat = this.rotLat();
    this.dragStartLng = this.rotLng();
    stage.setPointerCapture(event.pointerId);
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.isDragging) return;
    this.pauseAndScheduleResume();
    const dx = event.clientX - this.dragStartX;
    const dy = event.clientY - this.dragStartY;
    this.rotLng.set(this.dragStartLng - dx * 0.45);
    this.rotLat.set(Math.max(-60, Math.min(60, this.dragStartLat + dy * 0.45)));
    this.callbacks.onRender();
  }

  onPointerUp(event: PointerEvent, stage: HTMLElement): void {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.pauseAndScheduleResume();
    if (stage.hasPointerCapture(event.pointerId)) {
      stage.releasePointerCapture(event.pointerId);
    }
  }

  pauseAndScheduleResume(): void {
    this.isPaused = true;
    this.spinSpeed = 0;
    this.stopLoop();
    clearTimeout(this.resumeTimer);
    this.resumeTimer = setTimeout(() => {
      if (this.isDragging || this.callbacks.isBlocked()) {
        return;
      }
      this.isPaused = false;
      if (!this.isHovering) {
        this.startLoop();
      }
    }, 3000);
  }

  startLoop(): void {
    if (
      this.reducedMotion ||
      this.isPaused ||
      this.isHovering ||
      this.rafId ||
      !this.isIntersecting ||
      document.hidden ||
      this.callbacks.isBlocked()
    ) {
      return;
    }
    this.lastFrameTime = performance.now();
    const tick = (now: number) => {
      if (
        this.isPaused ||
        this.isHovering ||
        this.isDragging ||
        !this.isIntersecting ||
        document.hidden ||
        this.callbacks.isBlocked()
      ) {
        this.rafId = 0;
        return;
      }
      const elapsed = now - this.lastFrameTime;
      if (elapsed >= 32) {
        const framesElapsed = Math.min(elapsed / 16.67, 4);
        this.lastFrameTime = now;
        this.spinSpeed += (0.07 - this.spinSpeed) * 0.06;
        if (this.spinSpeed > 0.001) {
          this.rotLng.update((v) => (v + this.spinSpeed * framesElapsed) % 360);
          this.callbacks.onRender();
        }
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop(): void {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }

  dispose(): void {
    clearTimeout(this.resumeTimer);
    this.stopLoop();
    if (this.motionQuery && this.motionListener) {
      this.motionQuery.removeEventListener('change', this.motionListener);
      this.motionQuery = undefined;
      this.motionListener = undefined;
    }
  }
}

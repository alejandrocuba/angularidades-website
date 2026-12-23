import { CanvasRect, CleanupRegistry } from './starfield.model';
import { StarfieldPhysics } from './starfield-physics';

export class StarfieldPointerManager {
  private lastInteractionTime = 0;

  constructor(
    private readonly physics: StarfieldPhysics,
    private readonly cleanup: CleanupRegistry,
    private readonly getContext: () => {
      canvasRect: CanvasRect;
      aspect: number;
      width: number;
      height: number;
      updateRect: () => void;
    }
  ) {}

  get lastInteraction(): number {
    return this.lastInteractionTime;
  }

  setup(): void {
    if (typeof window === 'undefined') return;

    const isFinePointerDesktop =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(hover: hover) and (pointer: fine)').matches
        : true;
    if (!isFinePointerDesktop) return;

    const onPointerMove = (e: MouseEvent) => {
      this.physics.targetCalmStrength = 1.0;
      this.lastInteractionTime = performance.now();

      const { canvasRect, aspect } = this.getContext();
      const coords = this.physics.convertPointerToNDC(e.clientX, e.clientY, canvasRect, aspect);
      this.physics.targetMouse.x = coords.aspectX;
      this.physics.targetMouse.y = coords.ndcY;
      this.physics.targetParallax.x = coords.ndcX;
      this.physics.targetParallax.y = coords.ndcY;

      if (this.physics.currentCalmStrength <= 0.01) {
        this.physics.currentMouse.x = this.physics.targetMouse.x;
        this.physics.currentMouse.y = this.physics.targetMouse.y;
      }

      if (this.physics.gravityState.isHolding) {
        this.physics.gravityState.targetPos.x = coords.aspectX;
        this.physics.gravityState.targetPos.y = coords.ndcY;
      }
    };

    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, input, textarea, select, canvas, [role="button"]')) return;

      this.lastInteractionTime = performance.now();
      const ctx = this.getContext();
      ctx.updateRect();
      const w = ctx.canvasRect.width || ctx.width || 1;
      const h = ctx.canvasRect.height || ctx.height || 1;
      const relX = e.clientX - ctx.canvasRect.left;
      const relY = e.clientY - ctx.canvasRect.top;

      if (relX >= -100 && relX <= w + 100 && relY >= -100 && relY <= h + 100) {
        const coords = this.physics.convertPointerToNDC(
          e.clientX,
          e.clientY,
          ctx.canvasRect,
          ctx.aspect
        );
        this.physics.engageGravity(coords.aspectX, coords.ndcY);
      }
    };

    const onPointerUp = () => {
      this.physics.releaseGravity();
      this.lastInteractionTime = performance.now();
    };

    const onPointerLeave = () => {
      this.physics.targetCalmStrength = 0.0;
      this.physics.targetParallax.x = 0.0;
      this.physics.targetParallax.y = 0.0;
      this.physics.releaseGravity();
    };

    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('mousedown', onPointerDown, { passive: true });
    window.addEventListener('mouseup', onPointerUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);

    this.cleanup.onDestroy(() => {
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('mouseup', onPointerUp);
      document.documentElement.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
    });
  }
}

export interface StarCandidate {
  nx: number;
  ny: number;
  depth: number;
}

export interface CanvasRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface GravityState {
  isHolding: boolean;
  holdDuration: number;
  targetPos: { x: number; y: number };
  currentPos: { x: number; y: number };
  currentStrength: number;
  currentRadius: number;
}

export interface StarfieldNotice {
  reason: 'reduced-motion' | 'battery-saver' | 'data-saver' | 'slow-connection';
  message: string;
  instruction: string;
  actionText: string;
}

export interface CleanupRegistry {
  onDestroy(fn: () => void): void;
  dispose(): void;
}

export function createCleanupRegistry(): CleanupRegistry {
  const callbacks: (() => void)[] = [];
  return {
    onDestroy(fn: () => void): void {
      callbacks.push(fn);
    },
    dispose(): void {
      for (const fn of callbacks.splice(0)) {
        fn();
      }
    }
  };
}

export interface StarCandidate {
  nx: number;
  ny: number;
  depth: number;
}

export interface StarCandidateBuckets {
  all: StarCandidate[];
  upward: StarCandidate[];
  downward: StarCandidate[];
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

export type StarfieldNoticeReason =
  'reduced-motion' | 'battery-saver' | 'data-saver' | 'slow-connection';

export interface StarfieldNotice {
  reason: StarfieldNoticeReason;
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

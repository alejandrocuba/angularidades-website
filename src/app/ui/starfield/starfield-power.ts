import { CleanupRegistry, StarfieldNotice } from './starfield.model';

export interface PowerStateChangeCallback {
  onNoticeTriggered?: (notice: StarfieldNotice) => void;
  onNoticeCleared?: (reason: StarfieldNotice['reason']) => void;
}

export class StarfieldPowerManager {
  private isLowPower = false;

  constructor(
    private readonly cleanup: CleanupRegistry,
    private readonly callback: PowerStateChangeCallback
  ) {}

  get lowPowerActive(): boolean {
    return this.isLowPower;
  }

  getOptimalPixelRatio(width: number): number {
    if (typeof window === 'undefined') return 1;
    const maxDpr = width < 768 ? 1.2 : 1.5;
    return Math.min(window.devicePixelRatio || 1, maxDpr);
  }

  getTargetFrameInterval(isInteracting: boolean): number {
    if (this.isLowPower) return 33.3;
    return isInteracting ? 16.0 : 33.3;
  }

  checkConnection(): StarfieldNotice | null {
    if (typeof navigator === 'undefined') return null;
    const conn = (
      navigator as unknown as {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (!conn) return null;

    if (conn.saveData) {
      return {
        reason: 'data-saver',
        message: 'Static Starfield',
        instruction: 'Data saver enabled',
        actionText: 'Ignite'
      };
    }

    if (
      conn.effectiveType === 'slow-2g' ||
      conn.effectiveType === '2g' ||
      conn.effectiveType === '3g'
    ) {
      return {
        reason: 'slow-connection',
        message: 'Static Starfield',
        instruction: 'Slow connection detected',
        actionText: 'Ignite'
      };
    }

    return null;
  }

  async setupPowerMonitoring(): Promise<boolean> {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;

    let hasConstraint = false;
    const connNotice = this.checkConnection();
    if (connNotice) {
      this.isLowPower = true;
      this.callback.onNoticeTriggered?.(connNotice);
      hasConstraint = true;
    }

    const conn = (
      navigator as unknown as {
        connection?: {
          addEventListener?: (type: string, listener: () => void) => void;
          removeEventListener?: (type: string, listener: () => void) => void;
        };
      }
    ).connection;

    if (conn?.addEventListener) {
      const onConnChange = () => {
        const notice = this.checkConnection();
        if (notice) {
          this.isLowPower = true;
          this.callback.onNoticeTriggered?.(notice);
        } else if (this.isLowPower) {
          this.isLowPower = false;
          this.callback.onNoticeCleared?.('slow-connection');
          this.callback.onNoticeCleared?.('data-saver');
        }
      };
      conn.addEventListener('change', onConnChange);
      this.cleanup.onDestroy(() => conn.removeEventListener?.('change', onConnChange));
    }

    if (
      'getBattery' in navigator &&
      typeof (navigator as unknown as { getBattery: () => Promise<unknown> }).getBattery ===
        'function'
    ) {
      try {
        const battery = await (
          navigator as unknown as {
            getBattery: () => Promise<{
              charging: boolean;
              level: number;
              addEventListener: (type: string, listener: () => void) => void;
              removeEventListener: (type: string, listener: () => void) => void;
            }>;
          }
        ).getBattery();

        const checkBattery = (): boolean => {
          const isBatteryLow = !battery.charging && battery.level <= 0.08;
          if (isBatteryLow) {
            this.isLowPower = true;
            this.callback.onNoticeTriggered?.({
              reason: 'battery-saver',
              message: 'Static Starfield',
              instruction: 'Battery below 8%',
              actionText: 'Ignite'
            });
            return true;
          } else if (this.isLowPower && !this.checkConnection()) {
            this.isLowPower = false;
            this.callback.onNoticeCleared?.('battery-saver');
            return false;
          }
          return false;
        };

        if (checkBattery()) hasConstraint = true;

        const onChange = () => checkBattery();
        battery.addEventListener('levelchange', onChange);
        battery.addEventListener('chargingchange', onChange);
        this.cleanup.onDestroy(() => {
          battery.removeEventListener('levelchange', onChange);
          battery.removeEventListener('chargingchange', onChange);
        });
      } catch {
        // Battery API unavailable
      }
    }

    return hasConstraint;
  }

  deactivateLowPowerMode(): void {
    this.isLowPower = false;
  }
}

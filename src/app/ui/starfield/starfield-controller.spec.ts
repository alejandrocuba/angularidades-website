import { afterEach, describe, expect, it, vi } from 'vitest';
import { StarfieldController } from './starfield-controller';

describe('StarfieldController', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('stops and restarts runtime loop when power or reduced-motion state changes', async () => {
    let motionHandler: ((event: MediaQueryListEvent) => void) | undefined;
    let connHandler: (() => void) | undefined;
    const connState = { saveData: false, effectiveType: '4g' };

    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
        motionHandler = cb;
      },
      removeEventListener: vi.fn()
    }));

    vi.stubGlobal('navigator', {
      connection: {
        get saveData() {
          return connState.saveData;
        },
        get effectiveType() {
          return connState.effectiveType;
        },
        addEventListener: (_type: string, cb: () => void) => {
          connHandler = cb;
        },
        removeEventListener: vi.fn()
      }
    });

    const host = document.createElement('div');
    const controller = new StarfieldController(host);
    await Promise.resolve();

    const stopLoop = vi.fn();
    const startLoop = vi.fn();
    (controller as unknown as { runtime: unknown }).runtime = {
      isInitialized: true,
      stopLoop,
      startLoop
    };

    connState.saveData = true;
    connHandler?.();
    expect(stopLoop).toHaveBeenCalledTimes(1);

    connState.saveData = false;
    connHandler?.();
    expect(startLoop.mock.calls.length).toBeGreaterThanOrEqual(1);
    const afterConnCalls = startLoop.mock.calls.length;

    motionHandler?.({ matches: true } as MediaQueryListEvent);
    expect(stopLoop).toHaveBeenCalledTimes(2);

    motionHandler?.({ matches: false } as MediaQueryListEvent);
    expect(startLoop.mock.calls.length).toBeGreaterThan(afterConnCalls);

    controller.dispose();
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';
import { GlobeInteractionController } from './globe-interaction';

describe('GlobeInteractionController', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('stops and starts the loop on runtime prefers-reduced-motion changes', () => {
    let changeHandler: ((event: MediaQueryListEvent) => void) | undefined;
    const removeEventListener = vi.fn();

    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: (_type: string, cb: (event: MediaQueryListEvent) => void) => {
        changeHandler = cb;
      },
      removeEventListener
    }));

    const controller = new GlobeInteractionController({
      onRender: vi.fn(),
      isBlocked: () => false
    });
    const stopSpy = vi.spyOn(controller, 'stopLoop');
    const startSpy = vi.spyOn(controller, 'startLoop');

    controller.init();
    expect(startSpy).toHaveBeenCalledTimes(1);

    changeHandler?.({ matches: true } as MediaQueryListEvent);
    expect(stopSpy).toHaveBeenCalledTimes(1);

    changeHandler?.({ matches: false } as MediaQueryListEvent);
    expect(startSpy).toHaveBeenCalledTimes(2);

    controller.dispose();
    expect(removeEventListener).toHaveBeenCalledTimes(1);
  });
});

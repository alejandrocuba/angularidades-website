import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { observeCoreWebVitals } from './cwv-monitor';
import { SiteFooter } from './site-footer';

describe('FooterTechnicalInfo & SiteFooter', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('starts collapsed with deterministic SSR CWV defaults and toggles open on click', async () => {
    await TestBed.configureTestingModule({
      imports: [SiteFooter]
    }).compileComponents();

    const fixture = TestBed.createComponent(SiteFooter);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const trigger = el.querySelector(
      'button[aria-controls="footer-technical-info-panel"]'
    ) as HTMLButtonElement | null;
    const panel = el.querySelector('#footer-technical-info-panel') as HTMLElement | null;

    expect(trigger).not.toBeNull();
    expect(trigger?.textContent).toContain('Cómo está construido este sitio');
    expect(trigger?.getAttribute('aria-expanded')).toBe('false');
    expect(panel).not.toBeNull();
    expect(panel?.classList.contains('is-open')).toBe(false);
    expect(panel?.hasAttribute('inert')).toBe(true);
    expect(panel?.getAttribute('aria-hidden')).toBe('true');

    expect(panel?.textContent).toContain('-- LCP');
    expect(panel?.textContent).toContain('0.00 CLS');
    expect(panel?.textContent).toContain('<16ms INP');
    expect(panel?.textContent).toContain('hidratación incremental');
    expect(panel?.textContent).toContain('AnalogJS');
    expect(panel?.textContent).toContain('Three.js');
    expect(panel?.textContent).toContain('Antigravity');
    expect(panel?.textContent).toContain('Cloudflare');
    expect(panel?.textContent).not.toContain('Alejandro');
    expect(panel?.textContent).not.toContain('Yolanda');

    trigger?.click();
    fixture.detectChanges();

    expect(trigger?.getAttribute('aria-expanded')).toBe('true');
    expect(panel?.classList.contains('is-open')).toBe(true);
    expect(panel?.hasAttribute('inert')).toBe(false);
    expect(panel?.getAttribute('aria-hidden')).toBe('false');
  });

  it('observes LCP, CLS, and INP entries and disconnects observers on cleanup', () => {
    const callbacks = new Map<string, (list: { getEntries: () => PerformanceEntry[] }) => void>();
    const disconnect = vi.fn();

    class MockPerformanceObserver {
      static supportedEntryTypes = ['largest-contentful-paint', 'layout-shift', 'event'];
      constructor(private readonly cb: (list: { getEntries: () => PerformanceEntry[] }) => void) {}
      observe(options: PerformanceObserverInit): void {
        if (options.type) {
          callbacks.set(options.type, this.cb);
        }
      }
      disconnect = disconnect;
    }

    vi.stubGlobal('PerformanceObserver', MockPerformanceObserver);

    const onLcp = vi.fn();
    const onCls = vi.fn();
    const onInp = vi.fn();
    const stop = observeCoreWebVitals({ onLcp, onCls, onInp });

    callbacks.get('largest-contentful-paint')?.({
      getEntries: () => [{ startTime: 1234 } as PerformanceEntry]
    });
    expect(onLcp).toHaveBeenCalledWith('1.23s');

    callbacks.get('layout-shift')?.({
      getEntries: () => [
        { hadRecentInput: false, value: 0.02, startTime: 100 } as unknown as PerformanceEntry,
        { hadRecentInput: false, value: 0.03, startTime: 400 } as unknown as PerformanceEntry,
        { hadRecentInput: true, value: 0.5, startTime: 500 } as unknown as PerformanceEntry,
        { hadRecentInput: false, value: 0.02, startTime: 2000 } as unknown as PerformanceEntry,
        { hadRecentInput: false, value: 0.07, startTime: 4000 } as unknown as PerformanceEntry
      ]
    });
    expect(onCls).toHaveBeenNthCalledWith(1, '0.02');
    expect(onCls).toHaveBeenNthCalledWith(2, '0.05');
    expect(onCls).toHaveBeenNthCalledWith(3, '0.07');
    expect(onCls).toHaveBeenCalledTimes(3);

    callbacks.get('event')?.({
      getEntries: () => [{ interactionId: 12, duration: 24 } as unknown as PerformanceEntry]
    });
    expect(onInp).toHaveBeenCalledWith('24ms');

    stop();
    expect(disconnect).toHaveBeenCalledTimes(3);
  });
});

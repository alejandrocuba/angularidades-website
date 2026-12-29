export interface CoreWebVitalsCallbacks {
  onLcp: (value: string) => void;
  onCls: (value: string) => void;
  onInp: (value: string) => void;
}

interface LayoutShiftEntry extends PerformanceEntry {
  hadRecentInput?: boolean;
  value?: number;
}

interface EventTimingEntry extends PerformanceEntry {
  interactionId?: number;
}

/**
 * Observes live LCP, CLS, and INP metrics in the browser.
 * Safe to call in SSR contexts (returns a no-op cleanup when PerformanceObserver is unavailable).
 */
export function observeCoreWebVitals(callbacks: CoreWebVitalsCallbacks): () => void {
  if (typeof window === 'undefined' || typeof PerformanceObserver === 'undefined') {
    return () => undefined;
  }

  const observers: PerformanceObserver[] = [];
  const supportedTypes = PerformanceObserver.supportedEntryTypes ?? [];

  const observe = (
    type: string,
    options: PerformanceObserverInit,
    handler: (entries: PerformanceEntryList) => void
  ): void => {
    if (supportedTypes.length > 0 && !supportedTypes.includes(type)) return;
    try {
      const observer = new PerformanceObserver((list) => handler(list.getEntries()));
      observer.observe({ type, buffered: true, ...options });
      observers.push(observer);
    } catch {
      // Observer unsupported with given options
    }
  };

  observe('largest-contentful-paint', {}, (entries) => {
    if (entries.length > 0) {
      const last = entries[entries.length - 1];
      callbacks.onLcp(`${(last.startTime / 1000).toFixed(2)}s`);
    }
  });

  let maxCls = 0;
  let sessionValue = 0;
  let sessionEntries: LayoutShiftEntry[] = [];
  observe('layout-shift', {}, (entries) => {
    for (const entry of entries as LayoutShiftEntry[]) {
      if (entry.hadRecentInput || typeof entry.value !== 'number') continue;
      const first = sessionEntries[0];
      const last = sessionEntries[sessionEntries.length - 1];
      if (
        sessionValue &&
        first &&
        last &&
        entry.startTime - last.startTime < 1000 &&
        entry.startTime - first.startTime < 5000
      ) {
        sessionValue += entry.value;
        sessionEntries.push(entry);
      } else {
        sessionValue = entry.value;
        sessionEntries = [entry];
      }
      if (sessionValue > maxCls) {
        maxCls = sessionValue;
        callbacks.onCls(maxCls.toFixed(2));
      }
    }
  });

  let maxInp = 0;
  const handleEvents = (entries: PerformanceEntryList): void => {
    for (const entry of entries as EventTimingEntry[]) {
      if ((entry.interactionId ?? 0) > 0 && entry.duration > maxInp) {
        maxInp = entry.duration;
        callbacks.onInp(`${Math.max(1, Math.round(maxInp))}ms`);
      }
    }
  };

  if (supportedTypes.length === 0 || supportedTypes.includes('event')) {
    try {
      const observer = new PerformanceObserver((list) => handleEvents(list.getEntries()));
      observer.observe({
        type: 'event',
        buffered: true,
        durationThreshold: 0
      } as PerformanceObserverInit);
      observers.push(observer);
    } catch {
      observe('event', { durationThreshold: 16 } as PerformanceObserverInit, handleEvents);
    }
  }

  return () => {
    for (const observer of observers) {
      observer.disconnect();
    }
  };
}

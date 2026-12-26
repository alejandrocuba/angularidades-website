import AxeBuilder from '@axe-core/playwright';
import { expect, Page, test } from '@playwright/test';

interface CwvMetrics {
  cls: number;
  lcp: number;
}

declare global {
  interface Window {
    __cwvMetrics?: CwvMetrics;
  }
}

async function attachCwvObserver(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const metrics: CwvMetrics = { cls: 0, lcp: 0 };
    window.__cwvMetrics = metrics;

    if ('PerformanceObserver' in window) {
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            const shift = entry as PerformanceEntry & {
              hadRecentInput?: boolean;
              value?: number;
            };
            if (!shift.hadRecentInput && typeof shift.value === 'number') {
              metrics.cls += shift.value;
            }
          }
        }).observe({ type: 'layout-shift', buffered: true });
      } catch {
        // Ignore unsupported entry types
      }

      try {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          if (last) {
            metrics.lcp = last.startTime;
          }
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      } catch {
        // Ignore unsupported entry types
      }
    }
  });
}

async function assertRouteHealth(
  page: Page,
  path: string,
  expectedLang: 'es' | 'en'
): Promise<void> {
  const hydrationErrors: string[] = [];
  const onConsole = (msg: { type: () => string; text: () => string }) => {
    if (msg.text().includes('NG0500')) {
      hydrationErrors.push(msg.text());
    }
  };
  page.on('console', onConsole);

  await attachCwvObserver(page);
  await page.goto(path, { waitUntil: 'networkidle' });

  const h1Count = await page.locator('h1').count();
  expect(h1Count).toBe(1);

  const htmlLang = await page.locator('html').getAttribute('lang');
  expect(htmlLang).toBe(expectedLang);

  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
  expect(canonical).toBe(`https://angularidades.com${path}`);

  const hreflangEs = await page
    .locator('link[rel="alternate"][hreflang="es"]')
    .getAttribute('href');
  const hreflangEn = await page
    .locator('link[rel="alternate"][hreflang="en"]')
    .getAttribute('href');
  expect(hreflangEs).toBeTruthy();
  expect(hreflangEn).toBeTruthy();

  const jsonLdText = await page.locator('script#angularidades-jsonld').textContent();
  if (jsonLdText) {
    const jsonLd = JSON.parse(jsonLdText) as {
      url?: string;
      partOfSeries?: { url?: string };
    };
    if (jsonLd.url) {
      expect(jsonLd.url).not.toMatch(/\/es(?:\/|$)/);
    }
    if (jsonLd.partOfSeries?.url) {
      expect(jsonLd.partOfSeries.url).not.toMatch(/\/es(?:\/|$)/);
    }
  }

  const axeResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const blocking = axeResults.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious'
  );
  expect(blocking, `Axe violations on ${path}: ${JSON.stringify(blocking)}`).toEqual([]);

  const metrics = await page.evaluate(() => window.__cwvMetrics ?? { cls: 0, lcp: 0 });
  expect(metrics.cls).toBeLessThan(0.1);
  if (metrics.lcp > 0) {
    expect(metrics.lcp).toBeLessThan(2500);
  }

  expect(hydrationErrors).toEqual([]);
  page.off('console', onConsole);
}

test.describe('Accessibility, Core Web Vitals & SEO/LLMO smoke', () => {
  test('serves Spanish directly at / and switches to English from footer without toast prompt', async ({
    page
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.getByRole('status')).toHaveCount(0);

    await page.locator('footer').getByRole('button', { name: 'English', exact: true }).click();
    await expect(page).toHaveURL(/\/en$/);
  });

  test('passes a11y, CWV, and SEO checks on all static bilingual routes', async ({ page }) => {
    const routes: [string, 'es' | 'en'][] = [
      ['/', 'es'],
      ['/en', 'en'],
      ['/patrocinio', 'es'],
      ['/en/sponsorship', 'en'],
      ['/acerca', 'es'],
      ['/en/about', 'en']
    ];
    for (const [route, lang] of routes) {
      await assertRouteHealth(page, route, lang);
    }
  });

  test('supports topic filter populating search input and sponsorship form validation', async ({
    page
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const searchInput = page.locator('#episode-search-input');
    const ssrBtn = page.getByRole('button', { name: 'SSR' });
    await ssrBtn.click();
    await expect(searchInput).toHaveValue('SSR');

    await page.goto('/patrocinio', { waitUntil: 'networkidle' });
    await page.locator('label').first().click();
    await expect(page.locator('#sponsor-inquiry-form')).toBeVisible();
    await page.getByRole('button', { name: 'Enviar' }).click();
    await expect(
      page.locator('#sponsor-inquiry-form').getByText('obligatorio').first()
    ).toBeVisible();
  });

  test('globe popover light-dismisses on Escape and clears aria-pressed', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const pinBtn = page.locator('app-world-globe button[popovertarget="location-popover"]').first();
    if ((await pinBtn.count()) > 0) {
      await pinBtn.click();
      await expect(page.locator('#location-popover')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator('#location-popover')).not.toBeVisible();
      await expect(pinBtn).toHaveAttribute('aria-pressed', 'false');
    }
  });

  test('passes a11y, CWV, and SEO checks on bilingual episode detail routes', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    const firstHref = await page.locator('a[href^="/episodios/"]').first().getAttribute('href');
    expect(firstHref).toBeTruthy();
    const slug = firstHref!.replace('/episodios/', '').split(/[?#]/)[0];

    await assertRouteHealth(page, `/episodios/${slug}`, 'es');
    await assertRouteHealth(page, `/en/episodes/${slug}`, 'en');
  });

  test('serves valid syndication and LLM discovery files', async ({ request }) => {
    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.status()).toBe(200);
    const sitemapText = await sitemap.text();
    expect(sitemapText).toContain('<urlset');
    expect(sitemapText).toContain('xhtml:link');
    expect(sitemapText).toContain('hreflang="en"');

    const feed = await request.get('/feed.xml');
    expect(feed.status()).toBe(200);
    const feedText = await feed.text();
    expect(feedText).toContain('<rss version="2.0"');
    expect(feedText).toContain('<item>');

    const llms = await request.get('/llms.txt');
    expect(llms.status()).toBe(200);
    expect(await llms.text()).toContain('# Angularidades Podcast');

    const llmsFull = await request.get('/llms-full.txt');
    expect(llmsFull.status()).toBe(200);
    const llmsFullText = await llmsFull.text();
    expect(llmsFullText).toContain('## All Episodes');
    expect(llmsFullText).not.toContain('undefined,');

    const robots = await request.get('/robots.txt');
    expect(robots.status()).toBe(200);
    const robotsText = await robots.text();
    expect(robotsText).toContain('OAI-SearchBot');
    expect(robotsText).toContain('Sitemap: https://angularidades.com/sitemap.xml');
  });

  test('serves valid installable web app manifest and icons', async ({ request }) => {
    const manifestRes = await request.get('/site.webmanifest');
    expect(manifestRes.status()).toBe(200);

    const manifest = (await manifestRes.json()) as {
      id?: string;
      start_url?: string;
      scope?: string;
      display?: string;
      icons?: { src: string; sizes: string; type: string; purpose?: string }[];
    };

    expect(manifest.id).toBe('/');
    expect(manifest.start_url).toBe('/');
    expect(manifest.scope).toBe('/');
    expect(manifest.display).toBe('standalone');
    expect(Array.isArray(manifest.icons)).toBe(true);

    const icons = manifest.icons ?? [];
    expect(icons.some((icon) => icon.sizes === '192x192' && icon.purpose === 'any')).toBe(true);
    expect(icons.some((icon) => icon.sizes === '512x512' && icon.purpose === 'any')).toBe(true);
    expect(icons.some((icon) => icon.sizes === '512x512' && icon.purpose === 'maskable')).toBe(
      true
    );

    for (const icon of icons) {
      if (icon.purpose) {
        expect(icon.purpose.split(/\s+/)).not.toEqual(expect.arrayContaining(['any', 'maskable']));
      }
      const iconRes = await request.get(icon.src);
      expect(iconRes.status(), `Icon ${icon.src} should return 200`).toBe(200);
      expect(iconRes.headers()['content-type']).toContain('image/png');
    }
  });
});

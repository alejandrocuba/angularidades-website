import { expect, test } from '@playwright/test';

test.describe('Critical user journeys', () => {
  test('filters archive by topic, country, guest, and handles empty state reset', async ({
    page
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const rows = page.locator('app-episode-list ul[role="list"] > li.episode-row');
    await expect(rows).toHaveCount(8);

    const searchInput = page.locator('#episode-search-input');

    await page.getByRole('button', { name: 'SSR', exact: true }).click();
    await expect(searchInput).toHaveValue('SSR');
    expect(await rows.count()).toBeGreaterThan(0);

    const clearSearchBtn = page.locator('#episodes-section search button[aria-label]').first();
    await clearSearchBtn.click();
    await expect(searchInput).toHaveValue('');
    await expect(rows).toHaveCount(8);

    const firstCountryBtn = rows.first().locator('button.indicator-action').first();
    const countryName = (await firstCountryBtn.innerText()).trim();
    expect(countryName.length).toBeGreaterThan(0);
    await firstCountryBtn.click();
    await expect(searchInput).toHaveValue(countryName);
    expect(await rows.count()).toBeGreaterThan(0);

    await clearSearchBtn.click();
    await expect(rows).toHaveCount(8);

    const firstGuestBtn = rows.first().locator('button.indicator-action--inline').first();
    const guestName = (await firstGuestBtn.innerText()).trim();
    expect(guestName.length).toBeGreaterThan(0);
    await firstGuestBtn.click();
    await expect(searchInput).toHaveValue(guestName);
    expect(await rows.count()).toBeGreaterThan(0);

    await searchInput.fill('zzzz-no-episode-matches-9999');
    await expect(rows).toHaveCount(0);
    const resetBtn = page.locator('app-episode-list button.btn-primary');
    await expect(resetBtn).toBeVisible();

    await resetBtn.click();
    await expect(searchInput).toHaveValue('');
    await expect(rows).toHaveCount(8);
  });

  test('supports YouTube facade, timestamp seek, safe note links, prev/next, and guest filter links', async ({
    page
  }) => {
    await page.route('**/youtube-nocookie.com/**', (route) => route.abort());

    await page.goto('/episodios/74', { waitUntil: 'networkidle' });

    const facadeBtn = page.locator('app-youtube-facade button.youtube-facade-btn');
    const playerIframe = page.locator('app-youtube-facade iframe');
    await expect(facadeBtn).toBeVisible();
    await expect(playerIframe).toHaveCount(0);

    const timestampBtn = page.locator('article section button.indicator-action--inline').first();
    await expect(timestampBtn).toBeVisible();
    await timestampBtn.click();

    await expect(playerIframe).toHaveCount(1);
    const timestampSrc = await playerIframe.getAttribute('src');
    expect(timestampSrc).toContain('https://www.youtube-nocookie.com/embed/');
    expect(timestampSrc).toContain('enablejsapi=1');
    expect(timestampSrc).toContain('start=');

    const noteLinks = page.locator('article section a[target="_blank"]');
    const noteLinkCount = await noteLinks.count();
    expect(noteLinkCount).toBeGreaterThan(0);
    for (let i = 0; i < noteLinkCount; i++) {
      const link = noteLinks.nth(i);
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      const href = await link.getAttribute('href');
      expect(href).toMatch(/^https:\/\//);
    }

    await page.goto('/episodios/87', { waitUntil: 'networkidle' });
    await expect(facadeBtn).toBeVisible();
    await expect(playerIframe).toHaveCount(0);
    await facadeBtn.click();
    await expect(playerIframe).toHaveCount(1);
    const embedSrc = await playerIframe.getAttribute('src');
    expect(embedSrc).toContain('https://www.youtube-nocookie.com/embed/');
    expect(embedSrc).toContain('enablejsapi=1');

    const prevLink = page.locator('article nav a.btn-secondary', {
      hasText: 'Episodio anterior'
    });
    await expect(prevLink).toBeVisible();
    await prevLink.click();
    await expect(page).toHaveURL(/\/episodios\/86$/);

    const nextLink = page.locator('article nav a.btn-secondary', {
      hasText: 'Episodio siguiente'
    });
    await expect(nextLink).toBeVisible();
    await nextLink.click();
    await expect(page).toHaveURL(/\/episodios\/87$/);

    const guestLink = page.locator('article header a.indicator-action--inline').first();
    const guestHref = await guestLink.getAttribute('href');
    expect(guestHref).toContain('q=');
    const guestLabel = (await guestLink.innerText()).trim();
    await guestLink.click();

    await expect(page).toHaveURL(/\/\?q=/);
    await expect(page.locator('#episode-search-input')).toHaveValue(guestLabel);
  });

  test('submits sponsorship form and handles success and server error states', async ({ page }) => {
    await page.route('**/challenges.cloudflare.com/**', (route) => route.abort());
    await page.addInitScript(() => {
      (window as Window & { turnstile?: unknown }).turnstile = {
        render: (_el: HTMLElement, opts: { callback?: (token: string) => void }): string => {
          opts.callback?.('test-token');
          return 'widget-1';
        },
        reset: () => undefined,
        remove: () => undefined
      };
    });

    let shouldFail = false;
    await page.route('**/api/contact', async (route) => {
      if (shouldFail) {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'server' })
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true })
      });
    });

    await page.goto('/patrocinio', { waitUntil: 'networkidle' });
    await page.locator('label').first().click();
    await expect(page.locator('#sponsor-inquiry-form')).toBeVisible();

    await page.locator('#sponsor-inquiry-form-name').fill('Ada Lovelace');
    await page.locator('#sponsor-inquiry-form-email').fill('ada@example.com');
    await page.locator('#sponsor-inquiry-form-message').fill('Interested in sponsoring.');
    await page.locator('#sponsor-inquiry-form button[type="submit"]').click();

    await expect(page.locator('#sponsor-inquiry-form [role="status"]')).toBeVisible();

    shouldFail = true;
    await page.goto('/patrocinio', { waitUntil: 'networkidle' });
    await page.locator('label').first().click();
    await page.locator('#sponsor-inquiry-form-name').fill('Ada Lovelace');
    await page.locator('#sponsor-inquiry-form-email').fill('ada@example.com');
    await page.locator('#sponsor-inquiry-form-message').fill('Interested in sponsoring.');
    await page.locator('#sponsor-inquiry-form button[type="submit"]').click();

    const errorAlert = page.locator('#sponsor-inquiry-form [role="alert"]');
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert.locator('a[href*="linkedin.com"]')).toBeVisible();
  });

  test('supports mobile menu popover navigation with zero horizontal overflow', async ({
    page
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });

    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(homeOverflow).toBe(false);

    const menuBtn = page.locator('button[popovertarget="mobile-site-menu"]');
    const mobileMenu = page.locator('#mobile-site-menu');
    await expect(menuBtn).toBeVisible();
    await menuBtn.click();
    await expect(mobileMenu).toBeVisible();

    await mobileMenu.getByRole('link', { name: 'Acerca', exact: true }).click();
    await expect(page).toHaveURL(/\/acerca$/);
    await expect(mobileMenu).not.toBeVisible();

    await page.goto('/episodios/74', { waitUntil: 'networkidle' });
    const detailOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(detailOverflow).toBe(false);
  });

  test('renders not-found episode fallback with noindex and links back to archive', async ({
    page
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.text().includes('NG04002')) errors.push(msg.text());
    });

    await page.goto('/episodios/99999', { waitUntil: 'networkidle' });

    const heading = page.locator('main h1');
    await expect(heading).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);

    const backLink = page.locator('main a[href="/"]');
    await expect(backLink).toBeVisible();
    await backLink.click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://angularidades.com/'
    );
    expect(errors).toEqual([]);
  });

  test('renders Spanish 404 page on legacy /en and unknown paths without NG04002', async ({
    page
  }) => {
    for (const path of ['/en', '/en/episodes/1', '/no-such-route']) {
      const errors: string[] = [];
      const onPageError = (err: Error) => errors.push(err.message);
      const onConsole = (msg: { text: () => string }) => {
        if (msg.text().includes('NG04002')) errors.push(msg.text());
      };
      page.on('pageerror', onPageError);
      page.on('console', onConsole);

      await page.goto(path, { waitUntil: 'networkidle' });

      await expect(page.locator('main h1')).toHaveText('Página no encontrada');
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
      await expect(
        page.locator('main a[href="https://www.youtube.com/@angularidades"]')
      ).toBeVisible();
      await expect(page.locator('main a[href*="open.spotify.com"]')).toBeVisible();
      await expect(page.locator('main a[href*="podcasts.apple.com"]')).toBeVisible();
      await expect(page.locator('main a[href="/"]')).toBeVisible();
      await expect(page.locator('footer')).toBeInViewport();
      expect(errors, `Unexpected runtime errors on ${path}`).toEqual([]);

      page.off('pageerror', onPageError);
      page.off('console', onConsole);
    }
  });

  test('triggers thumbnail View Transition from list and popover without reversing on back', async ({
    page
  }) => {
    await page.addInitScript(() => {
      const records: { inList: number; inPopover: number; inDetail: number }[] = [];
      (window as Window & { __vtRecords?: typeof records }).__vtRecords = records;

      const orig = document.startViewTransition?.bind(document);
      if (!orig) return;
      document.startViewTransition = ((updateCb: ViewTransitionUpdateCallback) => {
        const listThumbs = Array.from(
          document.querySelectorAll('#episodes-section [data-episode-thumb]')
        ).filter((el) => getComputedStyle(el).viewTransitionName === 'episode-thumb').length;
        const popoverThumbs = Array.from(
          document.querySelectorAll('#location-popover [data-episode-thumb]')
        ).filter((el) => getComputedStyle(el).viewTransitionName === 'episode-thumb').length;
        const detailThumbs = Array.from(document.querySelectorAll('app-youtube-facade')).filter(
          (el) => getComputedStyle(el).viewTransitionName === 'episode-thumb'
        ).length;
        records.push({ inList: listThumbs, inPopover: popoverThumbs, inDetail: detailThumbs });
        return orig(updateCb);
      }) as typeof document.startViewTransition;
    });

    await page.goto('/', { waitUntil: 'networkidle' });

    const firstLink = page.locator('#episodes-section app-episode-list h2 a').first();
    await firstLink.click();
    await expect(page).toHaveURL(/\/episodios\/\d+$/);

    await page.waitForTimeout(450);
    await expect(page.locator('app-youtube-facade')).toHaveCSS('view-transition-name', 'none');

    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await page.waitForTimeout(450);

    const afterListRoundTrip = await page.evaluate(
      () =>
        (
          window as Window & {
            __vtRecords?: { inList: number; inPopover: number; inDetail: number }[];
          }
        ).__vtRecords ?? []
    );
    expect(afterListRoundTrip.length).toBeGreaterThanOrEqual(2);
    expect(afterListRoundTrip[0]).toEqual({ inList: 1, inPopover: 0, inDetail: 0 });
    expect(afterListRoundTrip[1]).toEqual({ inList: 0, inPopover: 0, inDetail: 0 });

    const pinBtn = page.locator('app-world-globe button[popovertarget="location-popover"]').first();
    if ((await pinBtn.count()) > 0) {
      await pinBtn.click();
      await expect(page.locator('#location-popover')).toBeVisible();
      await page.locator('#location-popover app-episode-list h2 a').first().click();
      await expect(page).toHaveURL(/\/episodios\/\d+$/);
      await page.waitForTimeout(450);

      const records = await page.evaluate(
        () =>
          (
            window as Window & {
              __vtRecords?: { inList: number; inPopover: number; inDetail: number }[];
            }
          ).__vtRecords ?? []
      );
      const popoverNav = records[records.length - 1];
      expect(popoverNav).toEqual({ inList: 0, inPopover: 1, inDetail: 0 });
    }
  });

  test('keeps globe clusters distributed with 44px touch targets and supports expansion', async ({
    page
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });

    for (const viewport of [
      { width: 1280, height: 800, minPins: 4, maxSingleCount: 12 },
      { width: 390, height: 844, minPins: 2, maxSingleCount: 22 }
    ]) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/', { waitUntil: 'networkidle' });

      const pinButtons = page.locator('app-world-globe button');
      await expect(pinButtons.first()).toBeVisible();

      const count = await pinButtons.count();
      expect(count, `Expected distributed pins at ${viewport.width}px`).toBeGreaterThanOrEqual(
        viewport.minPins
      );

      for (let i = 0; i < count; i++) {
        const btn = pinButtons.nth(i);
        const box = await btn.boundingBox();
        expect(box, `Pin ${i} bounding box at ${viewport.width}px`).not.toBeNull();
        expect(box!.width).toBeGreaterThanOrEqual(43.9);
        expect(box!.height).toBeGreaterThanOrEqual(43.9);

        const text = (await btn.innerText()).trim();
        if (/^\d+$/.test(text)) {
          expect(Number(text)).toBeLessThanOrEqual(viewport.maxSingleCount);
        }
      }
    }

    const expandable = page.locator('app-world-globe button[aria-expanded]').first();
    await expandable.click();
    await expect(expandable).toHaveAttribute('aria-expanded', 'true');
    const centerBox = await expandable.boundingBox();
    const vertices = page.locator('app-world-globe button.globe-vertex');
    const vertex = vertices.first();
    await expect(vertex).toBeVisible();

    // Ensure the concentric expansion animation has settled before checking final alignment.
    await page.waitForTimeout(400);

    const alignment = await page.evaluate(() => {
      const stage = document.querySelector('app-world-globe .globe-stage') as HTMLElement | null;
      const svg = document.querySelector('app-world-globe svg[aria-hidden="true"]');
      const lines = Array.from(document.querySelectorAll('app-world-globe line.globe-tether'));
      const stageRect = stage?.getBoundingClientRect();
      const viewBox = svg?.getAttribute('viewBox')?.split(' ').map(Number) ?? [];
      return {
        clientWidth: stage?.clientWidth ?? 0,
        viewBoxWidth: viewBox[2] ?? 0,
        viewBoxHeight: viewBox[3] ?? 0,
        stageLeft: stageRect?.left ?? 0,
        stageTop: stageRect?.top ?? 0,
        tethers: lines.map((line) => ({
          x1: Number(line.getAttribute('x1')),
          y1: Number(line.getAttribute('y1')),
          x2: Number(line.getAttribute('x2')),
          y2: Number(line.getAttribute('y2'))
        })),
        overscrollHtml: getComputedStyle(document.documentElement).overscrollBehavior,
        overscrollBody: getComputedStyle(document.body).overscrollBehavior
      };
    });

    expect(alignment.viewBoxWidth).toBe(alignment.clientWidth);
    expect(alignment.viewBoxHeight).toBe(alignment.clientWidth);
    expect(alignment.overscrollHtml).toBe('none');
    expect(alignment.overscrollBody).toBe('none');

    const vertexCount = await vertices.count();
    expect(alignment.tethers).toHaveLength(vertexCount);
    const vertexBoxes = [];
    for (let i = 0; i < vertexCount; i++) {
      const box = await vertices.nth(i).boundingBox();
      expect(box).not.toBeNull();
      vertexBoxes.push(box!);
      const vCenterX = box!.x + box!.width / 2;
      const vCenterY = box!.y + box!.height / 2;
      const tether = alignment.tethers[i];
      expect(Math.abs(alignment.stageLeft + tether.x2 - vCenterX)).toBeLessThanOrEqual(2);
      expect(Math.abs(alignment.stageTop + tether.y2 - vCenterY)).toBeLessThanOrEqual(2);
      if (centerBox) {
        const cCenterX = centerBox.x + centerBox.width / 2;
        const cCenterY = centerBox.y + centerBox.height / 2;
        expect(Math.abs(alignment.stageLeft + tether.x1 - cCenterX)).toBeLessThanOrEqual(2);
        expect(Math.abs(alignment.stageTop + tether.y1 - cCenterY)).toBeLessThanOrEqual(2);
        const dx = vCenterX - cCenterX;
        const dy = vCenterY - cCenterY;
        expect(Math.hypot(dx, dy)).toBeGreaterThanOrEqual(42);
      }
    }
    for (let i = 0; i < vertexBoxes.length; i++) {
      for (let j = i + 1; j < vertexBoxes.length; j++) {
        const dx =
          vertexBoxes[i].x +
          vertexBoxes[i].width / 2 -
          (vertexBoxes[j].x + vertexBoxes[j].width / 2);
        const dy =
          vertexBoxes[i].y +
          vertexBoxes[i].height / 2 -
          (vertexBoxes[j].y + vertexBoxes[j].height / 2);
        expect(Math.hypot(dx, dy)).toBeGreaterThanOrEqual(42);
      }
    }

    await vertex.click();
    await expect(page.locator('#location-popover')).toBeVisible();
  });

  test('renders in-person venue details and footer GitHub repository link', async ({ page }) => {
    await page.goto('/episodios/71', { waitUntil: 'networkidle' });
    await expect(page.locator('article header')).toContainText(
      'Cambridge, Maryland, Estados Unidos'
    );
    await expect(page.locator('article header')).toContainText('en ng-conf 2025');
    await expect(page.locator('article')).toContainText('durante ng-conf 2025');

    await page.goto('/episodios/79', { waitUntil: 'networkidle' });
    await expect(page.locator('article header')).toContainText('Las Vegas, Nevada, Estados Unidos');
    await expect(page.locator('article header')).toContainText('en Google Cloud Next 2026');
    await expect(page.locator('article')).toContainText('durante Google Cloud Next 2026');

    const repoLink = page.locator('footer a[aria-label="Repositorio en GitHub"]');
    await expect(repoLink).toBeVisible();
    await expect(repoLink).toHaveAttribute(
      'href',
      'https://github.com/alejandrocuba/angularidades-website'
    );
    await expect(repoLink).toHaveAttribute('target', '_blank');
    await expect(repoLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  test('replaces PodcastEpisode JSON-LD when navigating to Acerca and Patrocinio', async ({
    page
  }) => {
    await page.goto('/episodios/87', { waitUntil: 'networkidle' });
    const jsonLdLocator = page.locator('script#angularidades-jsonld');
    await expect(jsonLdLocator).toHaveCount(1);
    expect(await jsonLdLocator.textContent()).toContain('PodcastEpisode');

    await page.locator('header nav a[href="/acerca"]').first().click();
    await page.waitForURL('**/acerca');
    const aboutJsonLd = await jsonLdLocator.textContent();
    expect(aboutJsonLd).toContain('AboutPage');
    expect(aboutJsonLd).not.toContain('PodcastEpisode');

    await page.locator('header nav a[href="/patrocinio"]').first().click();
    await page.waitForURL('**/patrocinio');
    const sponsorshipJsonLd = await jsonLdLocator.textContent();
    expect(sponsorshipJsonLd).toContain('WebPage');
    expect(sponsorshipJsonLd).not.toContain('PodcastEpisode');
  });

  test('expands footer technical info upward with stack credits and live CWV', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const trigger = page.locator('footer button[aria-controls="footer-technical-info-panel"]');
    const panel = page.locator('#footer-technical-info-panel');

    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toHaveAttribute('aria-hidden', 'true');

    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).toHaveAttribute('aria-hidden', 'false');
    await expect(panel).toContainText('AnalogJS');
    await expect(panel).toContainText('Three.js');
    await expect(panel).toContainText('Antigravity');
    await expect(panel).toContainText('Cloudflare');
    await expect(panel).toContainText('CLS');

    const panelBox = await panel.boundingBox();
    const triggerBox = await trigger.boundingBox();
    expect(panelBox).not.toBeNull();
    expect(triggerBox).not.toBeNull();
    expect(panelBox!.height).toBeGreaterThan(80);
    expect(panelBox!.y + panelBox!.height).toBeLessThanOrEqual(triggerBox!.y + 4);

    await trigger.click();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toHaveAttribute('aria-hidden', 'true');
  });
});

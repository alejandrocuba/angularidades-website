import { expect, test } from '@playwright/test';

test.describe('Critical user journeys', () => {
  test('filters archive by topic, country, guest, and handles empty state reset', async ({
    page
  }) => {
    await page.goto('/es', { waitUntil: 'networkidle' });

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

    await page.goto('/es/episodios/74', { waitUntil: 'networkidle' });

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

    await page.goto('/es/episodios/87', { waitUntil: 'networkidle' });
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
    await expect(page).toHaveURL(/\/es\/episodios\/86$/);

    const nextLink = page.locator('article nav a.btn-secondary', {
      hasText: 'Episodio siguiente'
    });
    await expect(nextLink).toBeVisible();
    await nextLink.click();
    await expect(page).toHaveURL(/\/es\/episodios\/87$/);

    const guestLink = page.locator('article header a[href*="/es"]').nth(2);
    const guestHref = await guestLink.getAttribute('href');
    expect(guestHref).toContain('q=');
    const guestLabel = (await guestLink.innerText()).trim();
    await guestLink.click();

    await expect(page).toHaveURL(/\/es\?q=/);
    await expect(page.locator('#episode-search-input')).toHaveValue(guestLabel);
  });

  test('switches bilingual routes in place and respects language prompt dismissal and es-ES locale', async ({
    browser,
    page
  }) => {
    await page.goto('/es/patrocinio', { waitUntil: 'networkidle' });
    await page.locator('footer').getByRole('button', { name: 'English', exact: true }).click();
    await expect(page).toHaveURL(/\/en\/sponsorship$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.goto('/en/episodes/74', { waitUntil: 'networkidle' });
    await page.locator('footer').getByRole('button', { name: 'Español', exact: true }).click();
    await expect(page).toHaveURL(/\/es\/episodios\/74$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');

    const enContext = await browser.newContext({ locale: 'en-US' });
    const enPage = await enContext.newPage();
    await enPage.goto('/es', { waitUntil: 'networkidle' });
    const promptEnglishBtn = enPage
      .getByRole('status')
      .getByRole('button', { name: 'English', exact: true });
    await expect(promptEnglishBtn).toBeVisible();

    await enPage.getByRole('status').locator('button[aria-label]').click();
    await expect(promptEnglishBtn).toHaveCount(0);

    await enPage.reload({ waitUntil: 'networkidle' });
    await expect(promptEnglishBtn).toHaveCount(0);
    await enContext.close();

    const esContext = await browser.newContext({ locale: 'es-ES' });
    const esPage = await esContext.newPage();
    await esPage.goto('/es', { waitUntil: 'networkidle' });
    await expect(
      esPage.getByRole('status').getByRole('button', { name: 'English', exact: true })
    ).toHaveCount(0);
    await esContext.close();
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

    await page.goto('/es/patrocinio', { waitUntil: 'networkidle' });
    await page.locator('label').first().click();
    await expect(page.locator('#sponsor-inquiry-form')).toBeVisible();

    await page.locator('#sponsor-inquiry-form-name').fill('Ada Lovelace');
    await page.locator('#sponsor-inquiry-form-email').fill('ada@example.com');
    await page.locator('#sponsor-inquiry-form-message').fill('Interested in sponsoring.');
    await page.locator('#sponsor-inquiry-form button[type="submit"]').click();

    await expect(page.locator('#sponsor-inquiry-form [role="status"]')).toBeVisible();

    shouldFail = true;
    await page.goto('/es/patrocinio', { waitUntil: 'networkidle' });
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
    await page.goto('/es', { waitUntil: 'networkidle' });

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
    await expect(page).toHaveURL(/\/es\/acerca$/);
    await expect(mobileMenu).not.toBeVisible();

    await page.goto('/es/episodios/74', { waitUntil: 'networkidle' });
    const detailOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(detailOverflow).toBe(false);
  });

  test('renders not-found episode fallback and links back to archive', async ({ page }) => {
    await page.goto('/es/episodios/99999', { waitUntil: 'networkidle' });

    const heading = page.locator('main h1');
    await expect(heading).toBeVisible();

    const backLink = page.locator('main a[href="/es"]');
    await expect(backLink).toBeVisible();
    await backLink.click();
    await expect(page).toHaveURL(/\/es$/);
  });
});

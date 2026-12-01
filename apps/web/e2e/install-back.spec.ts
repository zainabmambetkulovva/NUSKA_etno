import { expect, test, type Page } from '@playwright/test';

import { expectNoHorizontalScroll, ky, ru } from './helpers';

/** What Chrome sends when the site can be installed: an event with prompt() and userChoice. */
async function offerInstall(page: Page, outcome: 'accepted' | 'dismissed') {
  await page.evaluate((result) => {
    const event = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: string }>;
    };
    event.prompt = async () => {
      (window as unknown as { __prompted: boolean }).__prompted = true;
    };
    event.userChoice = Promise.resolve({ outcome: result });
    window.dispatchEvent(event);
  }, outcome);
}

test.describe('Back button', () => {
  test('is on every page except the home page and goes back, or home when there is no previous page', async ({
    page,
  }) => {
    await page.goto('/ky', { waitUntil: 'networkidle' });
    await expect(page.getByRole('button', { name: ky.common.back })).toHaveCount(0);

    // inside the site: back returns to the previous page
    await page.getByRole('link', { name: ky.nav.recipes }).first().click();
    await page.waitForURL('**/ky/recipes');
    await page.getByRole('button', { name: ky.common.back }).click();
    await page.waitForURL(/\/ky\/?$/);

    // a page opened directly: there is nothing to go back to, so back leads home
    await page.goto('/ru/faq', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: ru.common.back }).click();
    await page.waitForURL(/\/ru\/?$/);

    for (const path of ['/ky/catalog', '/ky/cart', '/ky/login', '/ky/about', '/ky/contacts']) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await expect(page.getByRole('button', { name: ky.common.back })).toBeVisible();
      await expectNoHorizontalScroll(page);
    }
  });
});

test.describe('Install card', () => {
  test('is a short text with an Install button and is gone for good after installing', async ({
    page,
  }) => {
    await page.goto('/ru', { waitUntil: 'networkidle' });
    const card = page.getByTestId('install-card');
    await expect(card).toHaveCount(0);

    await offerInstall(page, 'accepted');
    await expect(card).toBeVisible({ timeout: 8000 });
    await expect(card.getByText(ru.install.text)).toBeVisible();
    await card.getByRole('button', { name: ru.install.button }).click();
    await expect(card).toBeHidden();
    expect(await page.evaluate(() => (window as never as { __prompted: boolean }).__prompted)).toBe(
      true
    );

    // installed: it does not come back, even when the browser offers again
    await page.reload({ waitUntil: 'networkidle' });
    await offerInstall(page, 'accepted');
    await page.waitForTimeout(3500);
    await expect(card).toHaveCount(0);
  });

  test('can be closed with the cross and stays away', async ({ page }) => {
    await page.goto('/ky', { waitUntil: 'networkidle' });
    await offerInstall(page, 'dismissed');
    const card = page.getByTestId('install-card');
    await expect(card).toBeVisible({ timeout: 8000 });
    await expectNoHorizontalScroll(page);
    await card.getByRole('button', { name: ky.install.close }).click();
    await expect(card).toBeHidden();
    await page.reload({ waitUntil: 'networkidle' });
    await offerInstall(page, 'dismissed');
    await page.waitForTimeout(3500);
    await expect(card).toHaveCount(0);
  });

  test('the site has a manifest that makes it installable', async ({ page }) => {
    const response = await page.request.get('/manifest.webmanifest');
    expect(response.ok()).toBe(true);
    const manifest = await response.json();
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(
      expect.arrayContaining(['192x192', '512x512'])
    );
    expect((await page.request.get('/sw.js')).ok()).toBe(true);
    expect((await page.request.get('/icons/icon-192.png')).ok()).toBe(true);
  });
});

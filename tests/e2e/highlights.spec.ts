import { test, expect } from '@playwright/test';
import { gotoReady } from './helpers';

test('customer highlights: titulo, 7 clientes y 7 divisores', async ({ page }) => {
  await gotoReady(page, '/en');

  await expect(page.locator('[data-highlights-section]')).toHaveCount(1);

  const title = page.locator('[data-highlights-title]');
  await expect(title).toContainText('Customer');
  await expect(title).toContainText('Highlights');

  await expect(page.locator('[data-highlight-card]')).toHaveCount(7);
  await expect(page.locator('[data-highlight-divider]')).toHaveCount(7);
});

test('customer highlights: sin overflow horizontal', async ({ page }) => {
  await gotoReady(page, '/');

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  expect(hasHorizontalOverflow).toBe(false);
});

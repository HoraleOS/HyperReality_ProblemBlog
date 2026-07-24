import { test, expect } from '@playwright/test';
import { gotoReady } from './helpers';

test('industries: título, 8 industrias y 8 divisores', async ({ page }) => {
  await gotoReady(page, '/en');

  await expect(page.locator('[data-highlights-section]')).toHaveCount(1);

  const title = page.locator('[data-highlights-title]');
  await expect(title).toContainText('Our');
  await expect(title).toContainText('Industries');

  await expect(page.locator('[data-highlight-card]')).toHaveCount(8);
  await expect(page.locator('[data-highlight-divider]')).toHaveCount(8);
});

test('customer highlights: sin overflow horizontal', async ({ page }) => {
  await gotoReady(page, '/');

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  expect(hasHorizontalOverflow).toBe(false);
});

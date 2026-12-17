import { expect, test, type Page } from '@playwright/test';

async function mainWidth(page: Page): Promise<number> {
  const box = await page.getByRole('main').boundingBox();
  return box?.width ?? 0;
}

test('collapses the assistant so the dashboard widens, and remembers it', async ({ page }) => {
  await page.goto('/');
  const openWidth = await mainWidth(page);

  await page.getByRole('button', { name: 'Collapse assistant' }).click();
  await expect(page.getByRole('button', { name: 'Expand assistant' })).toBeFocused();
  await expect.poll(() => mainWidth(page)).toBeGreaterThan(openWidth);
  await expect(page.getByLabel('Ask about the data')).toBeHidden();

  await page.reload();
  await expect(page.getByRole('button', { name: 'Expand assistant' })).toBeVisible();

  await page.getByRole('button', { name: 'Expand assistant' }).click();
  await expect(page.getByLabel('Ask about the data')).toBeVisible();
  await expect.poll(() => mainWidth(page)).toBe(openWidth);
});

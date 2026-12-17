import { expect, test, type Page } from '@playwright/test';

const QUESTION = 'Why did Germany dip?';
const STREAM_TIMEOUT_MS = 15_000;

function rail(page: Page) {
  return page.getByRole('complementary', { name: 'Assistant' });
}

function keyFigures(page: Page) {
  return page.getByRole('region', { name: /^Key figures/ });
}

async function ask(page: Page, question: string) {
  await rail(page).getByLabel('Ask about the data').fill(question);
  await rail(page).getByRole('button', { name: 'Send' }).click();
}

test('drills into a market, asks about it, and follows a citation back to the dashboard', async ({
  page,
}) => {
  await page.goto('/');
  await expect(rail(page).getByText('Reading: Portfolio · May 2026')).toBeVisible();
  const portfolioFigures = await keyFigures(page).innerText();

  await page.getByRole('button', { name: /^Germany: attainment/ }).click();
  await expect(page).toHaveURL(/[?&]market=de\b/);
  await expect(rail(page).getByText('Reading: Germany · May 2026')).toBeVisible();
  await expect(keyFigures(page)).not.toHaveText(portfolioFigures);

  await ask(page, QUESTION);
  await expect(rail(page).getByRole('button', { name: 'Stop' })).toBeVisible();
  await expect(rail(page).getByRole('button', { name: 'Send' })).toBeVisible({
    timeout: STREAM_TIMEOUT_MS,
  });

  await rail(page).getByRole('button', { name: 'Source: DE · Veltrix · Mar 2026' }).first().click();
  await expect(page).toHaveURL(/\?market=de&product=veltrix&period=2026-03$/);
  await expect(page.getByRole('region', { name: 'Germany, Veltrix over time' })).toBeVisible();
  await expect(rail(page).getByText('Reading: Germany, Veltrix · Mar 2026')).toBeVisible();
  await expect(
    rail(page).getByText(/Dashboard now shows Germany, Veltrix · Mar 2026/),
  ).toBeVisible();
});

test('stops an answer mid-stream and keeps the partial text', async ({ page }) => {
  await page.goto('/');

  await ask(page, QUESTION);
  await rail(page).getByRole('button', { name: 'Stop' }).click();

  await expect(rail(page).getByText('Stopped. The answer above is partial.')).toBeVisible();
  await expect(rail(page).getByRole('button', { name: 'Send' })).toBeVisible();
});

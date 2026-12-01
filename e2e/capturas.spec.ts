import { test } from '@playwright/test';
import { WIDTHS, scrollThrough } from './helpers';

test.skip(!process.env.CAPTURAS, 'solo con CAPTURAS=1');

for (const width of WIDTHS) {
  test(`captura a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await scrollThrough(page);
    await page.waitForTimeout(2500);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    await page.screenshot({ path: `test-results/capturas/${width}.png`, fullPage: true });
  });
}

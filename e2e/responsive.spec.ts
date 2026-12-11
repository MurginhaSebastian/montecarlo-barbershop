import { test, expect } from '@playwright/test';
import { WIDTHS, scrollThrough } from './helpers';

for (const width of WIDTHS) {
  test(`sin scroll horizontal a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await scrollThrough(page);
    const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(sw).toBeLessThanOrEqual(cw);
  });
}
for (const width of WIDTHS) {
  test(`cada línea del título cabe a ${width}px sin cortarse`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const fits = await page.$$eval('h1 [data-hero-line]', els => els.length === 1 && els.every(e => e.scrollWidth <= e.parentElement!.clientWidth));
    expect(fits).toBe(true);
  });
}
test('objetivos táctiles de 44px en la cabecera a 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('#menu-toggle')).toHaveCSS('transform', 'none'); // fin de la entrada: mide sin transformación
  const box = await page.locator('#menu-toggle').boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
});
test('anclas válidas, imágenes con alt y consola limpia', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('/');
  await scrollThrough(page);
  const hrefs = await page.$$eval('a[href^="#"]', as => as.map(a => a.getAttribute('href')!).filter(h => h.length > 1));
  for (const h of new Set(hrefs)) await expect(page.locator(h)).toHaveCount(1);
  await expect(page.locator('img:not([alt])')).toHaveCount(0);
  expect(errors).toEqual([]);
});

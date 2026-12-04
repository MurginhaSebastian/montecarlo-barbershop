import { test, expect } from '@playwright/test';

for (const width of [390, 1023, 1024, 1279, 1280, 1440]) {
  test(`fotografías laterales a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const photos: string[] = [];
    page.on('response', response => {
      if (/\/(casino|puerto)[.\w-]*\.webp/.test(response.url()) && response.ok()) photos.push(response.url());
    });
    await page.goto('/');
    const margin = page.locator('[data-riviera]').first();
    if (width < 1024) {
      await expect(margin).toBeHidden();
      expect(photos).toHaveLength(0);
      await page.locator('#inicio [data-magnetic]').click({ trial: true });
      return;
    }
    await expect(margin).toBeVisible();
    await expect.poll(() => new Set(photos).size).toBe(2);
    await page.screenshot({ path: test.info().outputPath('inicio.png') });
    const photo = margin.locator('[data-riviera-photo]');
    const tool = margin.locator('[data-riviera-tool]');
    const offset = (element: typeof photo) => element.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m42);
    const photoStart = await offset(photo);
    await expect(tool.locator('svg')).toHaveCSS('animation-name', 'levitate');
    const toolStart = await offset(tool);
    await page.evaluate(() => window.scrollTo({ top: 550, behavior: 'instant' }));
    await expect.poll(() => offset(photo)).toBeGreaterThan(photoStart);
    await expect.poll(() => offset(tool)).toBeLessThan(toolStart);
    await page.locator('#maestro').scrollIntoViewIfNeeded();
    await page.screenshot({ path: test.info().outputPath('maestro.png') });
    await page.setViewportSize({ width: 1023, height: 900 });
    await expect(photo).toHaveCSS('transform', 'none');
    await page.setViewportSize({ width, height: 900 });
    await expect(photo).not.toHaveCSS('transform', 'none');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await expect(photo).toHaveCSS('transform', 'none');
    await expect(tool).toHaveCSS('transform', 'none');
    await expect(tool.locator('svg')).toHaveCSS('animation-name', 'none');
  });
}

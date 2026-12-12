import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

test('el menú abre, se cierra con Escape y devuelve el foco', async ({ page }) => {
  await page.goto('/');
  const toggle = page.locator('#menu-toggle');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#menu-movil')).toBeVisible();
  await expect(page.locator('main')).toHaveAttribute('inert', '');
  await page.keyboard.press('Escape');
  await expect(page.locator('#menu-movil')).toBeHidden();
  await expect(page.locator('main')).not.toHaveAttribute('inert', '');
  await expect(toggle).toBeFocused();
});
test('un enlace del menú lo cierra y la página vuelve a desplazarse', async ({ page }) => {
  await page.goto('/');
  await page.locator('#menu-toggle').click();
  await page.locator('#menu-movil a[href="#servicios"]').click();
  await expect(page.locator('#menu-movil')).toBeHidden();
  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');
  await expect(page).toHaveURL(/#servicios$/);
  const section = page.locator('#servicios');
  await expect.poll(async () => Math.abs((await section.boundingBox())!.y)).toBeLessThan(1);
  await expect.poll(() => section.locator('[data-services-track]').evaluate(el =>
    Math.abs(new DOMMatrix(getComputedStyle(el).transform).m41),
  )).toBeLessThan(1);
});
test('el menú abierto se desplaza en pantalla baja', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/');
  await page.locator('#menu-toggle').click();
  await page.mouse.move(400, 200);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => page.locator('#menu-movil').evaluate(e => e.scrollTop)).toBeGreaterThan(0);
});

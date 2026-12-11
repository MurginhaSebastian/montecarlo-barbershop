import { test, expect } from '@playwright/test';
import { business, hero, seo } from '../src/data/barberData';
import { buildWhatsAppUrl, bookingMessage } from '../src/lib/whatsapp';

test('la portada muestra el nombre y reserva por WhatsApp', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText(/montecarlo\s+barbershop/i);
  const cta = page.locator('#inicio').getByRole('link', { name: /reservar por whatsapp/i });
  expect(await cta.getAttribute('href')).toBe(buildWhatsAppUrl(business.whatsapp, bookingMessage(business.name)));
  await expect(cta).toHaveAttribute('target', '_blank');
  await expect(page.locator('#inicio').getByRole('link')).toHaveCount(1);
});
test('Tab llega primero al enlace "Saltar al contenido"', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
});
test('head con descripción, og:image y datos estructurados', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', seo.description);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\.(jpg|jpeg)$/);
  const ld = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText());
  expect(ld['@type']).toBe('HairSalon');
});


for (const [width, ratio] of [[390, 4 / 5], [1440, 16 / 9]]) {
  test(`la imagen de portada respeta su proporción a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const stage = page.locator('[data-hero-stage]');
    const bounds = await stage.boundingBox();
    expect(bounds!.width / bounds!.height).toBeCloseTo(ratio, 2);
    await expect(stage.locator('[data-hero-bg] img')).toHaveAttribute('alt', hero.photo.alt);
  });
}

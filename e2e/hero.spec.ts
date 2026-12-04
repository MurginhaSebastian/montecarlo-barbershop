import { test, expect } from '@playwright/test';
import { business, seo } from '../src/data/barberData';
import { buildWhatsAppUrl, bookingMessage } from '../src/lib/whatsapp';

test('la portada muestra el nombre y reserva por WhatsApp', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText(/montecarlo\s+barbershop/i);
  const cta = page.locator('#inicio').getByRole('link', { name: /reservar por whatsapp/i });
  expect(await cta.getAttribute('href')).toBe(buildWhatsAppUrl(business.whatsapp, bookingMessage(business.name)));
  await expect(cta).toHaveAttribute('target', '_blank');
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


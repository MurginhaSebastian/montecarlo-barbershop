import { test, expect } from '@playwright/test';
import { business, intro } from '../src/data/barberData';
import { buildWhatsAppUrl, bookingMessage } from '../src/lib/whatsapp';

test('presentación: collage, texto con reserva y cuatro cifras', async ({ page }) => {
  await page.goto('/');
  const s = page.locator('#nosotros');
  await expect(s.locator('h2')).toHaveText(intro.title);
  await expect(s.locator('[data-parallax] img')).toHaveCount(3);
  await s.locator('[data-counter]').last().scrollIntoViewIfNeeded();
  await expect(s.locator('[data-counter]')).toHaveText(['10', '15', '20', '450']);
  await expect(s.locator('.sr-only', { hasText: '450 Clientes al mes' })).toHaveCount(1);
  expect(await s.getByRole('link', { name: /reservar/i }).getAttribute('href'))
    .toBe(buildWhatsAppUrl(business.whatsapp, bookingMessage(business.name)));
});

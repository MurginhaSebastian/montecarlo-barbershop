import { test, expect } from '@playwright/test';
import { services, business } from '../src/data/barberData';
import { buildWhatsAppUrl, bookingMessage } from '../src/lib/whatsapp';
import { formatPrice } from '../src/lib/format';

test('8 servicios y cada uno reserva su servicio exacto', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#servicios [data-reveal]')).toHaveCount(8);
  for (const s of services) {
    const link = page.locator(`#servicios [data-service-booking="${s.id}"]`);
    expect(await link.getAttribute('href')).toBe(buildWhatsAppUrl(business.whatsapp, bookingMessage(business.name, s)));
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('aria-label', `Reservar ${s.name} por WhatsApp`);
    await expect(page.locator('#servicios')).toContainText(formatPrice(s.price));
  }
});

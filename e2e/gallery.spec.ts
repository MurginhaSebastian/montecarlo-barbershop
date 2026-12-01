import { test, expect } from '@playwright/test';
import { business } from '../src/data/barberData';

test('galería de 6 fotos con Instagram y reserva', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#galeria [data-reveal] img')).toHaveCount(6);
  await expect(page.locator('#galeria').getByRole('link', { name: /instagram/i })).toHaveAttribute('href', business.social.instagram);
  await expect(page.locator('#galeria').getByRole('link', { name: /reservar cita/i })).toHaveCount(1);
});

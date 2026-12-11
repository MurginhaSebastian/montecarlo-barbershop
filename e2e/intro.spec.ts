import { test, expect } from '@playwright/test';
import { business, intro } from '../src/data/barberData';
import { buildWhatsAppUrl, bookingMessage } from '../src/lib/whatsapp';

test('presentación: collage, texto con reserva y cuatro cifras', async ({ page }) => {
  await page.goto('/');
  const s = page.locator('#nosotros');
  await expect(s.locator('h2')).toHaveText(intro.title);
  await expect(s.locator('[data-parallax] img')).toHaveCount(3);
  const collage = s.locator('[data-intro-collage]');
  expect(await collage.locator('img').evaluateAll(images => images.map(image => image.getAttribute('alt'))))
    .toEqual([...intro.collage, intro.side].map(photo => photo.alt));
  await s.locator('[data-counter]').last().scrollIntoViewIfNeeded();
  await expect(s.locator('[data-counter]')).toHaveText(['10', '15', '20', '450']);
  await expect(s.locator('.sr-only', { hasText: '450 Clientes al mes' })).toHaveCount(1);
  expect(await s.getByRole('link', { name: /reservar/i }).getAttribute('href'))
    .toBe(buildWhatsAppUrl(business.whatsapp, bookingMessage(business.name)));
});

test('las capas del collage se desplazan en direcciones opuestas', async ({ page }) => {
  await page.goto('/#nosotros');
  const collage = page.locator('[data-intro-collage]');
  const offsets = () => collage.locator('[data-parallax]').evaluateAll(layers =>
    layers.map(layer => new DOMMatrix(getComputedStyle(layer).transform).m42));
  await expect.poll(async () => (await offsets())[0]).not.toBe(0);
  const end = await collage.evaluate(el => el.getBoundingClientRect().bottom + scrollY - innerHeight / 4);
  await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), Math.ceil(end));
  await expect.poll(async () => {
    const [lead, detail, ritual] = await offsets();
    return lead < 0 && detail > 0 && ritual < lead;
  }).toBe(true);
});

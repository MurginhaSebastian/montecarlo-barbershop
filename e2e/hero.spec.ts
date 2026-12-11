import { test, expect } from '@playwright/test';
import { business, hero, seo } from '../src/data/barberData';
import { buildWhatsAppUrl, bookingMessage } from '../src/lib/whatsapp';
import { HERO_FRAME_COUNT } from '../src/scripts/hero-sequence';

test('la portada muestra el nombre y reserva por WhatsApp', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText(/montecarlo\s+barbershop/i);
  const cta = page.locator('#inicio').getByRole('link', { name: /reservar por whatsapp/i });
  expect(await cta.getAttribute('href')).toBe(buildWhatsAppUrl(business.whatsapp, bookingMessage(business.name)));
  await expect(cta).toHaveAttribute('target', '_blank');
  await expect(page.locator('#inicio').getByRole('link')).toHaveCount(1);
  const headerCta = page.locator('header').getByRole('link', { name: /agendar cita/i });
  await expect(headerCta).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(headerCta).toHaveCSS('border-top-width', '1px');
  await expect(headerCta).toHaveCSS('border-top-color', 'rgb(10, 25, 47)');
  await expect(cta).toHaveCSS('background-color', 'rgb(200, 16, 46)');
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

test('el zoom de la foto y el parallax del texto siguen el scroll del Hero', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('[data-hero-stage]');
  await expect(stage).toHaveCSS('opacity', '1');
  await expect(stage).toHaveCSS('transform', 'none');
  const scale = () => page.locator('[data-hero-bg]').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).a);
  const textOffset = () => page.locator('[data-hero-copy]').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m42);
  expect(await scale()).toBeCloseTo(1, 3);
  expect(await textOffset()).toBeCloseTo(0, 2);

  const end = await page.locator('#inicio').evaluate(el => el.getBoundingClientRect().bottom + scrollY - innerHeight * 0.3);
  await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), end / 2);
  await expect.poll(scale).toBeCloseTo(1.06, 2);
  await expect.poll(textOffset).toBeCloseTo(-10, 0);

  await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), Math.ceil(end));
  await expect.poll(scale).toBeCloseTo(1.12, 3);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(scale).toBeCloseTo(1, 3);
  await expect.poll(textOffset).toBeCloseTo(0, 2);
});

for (const { width, reducedMotion } of [
  { width: 767, reducedMotion: 'no-preference' },
  { width: 1440, reducedMotion: 'reduce' },
] as const) {
  test(`el Hero permanece estático a ${width}px con movimiento ${reducedMotion}`, async ({ page }) => {
    const frameRequests: string[] = [];
    page.on('request', request => {
      if (request.url().includes('/hero-frames/')) frameRequests.push(request.url());
    });
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion });
    await page.goto('/');
    await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'instant' }));
    for (const el of await page.locator('#inicio :is([data-hero-line], [data-hero-stage], [data-hero-bg], [data-hero-copy])').all()) {
      await expect(el).toHaveCSS('opacity', '1');
      await expect(el).toHaveCSS('transform', 'none');
    }
    await expect(page.locator('[data-hero-frames]')).toBeHidden();
    expect(frameRequests).toHaveLength(0);
  });
}

test.describe('Hero sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('el título, la foto y la reserva están disponibles', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-hero-line]')).toHaveCSS('opacity', '1');
    await expect(page.locator('[data-hero-stage] img')).toBeVisible();
    await expect(page.locator('[data-hero-frames]')).toHaveCSS('opacity', '0');
    await expect(page.locator('#inicio').getByRole('link', { name: /reservar por whatsapp/i })).toBeVisible();
  });
});

test('la silla avanza al último cuadro con el escenario fijado y vuelve al inicio', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('[data-hero-frames]');
  await expect(canvas).toHaveAttribute('data-hero-ready', '');
  await expect(page.locator('[data-hero-stage]')).toHaveCSS('transform', 'none');
  const pixelData = () => canvas.evaluate(el => (el as HTMLCanvasElement).toDataURL());
  const initial = await pixelData();
  const geometry = await canvas.evaluate(el => {
    const header = document.querySelector('header')!.offsetHeight;
    const stage = el.getBoundingClientRect();
    return { header, start: stage.top - header, height: innerHeight };
  });
  const scrollTo = (top: number) => page.evaluate(value => window.scrollTo({ top: value, behavior: 'instant' }), top);
  await scrollTo(geometry.start + 0.6 * geometry.height);
  await expect.poll(async () => (await canvas.boundingBox())!.y).toBeCloseTo(geometry.header, 0);
  await expect.poll(pixelData).not.toBe(initial);

  const finalFrame = await page.evaluate(async index => {
    const number = String(index).padStart(4, '0');
    const bitmap = await createImageBitmap(await (await fetch(`/hero-frames/frame-${number}.webp`)).blob());
    const reference = document.createElement('canvas');
    reference.width = bitmap.width;
    reference.height = bitmap.height;
    reference.getContext('2d', { alpha: false })!.drawImage(bitmap, 0, 0);
    bitmap.close();
    return reference.toDataURL();
  }, HERO_FRAME_COUNT);
  await scrollTo(Math.ceil(geometry.start + 1.2 * geometry.height));
  await expect.poll(async () => (await pixelData()) === finalFrame).toBe(true);
  await scrollTo(0);
  await expect.poll(async () => (await pixelData()) === initial).toBe(true);
});

test('si falla el primer cuadro, la foto del Hero sigue disponible y el escenario se libera', async ({ page }) => {
  await page.route('**/hero-frames/frame-0001.webp', route => route.fulfill({ status: 404 }));
  await page.goto('/');
  await expect(page.locator('[data-hero-stage] img')).toBeVisible();
  await expect(page.locator('[data-hero-frames]')).toHaveCSS('opacity', '0');
  await expect(page.locator('[data-hero-pin]').locator('..')).not.toHaveClass(/pin-spacer/);
});

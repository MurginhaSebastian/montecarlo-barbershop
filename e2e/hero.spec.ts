import { test, expect } from '@playwright/test';
import { business, hero, seo } from '../src/data/barberData';
import { buildWhatsAppUrl, bookingMessage } from '../src/lib/whatsapp';
import { HERO_FRAME_COUNT } from '../src/scripts/hero-sequence';

test('la portada muestra el nombre y reserva por WhatsApp', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toHaveText(/montecarlo\s+barbershop/i);
  await expect(page.locator('#inicio').getByText(hero.byline, { exact: true })).toBeVisible();
  const cta = page.locator('#inicio').getByRole('link', { name: /reservar por whatsapp/i });
  expect(await cta.getAttribute('href')).toBe(buildWhatsAppUrl(business.whatsapp, bookingMessage(business.name)));
  await expect(cta).toHaveAttribute('target', '_blank');
  await expect(page.locator('#inicio').getByRole('link')).toHaveCount(1);
  const headerCta = page.locator('header').getByRole('link', { name: /agendar cita/i });
  await expect(headerCta).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(headerCta).toHaveCSS('border-top-width', '1px');
  await expect(headerCta).toHaveCSS('border-top-color', 'rgb(255, 255, 255)');
  await expect(cta).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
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


for (const width of [390, 1440]) {
  test(`la escena y la foto cubren la pantalla a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const stage = page.locator('[data-hero-stage]');
    const bounds = await stage.boundingBox();
    expect(bounds).toEqual({ x: 0, y: 0, width, height: 900 });
    const photo = stage.locator('[data-hero-bg] img');
    await expect(photo).toHaveAttribute('alt', hero.photo.alt);
    await expect(photo).toHaveCSS('object-fit', 'cover');
  });
}

test('la cabecera se oscurece al salir del Hero y recupera su transparencia al volver', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('[data-site-header]');
  const backdrop = header.locator('[data-nav-backdrop]');
  await expect(backdrop).toHaveCSS('opacity', '0');
  await page.evaluate(() => {
    const next = document.getElementById('nosotros')!;
    window.scrollTo({ top: next.getBoundingClientRect().top + scrollY, behavior: 'instant' });
  });
  await expect(backdrop).toHaveCSS('opacity', '1');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(backdrop).toHaveCSS('opacity', '0');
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
    await expect(page.locator('[data-nav-backdrop]')).toHaveCSS('opacity', '1');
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
  const distance = await page.evaluate(() => innerHeight * 1.5);
  const scrollTo = (top: number) => page.evaluate(value => window.scrollTo({ top: value, behavior: 'instant' }), top);
  const copy = page.locator('[data-hero-copy]');
  const textMotion = () => copy.evaluate(el => {
    const style = getComputedStyle(el);
    const matrix = new DOMMatrix(style.transform);
    return { opacity: Number(style.opacity), scale: matrix.a, y: matrix.m42 };
  });
  await scrollTo(distance / 4);
  await expect.poll(async () => (await canvas.boundingBox())!.y).toBeCloseTo(0, 0);
  await expect(canvas).toHaveCSS('object-fit', 'cover');
  await expect(page.locator('[data-nav-backdrop]')).toHaveCSS('opacity', '0');
  await expect.poll(pixelData).not.toBe(initial);
  await expect.poll(async () => (await textMotion()).opacity).toBeCloseTo(0.5, 1);
  await scrollTo(Math.ceil(distance / 2));
  await expect(copy).toHaveCSS('opacity', '0');
  expect((await textMotion()).scale).toBeCloseTo(0.97, 2);
  expect((await textMotion()).y).toBeCloseTo(-30, 0);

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
  await scrollTo(Math.ceil(distance));
  await expect.poll(async () => (await pixelData()) === finalFrame).toBe(true);
  await scrollTo(0);
  await expect.poll(async () => (await pixelData()) === initial).toBe(true);
  await expect(copy).toHaveCSS('opacity', '1');
});

test('si falla el primer cuadro, la foto del Hero sigue disponible y el escenario se libera', async ({ page }) => {
  await page.route('**/hero-frames/frame-0001.webp', route => route.fulfill({ status: 404 }));
  await page.goto('/');
  await expect(page.locator('[data-hero-stage] img')).toBeVisible();
  await expect(page.locator('[data-hero-frames]')).toHaveCSS('opacity', '0');
  await expect(page.locator('[data-hero-pin]').locator('..')).not.toHaveClass(/pin-spacer/);
});

test('activar movimiento reducido durante la secuencia restaura el título y libera el Hero', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-hero-frames]')).toHaveAttribute('data-hero-ready', '');
  await page.evaluate(() => window.scrollTo({ top: innerHeight, behavior: 'instant' }));
  const copy = page.locator('[data-hero-copy]');
  await expect(copy).toHaveCSS('opacity', '0');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(copy).toHaveCSS('opacity', '1');
  await expect.poll(() => copy.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).isIdentity)).toBe(true);
  await expect(page.locator('[data-hero-pin]').locator('..')).not.toHaveClass(/pin-spacer/);
  await expect(page.locator('[data-hero-frames]')).toBeHidden();
});

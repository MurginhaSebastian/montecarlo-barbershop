import { test, expect } from '@playwright/test';
import { services, business } from '../src/data/barberData';
import { buildWhatsAppUrl, bookingMessage } from '../src/lib/whatsapp';
test('los diez servicios muestran foto, nombre y reserva', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('#servicios [data-service-card]');
  await expect(cards).toHaveCount(10);
  for (const s of services) {
    const card = cards.filter({ has: page.locator(`[data-service-booking="${s.id}"]`) });
    const link = card.getByRole('link', { name: `Reservar ${s.name} por WhatsApp` });
    expect(await link.getAttribute('href')).toBe(buildWhatsAppUrl(business.whatsapp, bookingMessage(business.name, s)));
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(card.getByRole('heading')).toHaveText(s.name);
    await expect(card).toHaveText(`${s.name} Reservar`, { useInnerText: true, ignoreCase: true });
    await expect(card).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(card).toHaveCSS('border-top-width', '0px');
    await expect(card.locator('img')).toHaveAttribute('alt', s.photo.alt);
  }
  await expect(page.locator('#servicios [data-services-position], #servicios [data-services-category]')).toHaveCount(0);
});

for (const { width, height, folder } of [
  { width: 1440, height: 900, folder: 'services-frames' },
  { width: 390, height: 844, folder: 'services-frames-mobile' },
]) {
  test(`el video y las cartas recorren juntos Servicios a ${width}px`, async ({ page }) => {
    const requests: string[] = [];
    page.on('request', request => {
      const path = new URL(request.url()).pathname;
      if (/^\/services-frames(?:-mobile)?\//.test(path)) requests.push(path);
    });
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const section = page.locator('#servicios');
    await expect(section).toHaveAttribute('data-services-pinned', '');
    expect(requests).toHaveLength(0);

    const { start, distance, travel } = await section.evaluate(el => {
      const viewport = el.querySelector('[data-services-viewport]')!;
      const track = el.querySelector('[data-services-track]')!;
      const travel = track.scrollWidth - viewport.clientWidth;
      return { start: Math.ceil(el.getBoundingClientRect().top + scrollY), distance: Math.max(travel * 1.35, innerHeight * 3.5), travel };
    });
    const seek = (position: number) => page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), Math.ceil(start + position * distance));
    await seek(0);
    const canvas = section.locator('[data-services-frames]');
    await expect(canvas).toHaveAttribute('data-services-ready', '');
    const photo = section.locator('[data-service-card] img').first();
    const box = (await photo.boundingBox())!;
    expect(box.width).toBeCloseTo(width < 768 ? 240 : 300, 1);
    expect(box.width / box.height).toBeCloseTo(3 / 4);
    expect(requests[0]).toBe(`/${folder}/frame-0001.webp`);
    expect(requests.every(path => path.startsWith(`/${folder}/`))).toBe(true);
    const pixels = () => canvas.evaluate(el => {
      const sample = document.createElement('canvas');
      sample.width = 48;
      sample.height = 27;
      sample.getContext('2d')!.drawImage(el as HTMLCanvasElement, 0, 0, sample.width, sample.height);
      return sample.toDataURL();
    });
    const trackOffset = () => section.locator('[data-services-track]').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m41);
    const initial = await pixels();
    await seek(0.9);
    await expect.poll(async () => Math.abs(await trackOffset() + travel * 0.9)).toBeLessThan(5);
    await expect.poll(async () => (await section.boundingBox())!.y).toBeCloseTo(0, 0);
    await expect.poll(pixels).not.toBe(initial);

    await seek(1);
    await expect.poll(async () => Math.abs(await trackOffset() + travel)).toBeLessThan(2);
    await expect.poll(() => requests.includes(`/${folder}/frame-0110.webp`)).toBe(true);
    const last = section.locator('[data-service-card]').last();
    await expect.poll(async () => {
      const bounds = (await last.boundingBox())!;
      return bounds.x >= -1 && bounds.x + bounds.width <= width + 1;
    }).toBe(true);
  });
}

test('el foco de una reserva fuera de cuadro trae la carta a la vista', async ({ page }) => {
  await page.goto('/#servicios');
  const section = page.locator('#servicios');
  const last = section.locator('[data-service-booking]').last();
  await last.focus();
  await expect(last).toBeFocused();
  await expect(last).toBeInViewport();
});

for (const fallback of ['movimiento reducido', 'sin JavaScript']) {
  test.describe(fallback, () => {
    test.use(fallback === 'sin JavaScript' ? { javaScriptEnabled: false } : { reducedMotion: 'reduce' });

    test('el catálogo se puede desplazar horizontalmente sobre el fondo estático', async ({ page }) => {
      const requests: string[] = [];
      page.on('request', request => {
        if (/\/services-frames(?:-mobile)?\//.test(request.url())) requests.push(request.url());
      });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/#servicios');
      const section = page.locator('#servicios');
      await expect(section).not.toHaveAttribute('data-services-pinned', '');
      await expect(section.locator('[data-services-frames]')).toHaveCSS('opacity', '0');
      const viewport = section.locator('[data-services-viewport]');
      await expect(viewport).toHaveCSS('overflow-x', 'auto');
      await viewport.evaluate(el => el.scrollTo({ left: el.scrollWidth, behavior: 'instant' }));
      await expect(section.locator('[data-service-booking]').last()).toBeInViewport();
      expect(requests).toHaveLength(0);
    });
  });
}

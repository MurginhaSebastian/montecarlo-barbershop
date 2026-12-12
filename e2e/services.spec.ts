import { test, expect, type Locator, type Page } from '@playwright/test';
import { services, business } from '../src/data/barberData';
import { buildWhatsAppUrl, bookingMessage } from '../src/lib/whatsapp';

test.use({ deviceScaleFactor: 2 });

function watchFrameSource(page: Page, disableBitmap = false) {
  return page.addInitScript(withoutBitmap => {
    if (withoutBitmap) Object.defineProperty(window, 'createImageBitmap', { value: undefined });
    const drawImage = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (image: CanvasImageSource, ...coordinates: number[]) {
      if (this.canvas.hasAttribute('data-services-frames') && !this.canvas.dataset.testFrameSource) {
        this.canvas.dataset.testFrameSource = image instanceof HTMLImageElement ? 'image' : 'bitmap';
      }
      Reflect.apply(drawImage, this, [image, ...coordinates]);
    };
  }, disableBitmap);
}

function pixels(canvas: Locator, frame?: string) {
  return canvas.evaluate(async (el, asset) => {
    const source = el as HTMLCanvasElement;
    const sample = document.createElement('canvas');
    sample.width = 48;
    sample.height = 27;
    let image = source;
    if (asset) {
      const bitmap = await createImageBitmap(await (await fetch(asset)).blob());
      const full = document.createElement('canvas');
      full.width = source.width;
      full.height = source.height;
      const scale = Math.max(full.width / bitmap.width, full.height / bitmap.height);
      const width = bitmap.width * scale;
      const height = bitmap.height * scale;
      full.getContext('2d', { alpha: false })!
        .drawImage(bitmap, (full.width - width) / 2, (full.height - height) / 2, width, height);
      bitmap.close();
      image = full;
    }
    sample.getContext('2d')!.drawImage(image, 0, 0, sample.width, sample.height);
    return sample.toDataURL();
  }, frame);
}

test('los ocho servicios muestran foto, nombre y reserva', async ({ page }) => {
  await page.goto('/');
  const cards = page.locator('#servicios [data-service-card]');
  await expect(cards).toHaveCount(8);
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
    await watchFrameSource(page);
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
    await expect(canvas).toHaveAttribute('data-test-frame-source', 'bitmap');
    const bufferWidth = Math.min(width, 1280);
    await expect(canvas).toHaveAttribute('width', String(bufferWidth));
    await expect(canvas).toHaveAttribute('height', String(Math.round(height * bufferWidth / width)));
    await expect(section.locator('[data-services-track]')).toHaveCSS('will-change', 'transform');
    const photo = section.locator('[data-service-card] img').first();
    const box = (await photo.boundingBox())!;
    expect(box.width).toBeCloseTo(width < 768 ? 240 : 300, 1);
    expect(box.width / box.height).toBeCloseTo(3 / 4);
    expect(requests[0]).toBe(`/${folder}/frame-0001.webp`);
    expect(requests.every(path => path.startsWith(`/${folder}/`))).toBe(true);
    const trackOffset = () => section.locator('[data-services-track]').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).m41);
    const initial = await pixels(canvas);
    await seek(0.9);
    await expect.poll(async () => Math.abs(await trackOffset() + travel * 0.9)).toBeLessThan(5);
    await expect.poll(async () => (await section.boundingBox())!.y).toBeCloseTo(0, 0);
    await expect.poll(() => pixels(canvas)).not.toBe(initial);

    await seek(1);
    await expect.poll(async () => Math.abs(await trackOffset() + travel)).toBeLessThan(2);
    await expect.poll(() => requests.includes(`/${folder}/frame-0237.webp`)).toBe(true);
    const last = section.locator('[data-service-card]').last();
    await expect.poll(async () => {
      const bounds = (await last.boundingBox())!;
      return bounds.x >= -1 && bounds.x + bounds.width <= width + 1;
    }).toBe(true);
  });
}

test('los fotogramas clave cubren retrasos durante la descarga de Servicios', async ({ page }) => {
  let resume!: () => void;
  const paused = new Promise<void>(resolve => { resume = resolve; });
  await page.route('**/services-frames/frame-*.webp', async route => {
    const index = Number(new URL(route.request().url()).pathname.match(/frame-(\d+)\.webp$/)?.[1]);
    if ((index - 1) % 6 !== 0 && index !== 237) await paused;
    await route.continue();
  });
  const section = page.locator('#servicios');
  const canvas = section.locator('[data-services-frames]');
  try {
    await page.goto('/#servicios');
    await expect(canvas).toHaveAttribute('data-services-ready', '');
    await expect.poll(async () => Math.abs((await section.boundingBox())!.y)).toBeLessThan(1);
    const nearest = await pixels(canvas, '/services-frames/frame-0121.webp');
    await section.evaluate(section => {
      const start = section.parentElement!.getBoundingClientRect().top + scrollY;
      const track = section.querySelector('[data-services-track]')!;
      const viewport = section.querySelector('[data-services-viewport]')!;
      const travel = track.scrollWidth - viewport.clientWidth;
      const distance = Math.max(travel * 1.35, innerHeight * 3.5);
      window.scrollTo({ top: Math.round(start + distance * 121 / 236), behavior: 'instant' });
    });
    await expect.poll(async () => (await pixels(canvas)) === nearest).toBe(true);
  } finally {
    resume();
  }
  const exact = await pixels(canvas, '/services-frames/frame-0122.webp');
  await expect.poll(async () => (await pixels(canvas)) === exact).toBe(true);
});

test('Servicios dibuja con imágenes cuando createImageBitmap no está disponible', async ({ page }) => {
  await watchFrameSource(page, true);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#servicios');
  const canvas = page.locator('[data-services-frames]');
  await expect(canvas).toHaveAttribute('data-services-ready', '');
  await expect(canvas).toHaveAttribute('data-test-frame-source', 'image');
});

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

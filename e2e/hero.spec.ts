import { test, expect, type Locator } from '@playwright/test';
import { business, hero, seo } from '../src/data/barberData';
import { buildWhatsAppUrl, bookingMessage } from '../src/lib/whatsapp';
import { HERO_FRAME_COUNT, HERO_MOBILE_FRAME_COUNT } from '../src/scripts/hero-sequence';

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

test('el título entra antes que el descriptor, la firma y la reserva', async ({ page }) => {
  const start = new Date('2026-12-11T12:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await page.goto('/');
  const positions = page.locator('[data-hero-enter]');
  await page.clock.runFor(300);
  const opacities = await positions.evaluateAll(elements => elements.map(el => Number(getComputedStyle(el).opacity)));
  expect(opacities[0]).toBeGreaterThan(opacities[1]);
  expect(opacities[1]).toBeGreaterThan(0);
  expect(opacities.slice(2)).toEqual([0, 0]);
  await page.clock.runFor(2000);
  for (const element of await positions.all()) await expect(element).toHaveCSS('opacity', '1');
});

for (const width of [390, 1440]) {
  test(`el Hero permanece estático a ${width}px con movimiento reducido`, async ({ page }) => {
    const frameRequests: string[] = [];
    page.on('request', request => {
      if (/\/hero-frames(?:-mobile)?\//.test(request.url())) frameRequests.push(request.url());
    });
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'instant' }));
    for (const el of await page.locator('#inicio :is([data-hero-enter], [data-hero-stage], [data-hero-bg], [data-hero-copy])').all()) {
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

function renderedPixels(canvas: Locator) {
  return canvas.evaluate(el => (el as HTMLCanvasElement).toDataURL());
}

async function referencePixels(canvas: Locator, frame: string) {
  return canvas.evaluate(async (el, asset) => {
    const image = new Image();
    image.src = asset;
    await image.decode();
    const reference = document.createElement('canvas');
    reference.width = (el as HTMLCanvasElement).width;
    reference.height = (el as HTMLCanvasElement).height;
    const scale = Math.max(reference.width / image.naturalWidth, reference.height / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    reference.getContext('2d', { alpha: false })!
      .drawImage(image, (reference.width - width) / 2, (reference.height - height) / 2, width, height);
    return reference.toDataURL();
  }, frame);
}

test('la silla avanza al último cuadro con el escenario fijado y vuelve al inicio', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('[data-hero-frames]');
  await expect(canvas).toHaveAttribute('data-hero-ready', '');
  await expect(page.locator('[data-hero-stage]')).toHaveCSS('transform', 'none');
  const pixelData = () => renderedPixels(canvas);
  const initial = await pixelData();
  const distance = await page.evaluate(() => innerHeight * 3.4);
  const scrollTo = (top: number) => page.evaluate(value => window.scrollTo({ top: value, behavior: 'instant' }), top);
  const copy = page.locator('[data-hero-copy]');
  const textMotion = () => copy.evaluate(el => {
    const style = getComputedStyle(el);
    const matrix = new DOMMatrix(style.transform);
    return { opacity: Number(style.opacity), y: matrix.m42 };
  });
  await scrollTo(distance * 0.10);
  await expect.poll(async () => (await canvas.boundingBox())!.y).toBeCloseTo(0, 0);
  await expect(canvas).toHaveCSS('object-fit', 'cover');
  await expect(page.locator('[data-nav-backdrop]')).toHaveCSS('opacity', '0');
  await expect.poll(pixelData).not.toBe(initial);
  await expect(copy).toHaveCSS('opacity', '1');
  await scrollTo(distance * 0.31);
  await expect.poll(async () => (await textMotion()).opacity).toBeCloseTo(0.5, 1);
  await scrollTo(Math.ceil(distance / 2));
  await expect(copy).toHaveCSS('opacity', '0');
  expect((await textMotion()).y).toBeCloseTo(-28, 0);

  const finalFrame = await referencePixels(canvas, `/hero-frames/frame-${String(HERO_FRAME_COUNT).padStart(4, '0')}.webp`);
  await scrollTo(Math.ceil(distance));
  await expect.poll(async () => (await pixelData()) === finalFrame).toBe(true);
  await scrollTo(0);
  await expect.poll(async () => (await pixelData()) === initial).toBe(true);
  await expect(copy).toHaveCSS('opacity', '1');
});

test.describe('secuencia táctil', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });

  test('carga los cuadros ligeros y conserva la escena al girar el móvil', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', request => {
      const path = new URL(request.url()).pathname;
      if (/\/hero-frames(?:-mobile)?\//.test(path)) requests.push(path);
    });
    await page.goto('/');
    const canvas = page.locator('[data-hero-frames]');
    await expect(canvas).toHaveAttribute('data-hero-ready', '');
    await expect(canvas).toHaveAttribute('width', '780');
    await expect(canvas).toHaveAttribute('height', '1688');
    await expect(page.locator('[data-hero-stage]')).toHaveCSS('transform', 'none');
    expect(requests[0]).toBe('/hero-frames-mobile/frame-0001.webp');
    expect(requests.every(path => path.startsWith('/hero-frames-mobile/'))).toBe(true);
    expect(await renderedPixels(canvas)).toBe(await referencePixels(canvas, '/hero-frames-mobile/frame-0001.webp'));

    const position = 0.6;
    const mobileFrame = 1 + Math.round(position * (HERO_MOBILE_FRAME_COUNT - 1));
    const middle = await referencePixels(canvas, `/hero-frames-mobile/frame-${String(mobileFrame).padStart(4, '0')}.webp`);
    await page.evaluate(progress => window.scrollTo({ top: Math.round(innerHeight * 2.4 * progress), behavior: 'instant' }), position);
    await expect.poll(async () => (await renderedPixels(canvas)) === middle).toBe(true);

    await page.setViewportSize({ width: 844, height: 390 });
    await expect(canvas).toHaveAttribute('width', '1688');
    await expect(canvas).toHaveAttribute('height', '780');
    const desktopFrame = 1 + Math.round(position * (HERO_FRAME_COUNT - 1));
    const rotated = await referencePixels(canvas, `/hero-frames/frame-${String(desktopFrame).padStart(4, '0')}.webp`);
    await expect.poll(async () => (await renderedPixels(canvas)) === rotated).toBe(true);
    await expect.poll(() => page.evaluate(progress => Math.abs(scrollY - innerHeight * 3.4 * progress), position)).toBeLessThan(2);
    await expect.poll(async () => (await canvas.boundingBox())!.y).toBeCloseTo(0, 0);
    await expect(page.locator('[data-hero-copy]')).toHaveCSS('opacity', '0');
  });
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
  await page.evaluate(() => window.scrollTo({ top: innerHeight * 2, behavior: 'instant' }));
  const copy = page.locator('[data-hero-copy]');
  await expect(copy).toHaveCSS('opacity', '0');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(copy).toHaveCSS('opacity', '1');
  await expect.poll(() => copy.evaluate(el => new DOMMatrix(getComputedStyle(el).transform).isIdentity)).toBe(true);
  await expect(page.locator('[data-hero-pin]').locator('..')).not.toHaveClass(/pin-spacer/);
  await expect(page.locator('[data-hero-frames]')).toBeHidden();
});

test('al recargar o volver arriba se muestra el primer cuadro y el título completo', async ({ page }) => {
  await page.goto('/');
  const canvas = page.locator('[data-hero-frames]');
  const copy = page.locator('[data-hero-copy]');
  await expect(canvas).toHaveAttribute('data-hero-ready', '');
  const firstFrame = await referencePixels(canvas, '/hero-frames/frame-0001.webp');
  const checkStart = async () => {
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await expect(canvas).toHaveAttribute('data-hero-ready', '');
    await expect.poll(async () => (await renderedPixels(canvas)) === firstFrame).toBe(true);
    await expect(copy).toHaveCSS('opacity', '1');
    for (const line of await copy.locator('[data-hero-enter]').all()) {
      await expect(line).toHaveCSS('opacity', '1');
    }
  };
  const scrollIntoSequence = async () => {
    await page.evaluate(() => window.scrollTo({ top: innerHeight * 2, behavior: 'instant' }));
    await expect(copy).toHaveCSS('opacity', '0');
  };
  await scrollIntoSequence();
  await page.reload();
  expect(await page.evaluate(() => history.scrollRestoration)).toBe('manual');
  await checkStart();

  await page.getByRole('link', { name: 'Volver arriba' }).click();
  await expect(page).toHaveURL(/#inicio$/);
  await checkStart();
  await scrollIntoSequence();
  await page.reload();
  await checkStart();
});

test('durante una descarga lenta el Hero pinta el cuadro clave disponible y luego el exacto', async ({ page }) => {
  let releaseFrames!: () => void;
  const heldFrames = new Promise<void>(resolve => { releaseFrames = resolve; });
  await page.route('**/hero-frames/frame-*.webp', async route => {
    const index = Number(new URL(route.request().url()).pathname.match(/frame-(\d+)\.webp$/)?.[1]);
    if ((index - 1) % 4 !== 0 && index !== HERO_FRAME_COUNT) await heldFrames;
    await route.continue();
  });
  const canvas = page.locator('[data-hero-frames]');
  try {
    await page.goto('/');
    await expect(canvas).toHaveAttribute('data-hero-ready', '');
    const nearest = await referencePixels(canvas, '/hero-frames/frame-0061.webp');
    await page.evaluate(progress => {
      window.scrollTo({ top: Math.round(innerHeight * 3.4 * progress), behavior: 'instant' });
    }, 59 / (HERO_FRAME_COUNT - 1));
    await expect.poll(async () => (await renderedPixels(canvas)) === nearest).toBe(true);
  } finally {
    releaseFrames();
  }
  const exact = await referencePixels(canvas, '/hero-frames/frame-0060.webp');
  await expect.poll(async () => (await renderedPixels(canvas)) === exact).toBe(true);
});

import { test, expect } from '@playwright/test';
import { scrollThrough } from './helpers';

const OCULTABLES = ['[data-reveal]', '[data-hero-line]', '[data-hero-fade]', '[data-nav-item]'];

test('con movimiento reducido todo queda visible y las cifras en su valor final', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await scrollThrough(page);
  for (const sel of OCULTABLES) for (const el of await page.locator(sel).all()) await expect(el).toHaveCSS('opacity', '1');
  await expect(page.locator('[data-counter]')).toHaveText(['10', '15', '20', '450']);
});
test('con movimiento normal nada queda oculto tras recorrer la página', async ({ page }) => {
  await page.goto('/');
  await scrollThrough(page);
  await page.waitForTimeout(2500);
  for (const sel of OCULTABLES) for (const el of await page.locator(sel).all()) await expect(el).toHaveCSS('opacity', '1');
  await expect(page.locator('[data-counter]').last()).toHaveText('450');
});
test('el contador arranca en 0 antes de verse (la animación existe)', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-counter]').last()).toHaveText('0');
});
test('el enlace a Servicios aterriza en la primera carta desde arriba y desde el pie', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#servicios');
  const link = page.locator('#nav-principal a[href="#servicios"]');
  const trackOffset = () => section.locator('[data-services-track]')
    .evaluate(el => Math.abs(new DOMMatrix(getComputedStyle(el).transform).m41));
  const checkStart = async () => {
    await expect(page).toHaveURL(/#servicios$/);
    await expect(section).toHaveAttribute('data-services-pinned', '');
    await expect.poll(async () => Math.abs((await section.boundingBox())!.y)).toBeLessThan(1);
    await expect.poll(trackOffset).toBeLessThan(1);
    await expect(page.locator('html')).not.toHaveClass(/\blenis-scrolling\b/);
  };
  await link.click();
  await checkStart();
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect.poll(trackOffset).toBeGreaterThan(100);
  await link.click();
  await checkStart();

  await page.mouse.move(720, 450);
  await page.mouse.wheel(0, 900);
  await expect.poll(trackOffset).toBeGreaterThan(100);
  await page.reload();
  await checkStart();
});
test('en pantallas táctiles no hay efecto magnético', async ({ browser }) => {
  const ctx = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await page.goto('/');
  const btn = page.locator('#inicio [data-magnetic]').first();
  const box = (await btn.boundingBox())!;
  await page.mouse.move(box.x + box.width - 4, box.y + 4);
  await page.waitForTimeout(500);
  await expect(btn).toHaveCSS('transform', 'none');
  await ctx.close();
});

test('al cargar con ancla (#contacto) los reveals ya pasados quedan visibles', async ({ page }) => {
  await page.goto('/#contacto');
  await page.waitForTimeout(2000);
  for (const el of await page.locator('#galeria [data-reveal]').all()) await expect(el).toHaveCSS('opacity', '1');
});
test('con puntero fino el botón del hero se mueve hacia el cursor y vuelve a reposo', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(3500);
  const btn = page.locator('#inicio [data-magnetic]').first();
  const box = (await btn.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.move(box.x + box.width - 3, box.y + 3, { steps: 5 });
  await expect.poll(() => btn.evaluate(e => getComputedStyle(e).transform), { timeout: 800 }).not.toBe('none');
  await page.mouse.move(5, 5, { steps: 5 });
  await expect.poll(() => btn.evaluate(e => getComputedStyle(e).transform), { timeout: 1000 }).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
});

test('un ancla inválida o mal codificada no lanza errores', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  for (const hash of ['#1a', '#%']) {
    await page.goto('about:blank'); // evita la navegación solo de hash, que no recarga
    await page.goto('/' + hash);
    await page.waitForTimeout(800);
  }
  expect(errors).toEqual([]);
});

test('los enlaces de reserva del catálogo están en el árbol de accesibilidad desde la carga', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#servicios').getByRole('link', { name: /por WhatsApp$/ })).toHaveCount(8);
});
test('Tab desde el CTA de Intro llega al primer enlace de reserva', async ({ page }) => {
  await page.goto('/');
  await page.locator('#nosotros [data-magnetic]').focus();
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-service-booking="fade"]')).toBeFocused();
});
test('el CTA del hero es visible antes de 2,5 s', async ({ page }) => {
  await page.goto('/');
  const wrapper = page.locator('#inicio [data-hero-fade]').filter({ has: page.getByRole('link') });
  await expect.poll(
    () => wrapper.evaluate(el => Number(getComputedStyle(el).opacity)),
    { timeout: 2500 },
  ).toBeGreaterThan(0.95);
});


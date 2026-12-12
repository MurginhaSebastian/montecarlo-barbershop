import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterEach, describe, expect, it } from 'vitest';
import { createPlaceholders, SLOTS } from '../../scripts/placeholders.mjs';
import { gallery, hero, intro, master, seo, services, servicesPresentation, values } from '../../src/data/barberData';
import { photoSrc } from '../../src/lib/images';

const dirs: string[] = [];
async function tmpDir() {
  const dir = join('tests', '.tmp', randomUUID());
  await mkdir(dir, { recursive: true });
  dirs.push(dir);
  await writeFile(join(dir, 'hero.jpg'), 'REAL');
  return dir;
}
afterEach(async () => {
  while (dirs.length) await rm(dirs.pop()!, { recursive: true, force: true });
});

const dataFiles = () => [
  hero.photo, ...intro.collage, intro.side, ...values.map((v) => v.photo), master.photo, ...gallery.photos,
  servicesPresentation.poster, ...services.map(service => service.photo),
].map((p) => p.file).concat(seo.ogImage);

describe('imágenes', () => {
  it('createPlaceholders no pisa una foto existente', async () => {
    const dir = await tmpDir();
    const { skipped } = await createPlaceholders(dir);
    expect(skipped).toContain('hero.jpg');
    expect(await readFile(join(dir, 'hero.jpg'), 'utf8')).toBe('REAL');
    const meta = await sharp(join(dir, 'galeria-1.jpg')).metadata();
    expect([meta.width, meta.height]).toEqual([1000, 1000]);
  });
  it('con force sí regenera', async () => {
    const dir = await tmpDir();
    await createPlaceholders(dir, SLOTS, { force: true });
    expect((await readFile(join(dir, 'hero.jpg'))).toString('utf8')).not.toBe('REAL');
  });
  it('SLOTS coincide con los datos', () => {
    expect(new Set(SLOTS.map((s: { file: string }) => s.file))).toEqual(new Set(dataFiles()));
  });
  it('todas las fotos de los datos existen', () => {
    for (const f of dataFiles()) expect(() => photoSrc(f), f).not.toThrow();
  });
  it('photoSrc ignora mayúsculas en nombre y extensión', () => {
    expect(photoSrc('HERO.JPG')).toBe(photoSrc('hero.jpg'));
  });
  it('photoSrc avisa con claridad', () => {
    expect(() => photoSrc('no-existe.jpg')).toThrow('Falta src/assets/images/no-existe.jpg. Revisa IMAGENES.md.');
  });
});

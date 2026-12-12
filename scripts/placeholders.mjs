import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const range = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));

export const SLOTS = [
  { file: 'hero.jpg', width: 2400, height: 1350, tone: 'dark', use: 'Portada' },
  { file: 'intro-1.jpg', width: 1200, height: 900, tone: 'dark', use: 'Collage: foto grande' },
  { file: 'intro-2.jpg', width: 900, height: 900, tone: 'dark', use: 'Collage: abajo' },
  { file: 'intro-3.jpg', width: 900, height: 675, tone: 'dark', use: 'Collage: derecha' },
  { file: 'intro-lateral.jpg', width: 1200, height: 1000, tone: 'dark', use: 'Foto de apoyo' },
  { file: 'servicios-fondo.jpg', width: 1280, height: 720, tone: 'dark', use: 'Fondo estático de Servicios' },
  ...['fade', 'taper-fade', 'buzz-cut', 'crew-cut', 'french-crop', 'mullet', 'mohicano', 'tijera', 'barba', 'ceja']
    .map(slug => ({ file: `servicio-${slug}.jpg`, width: 900, height: 1200, tone: 'dark', use: 'Carta de servicio' })),
  ...range(3, (i) => ({ file: `valor-${i}.jpg`, width: 1500, height: 900, tone: 'dark', use: 'Banner de valores' })),
  { file: 'maestro.png', width: 1200, height: 1500, tone: 'light', use: 'Retrato del maestro' },
  ...range(6, (i) => ({ file: `galeria-${i}.jpg`, width: 1000, height: 1000, tone: 'dark', use: 'Galería' })),
  { file: 'og.jpg', width: 1200, height: 630, tone: 'dark', use: 'Imagen al compartir' },
];

export async function createPlaceholders(dir, slots = SLOTS, opts = {}) {
  await mkdir(dir, { recursive: true });
  const created = [];
  const skipped = [];
  for (const { file, width, height, tone } of slots) {
    const path = join(dir, file);
    if (existsSync(path) && !opts.force) {
      skipped.push(file);
      continue;
    }
    const [bg, fg] = tone === 'dark' ? ['#1C1C1C', '#8A8A8A'] : ['#E9E9E7', '#5C5C5C'];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
<rect width="100%" height="100%" fill="${bg}"/>
<text x="50%" y="50%" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="${Math.round(width / 28)}" fill="${fg}">${file} · ${width}×${height}</text></svg>`;
    const img = sharp(Buffer.from(svg));
    await (file.endsWith('.png') ? img.png() : img.jpeg({ quality: 70 })).toFile(path);
    created.push(file);
  }
  return { created, skipped };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const dir = fileURLToPath(new URL('../src/assets/images/', import.meta.url));
  const { created, skipped } = await createPlaceholders(dir, SLOTS, { force: process.argv.includes('--force') });
  console.log(`Creados (${created.length}): ${created.join(', ') || '-'}`);
  console.log(`Omitidos, ya existían (${skipped.length}): ${skipped.join(', ') || '-'}`);
}

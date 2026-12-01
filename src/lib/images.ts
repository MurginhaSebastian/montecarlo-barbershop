import type { ImageMetadata } from 'astro';

const images = import.meta.glob<ImageMetadata>('/src/assets/images/*.{jpg,png}', { eager: true, import: 'default' });

export function photoSrc(file: string): ImageMetadata {
  const img = images[`/src/assets/images/${file}`];
  if (!img) throw new Error(`Falta src/assets/images/${file}. Revisa IMAGENES.md.`);
  return img;
}

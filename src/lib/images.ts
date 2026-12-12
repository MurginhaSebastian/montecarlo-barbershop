import type { ImageMetadata } from 'astro';

// Las fotos de las cartas y el fondo de Servicios se registran aquí junto al resto del catálogo.
// Vite distingue mayúsculas en el glob y Windows no: se admiten ambas y se busca en minúsculas
const found = import.meta.glob<ImageMetadata>('/src/assets/images/*.{jpg,JPG,jpeg,JPEG,png,PNG}', { eager: true, import: 'default' });
const images = Object.fromEntries(Object.entries(found).map(([k, v]) => [k.toLowerCase(), v]));

export function photoSrc(file: string): ImageMetadata {
  const img = images[`/src/assets/images/${file}`.toLowerCase()];
  if (!img) throw new Error(`Falta src/assets/images/${file}. Revisa IMAGENES.md.`);
  return img;
}

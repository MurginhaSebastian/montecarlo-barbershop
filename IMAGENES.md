# Fotos de la web

Las fotos están en `src/assets/images/`. Ahora mismo son marcadores grises; reemplázalos por tus fotos.

## Cómo cambiarlas

1. Reemplaza cada archivo por tu foto **con el mismo nombre y la misma extensión** (si el marcador es `.jpg`, tu foto debe ser `.jpg`; `maestro.png` debe ser `.png`). Las mayúsculas no importan (`HERO.JPG` vale). Si cambias una foto, actualiza también su `alt` en `src/data/barberData.ts`.
2. **Hero (`hero.jpg`):** el sujeto debe ir centrado, porque en el móvil la foto se recorta a lo alto.
3. **`maestro.png`:** va recortado, con fondo transparente o blanco.
4. `npm run placeholders` solo crea los marcadores que falten: nunca pisa tus fotos.

**Logo:** la máquina con "MC" de la cabecera y del pie es `src/assets/brand/logo-mc.png`, en PNG con
fondo transparente y trazos blancos, así que siempre va sobre fondo oscuro. Para cambiarlo, reemplaza ese
archivo por otro con el mismo nombre.

Si una foto tiene otro nombre u otra extensión, la web avisa con el error `Falta src/assets/images/<archivo>. Revisa IMAGENES.md.`

## Tabla de fotos

| Archivo | Uso | Proporción | Tamaño mínimo recomendado |
|---|---|---|---|
| `hero.jpg` | Portada | 16:9 | 2400×1350 |
| `intro-1.jpg` | Collage: foto grande | 4:3 | 1200×900 |
| `intro-2.jpg` | Collage: abajo | 1:1 | 900×900 |
| `intro-3.jpg` | Collage: derecha | 4:3 | 900×675 |
| `intro-lateral.jpg` | Foto de apoyo | 6:5 | 1200×1000 |
| `valor-1.jpg` | Banner de valores | 5:3 | 1500×900 |
| `valor-2.jpg` | Banner de valores | 5:3 | 1500×900 |
| `valor-3.jpg` | Banner de valores | 5:3 | 1500×900 |
| `maestro.png` | Retrato del maestro | 4:5 | 1200×1500 |
| `galeria-1.jpg` a `galeria-6.jpg` | Galería | 1:1 | 1000×1000 |
| `og.jpg` | Imagen al compartir el enlace | 1200:630 | 1200×630 |

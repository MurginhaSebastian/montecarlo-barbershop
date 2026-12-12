# Fotos de la web

Las fotos están en `src/assets/images/`. Ahora mismo son **fotos de referencia** en blanco y negro,
sacadas de Wikimedia Commons, para que se entienda qué va en cada sitio. No son de la barbería:
reemplázalas por tus fotos.

Al reemplazar una, borra su entrada de `photoCredits` en `src/data/barberData.ts`. Cuando no quede
ninguna, el pie deja de mostrar "Créditos de las fotos". Las fotos CC0 no piden atribución.

| Archivo | Autor | Licencia | Fuente |
|---|---|---|---|
| `hero.jpg`, `og.jpg` | Mostafameraji | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Jorj_barbershop_in_mashhad_iran_canon_photography_mostafa_meraji_08.jpg) |
| `intro-1.jpg` | Nenad Stojkovic | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Barber_cutting_hair_with_comb._Back_view_of_man_in_barber_shop.jpg) |
| `intro-2.jpg` | Casey Fleser | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:M%C3%A1quina_de_cortar_pelo_o_cortapelos.jpg) |
| `intro-3.jpg` | Nenad Stojkovic | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Attractive_hairdresser_is_shaving_male_beard_with_the_knife.jpg) |
| `intro-lateral.jpg` | Mostafameraji | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Hair_coloring,_Barbershop_In_Iran,_Mashhad,_Jorj_Barber_shop,_Canon_Phot,_Mostafa_Meraji_03.jpg) |
| `valor-1.jpg` | Alvinategyeka | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Barbershop_Ritual_07_Beard_Trimming.jpg) |
| `valor-2.jpg` | Mostafameraji | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Jorj_Barbershop_In_Iran,_Mashhad_City,_Photography,_Mostafa_Meraji_04.jpg) |
| `valor-3.jpg` | Alvinategyeka | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Barbershop_Ritual_09_Hot_Towel.jpg) |
| `maestro.png` | Nenad Stojkovic | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Barber_cutting_hair_with_comb._Back_view_of_young_man_in_barber_shop.jpg) |
| `galeria-1.jpg` | Nenad Stojkovic | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Young_men_with_trendy_haircut_at_barber_shop.jpg) |
| `galeria-2.jpg` | Alvinategyeka | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Barbershop_Ritual_03_First_Cut.jpg) |
| `galeria-3.jpg` | Horst.Burkhardt (versión de Waldir) | CC BY-SA 3.0 | [Commons](https://commons.wikimedia.org/wiki/File:Straight_Razor_(white_background).jpg) |
| `galeria-4.jpg` | Alvinategyeka | CC0 | [Commons](https://commons.wikimedia.org/wiki/File:Barbershop_Ritual_08_Perfecting_the_Cut.jpg) |
| `galeria-5.jpg` | Winniepix | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Footplate_detail_on_a_barber%27s_chair_at_Tocino_(53276206113).jpg) |
| `galeria-6.jpg` | ajay_suresh | CC BY 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Hair_Clipper_-_Wahl_(51013604297).jpg) |

Todas están recortadas a su medida y pasadas a blanco y negro. La versión de `galeria-3.jpg` se
comparte con la misma licencia, CC BY-SA 3.0. `maestro.png` muestra unas manos trabajando: pon ahí el
retrato del maestro.

## Cómo cambiarlas

1. Reemplaza cada archivo por tu foto **con el mismo nombre y la misma extensión** (si el archivo actual es `.jpg`, tu foto debe ser `.jpg`; `maestro.png` debe ser `.png`). Las mayúsculas no importan (`HERO.JPG` vale). Si cambias una foto, actualiza también su `alt` en `src/data/barberData.ts`.
2. **Hero (`hero.jpg`):** el sujeto debe ir centrado, porque en el móvil la foto se recorta a lo alto.
3. **`maestro.png`:** va recortado, con fondo transparente o blanco.
4. `npm run placeholders` solo crea marcadores grises para los archivos que falten: nunca pisa una foto.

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
| `servicios-fondo.jpg` | Primer cuadro de la película de Servicios | 16:9 | 1280×720 |
| `servicio-fade.jpg` | Degradado (Fade) | 3:4 | 900×1200 |
| `servicio-taper-fade.jpg` | Taper fade | 3:4 | 900×1200 |
| `servicio-buzz-cut.jpg` | Buzz cut | 3:4 | 900×1200 |
| `servicio-crew-cut.jpg` | Corte militar (Crew cut) | 3:4 | 900×1200 |
| `servicio-french-crop.jpg` | French crop | 3:4 | 900×1200 |
| `servicio-mullet.jpg` | Mullet | 3:4 | 900×1200 |
| `servicio-mohicano.jpg` | Mohicano | 3:4 | 900×1200 |
| `servicio-tijera.jpg` | Corte a tijera | 3:4 | 900×1200 |
| `servicio-barba.jpg` | Perfilado de barba | 3:4 | 900×1200 |
| `servicio-ceja.jpg` | Perfilado de ceja | 3:4 | 900×1200 |
| `valor-1.jpg` | Banner de valores | 5:3 | 1500×900 |
| `valor-2.jpg` | Banner de valores | 5:3 | 1500×900 |
| `valor-3.jpg` | Banner de valores | 5:3 | 1500×900 |
| `maestro.png` | Retrato del maestro | 4:5 | 1200×1500 |
| `galeria-1.jpg` a `galeria-6.jpg` | Galería | 1:1 | 1000×1000 |
| `og.jpg` | Imagen al compartir el enlace | 1200:630 | 1200×630 |

Las cartas de Servicios incluyen marcadores grises. Reemplázalos por las fotos de la barbería
y actualiza el texto alternativo del servicio correspondiente en `barberData.ts`.

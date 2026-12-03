# Montecarlo Barbershop

Página web de una sola página para la barbería: presentación, servicios con precios, el maestro barbero, galería y contacto. Las reservas y consultas llegan por **WhatsApp**.

## Cómo verla en tu computadora

Necesitas tener Node 24 instalado. En la carpeta del proyecto:

```
npm install
npm run dev
```

Abre http://localhost:4321 en el navegador.

## Qué debes cambiar (todo en `src/data/barberData.ts`)

Busca la palabra `REEMPLAZAR` en ese archivo. Son estos datos provisionales:

| Campo | Qué es |
|---|---|
| `business.whatsapp` | Tu número de WhatsApp con código de país, sin `+` ni espacios (ejemplo: `51900000000`). Es el único sitio donde se escribe. |
| `business.address` | Calle, distrito y ciudad. |
| `business.hours` | Horarios de atención. |
| `business.social` | Enlaces reales a tu Instagram, Facebook y TikTok. |
| `services` (campo `price`) | Los precios de cada servicio, en soles. |
| `metrics` y `business.foundedYear` | Las cifras (años, barberos, estilos, clientes) y el año de fundación; confírmalos. |
| `master.name` | El nombre del maestro barbero. |

## Las fotos

Ahora hay 16 fotos de referencia en blanco y negro, sacadas de Wikimedia Commons; no son de la barbería. Para poner tus fotos sigue **`IMAGENES.md`**: ahí está la lista, el nombre exacto de cada archivo, su proporción, su tamaño y qué crédito borrar al cambiarla.

## La firma del maestro

La firma está en `src/components/ui/Signature.astro`. Es un SVG hecho con **trazos** (`fill="none"` y `stroke`), no con contornos rellenos. Para cambiarla, reemplaza los `<path>` por los de tu firma, también con `fill="none"` y `stroke="currentColor"`; si la firma viene rellena, la animación de dibujo no funcionará bien.

## Pruebas

```
npm run check
npx playwright test
```

`npm run check` revisa tipos, pruebas unitarias y que la web compile. `npx playwright test` abre la web en Microsoft Edge y comprueba menú, servicios, galería y adaptación a móvil.

## Importante

Este repositorio es **público**: cualquiera puede verlo. No subas datos privados ni datos reales de clientes (teléfonos, nombres, citas).

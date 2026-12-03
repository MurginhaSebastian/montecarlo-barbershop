# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Landing estática de **Montecarlo Barbershop** (Perú): Astro 7 + Tailwind 4 + GSAP + Lenis. Sin React ni islas; sin backend. Node 24.x.

## Comandos

- `npm run dev` (http://localhost:4321), `npm run build`, `npm run preview`
- `npm run check`: `astro check` + `vitest run` + `astro build`. Debe dar exit 0 antes de cerrar una tarea.
- Una prueba unitaria: `npx vitest run tests/unit/whatsapp.test.ts`
- Todo e2e: `npx playwright test`. Un spec: `npx playwright test e2e/menu.spec.ts`
- `npm run placeholders`: crea las fotos grises que falten en `src/assets/images/`.
- Capturas (PowerShell): `$env:CAPTURAS='1'; npx playwright test e2e/capturas.spec.ts`

## Arquitectura

Capas con dependencias hacia dentro: `components → data / lib → domain`. `src/domain` solo tiene tipos; `src/data/barberData.ts` es la **única fuente** de datos del negocio (textos, precios, horarios, rutas de fotos). Ningún componente lleva datos propios del negocio.

- **WhatsApp**: toda URL sale de `src/lib/whatsapp.ts`; el número viene de `business.whatsapp`. No construir `wa.me` a mano.
- **Imágenes**: viven en `src/assets/images/` y solo se usan con `photoSrc()` (`src/lib/images.ts`) y `components/ui/Photo.astro` (`<Picture>` avif/webp). `public/` solo tiene `favicon.svg`. La lista y medidas están en `IMAGENES.md`. `scripts/placeholders.mjs` **nunca pisa** una foto existente; no usar `force` sobre fotos reales.
- **Logo**: `src/assets/brand/logo-mc.png` va fuera de los slots y se importa directamente con `<Image>` en `Logo.astro`. Sus trazos son blancos, así que solo funciona sobre fondo oscuro.
- **Créditos**: las fotos actuales son de referencia (Wikimedia Commons). Al reemplazar una, borra su entrada en `photoCredits` (`barberData.ts`); el pie los muestra.
- **Paleta**: `ink` #0B0B0B, `graphite` #1F1F1F, `accent` #2563EB, `mist` #E5E7EB y `paper` #FFF. `accent` nunca va como texto pequeño sobre `ink` ni `graphite` (3.8:1 y 3.2:1); sirve para titulares grandes, iconos, líneas y rellenos con texto blanco.
- **Contrato de atributos `data-*`** entre marcado y scripts (`src/scripts/*`, punto de entrada único `main.ts`): la tabla está en `docs/superpowers/plans/2026-11-30-montecarlo-landing.md`. Si cambias un atributo, cambia marcado, script y e2e a la vez.
- Datos provisionales marcados con `// REEMPLAZAR` en `barberData.ts`.

## Movimiento

- Todo es visible sin JS y con `prefers-reduced-motion`. Solo se animan `transform` y `opacity`.
- Las animaciones van dentro de `gsap.matchMedia`.
- La única ocultación previa al JS es `.js-anim` en `<html>`; se retira sola a los 3 s pase lo que pase.
- Lenis está apagado con movimiento reducido y se detiene mientras el menú está abierto. Al cargar se gestiona el ancla de la URL (`#servicios`, etc.).

## Pruebas

- Vitest (`tests/unit/`): lógica pura, datos e imágenes. Las pruebas usan `tests/.tmp/`, nunca `os.tmpdir()`.
- Playwright (`e2e/`) con el canal **Edge** (`channel: 'msedge'`): no se descarga ningún navegador. El `webServer` hace build y sirve en **:4329**; si falla por puerto ocupado, mata los `astro preview` huérfanos en ese puerto.

## Git

- Repo **público**: nada de datos reales de clientes.
- Commit y push al cerrar cada tarea, con mensaje corto en español y **sin `Co-Authored-By`**.
- No commitear `docs/referencia/` (plantilla comercial de un tercero; está en `.gitignore`).

## Precedencia

El brief (`docs/superpowers/specs/`) y el plan mandan sobre la skill `design-taste-frontend`; su gate (`gate.mjs`) no se usa. De ella solo se toman: skip link, foco visible, `alt`, orden de encabezados, táctiles de 44px, bordes iguales y etiquetas de head.

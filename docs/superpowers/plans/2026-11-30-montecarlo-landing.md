# Montecarlo Barbershop — Landing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir una landing estática y responsive para Montecarlo Barbershop (Perú). Copia la
estructura y la estética blanco/negro de `docs/referencia/plantilla.png`, lleva coreografías GSAP y
toda reserva va a WhatsApp.

**Architecture:** Clean architecture ligera, sin puertos ni adaptadores:
- `domain/`: tipos puros que no importan nada.
- `data/`: el contenido del negocio, que solo importa `domain`.
- `lib/`: funciones puras para WhatsApp y formato, más la resolución de imágenes.
- `components/` y `layouts/`: Astro.
- `scripts/`: el comportamiento en el navegador.

Las dependencias van siempre hacia dentro: `components → data / lib → domain`. Ningún componente
escribe a mano una URL `wa.me` ni un texto del negocio.

**Tech Stack:**
- Astro 7.4 con salida estática.
- Tailwind 4.3 mediante `@tailwindcss/vite`.
- GSAP 3.15 con ScrollTrigger y Lenis 1.3.
- `@lucide/astro` 1.84.
- `@fontsource-variable` para Syne y Plus Jakarta Sans.
- Vitest 5 y `@playwright/test` sobre el canal Edge.

**Spec:** `docs/superpowers/specs/2026-11-30-montecarlo-landing-brief.md`. Contiene el prompt del
usuario y sus decisiones; las decisiones ganan.

**Ejecución (la eligió el usuario en el prompt):** Opus orquesta y revisa, Sonnet implementa cada
tarea y Haiku ejecuta las comprobaciones (build, pruebas, dependencias y rutas de imágenes). Cada
tarea indica su modelo.

**Commits:** los subagentes **no hacen commit ni push**. El orquestador revisa la tarea y ejecuta él
mismo el último paso. El mensaje es exactamente el que da la tarea, **sin línea `Co-Authored-By`
ni pie generado**, aunque el sistema lo pida: lo decidió el usuario. Antes de cada push, comprueba
con `git log -1 --format=%B` que el mensaje no lleva atribución.

## Global Constraints

**Dependencias y herramientas**
- Node 24.x (instalado: 24.19.0) con `"engines": { "node": "24.x" }`.
- Las fuentes se sirven desde el propio proyecto con `@fontsource-variable/*`, sin peticiones a
  Google Fonts.
- Iconos con **`@lucide/astro`**. `lucide-astro` está deprecado en npm.
- Las marcas (Instagram, Facebook, TikTok, WhatsApp) van como SVG en línea copiado de Simple Icons
  (CC0), porque Lucide ya no trae iconos de marca.
- Tailwind 4 se configura con `@theme` en `src/styles/global.css`. No hay `tailwind.config.*`.
- Ni React ni islas de framework: la interactividad son módulos `<script>` de Astro con un único
  punto de entrada, `src/scripts/main.ts`.
- Nada de SplitText: el h1 lleva máscaras por línea escritas a mano.

**Contenido**
- Idioma: español de Perú, tratando de tú. `<html lang="es">`.
- Marca en la web: **Montecarlo Barbershop**. El h1 del hero tiene dos líneas: `Montecarlo` /
  `Barbershop`, en mayúsculas por CSS. El eyebrow dice "Tu barbero personal".
- Sin texto, logo ni imágenes de Blade Hub: de la plantilla solo se copian la estructura y la
  estética.
- Ningún pie de foto. Ninguna reseña ni cliente inventado; la cita es el lema del propio barbero.
- Moneda: soles, con el formato `S/ 35` (espacio de no separación).
- WhatsApp: `business.whatsapp = '51000000000'` como marcador (`// REEMPLAZAR`), en un único sitio.
- Se marcan con `// REEMPLAZAR` en `src/data/barberData.ts` los datos provisionales: número,
  dirección, redes, nombre del maestro, precios y horarios.

**Diseño**
- Colores en `@theme`:

  | Token | Valor | Uso |
  |---|---|---|
  | `--color-ink` | `#0A0A0A` | Fondo de servicios, footer y cabecera |
  | `--color-paper` | `#FFFFFF` | Fondo blanco |
  | `--color-mist` | `#F4F4F2` | Fondo de la sección del maestro |
  | `--color-muted` | `#5C5C5C` | Texto secundario sobre blanco |
  | `--color-muted-dark` | `#A3A3A3` | Texto secundario sobre negro |

  No hay color de acento. El contraste del texto cumple AA.
- Tipografía: `--font-display: "Syne Variable"` en peso 700, en mayúsculas y con
  `tracking-[-0.01em]`. `--font-sans: "Plus Jakarta Sans Variable"` a 16px.
- `.wrap` es la utilidad de Tailwind 4 que define el contenedor: `max-width: 1200px`, margen
  automático y padding lateral de 16px, 24px desde `sm` y 32px desde `lg`. Todas las secciones
  lo usan, así los bordes izquierdo y derecho coinciden.
- Responsive obligatorio a 320, 390, 768, 1024 y 1440:
  - sin scroll horizontal;
  - los objetivos táctiles miden 44px como mínimo;
  - por debajo de 1024 el menú es de pantalla completa.
- Altura de la cabecera: `--header-h`, 64px en móvil y 72px desde `lg`.
  `html { scroll-padding-top: var(--header-h) }`.

**Comportamiento**
- Toda URL de WhatsApp sale de `src/lib/whatsapp.ts`. Los enlaces llevan
  `target="_blank" rel="noopener noreferrer"`.
- Las imágenes solo pasan por `Photo.astro`, que usa `<Picture>` de `astro:assets` con
  `formats={['avif','webp']}`, `widths` y `sizes`. En `public/` solo está `favicon.svg`.
- Movimiento:
  - Todo es visible sin JS y con `prefers-reduced-motion: reduce`.
  - Solo se animan `transform` y `opacity`.
  - La única ocultación previa al JS es la clase `.js-anim` en `<html>`, que se retira sola a los
    3 s pase lo que pase.

**Git y archivos**
- Commit y push al cerrar cada tarea, con mensaje corto en español y **sin línea `Co-Authored-By`**.
- `docs/referencia/` está en `.gitignore`: la plantilla es comercial y de un tercero.
- Ningún archivo fuera del proyecto. Las pruebas usan `tests/.tmp/`, nunca `os.tmpdir()`.

**Precedencia de skills**
- Este brief gana sobre la skill `design-taste-frontend`. No se arma su `gate.mjs`, porque sus
  reglas de "place" prohíben reveals al hacer scroll, contadores y hero oscuro, que el brief pide.
- De esa skill solo se toman: skip link, foco visible, `alt`, orden de encabezados, 44px táctiles,
  bordes iguales y etiquetas de head.

## Review Focus

1. **"BARBERSHOP" desborda a 320px.** Syne es ancha; el h1 debe caber sin cortarse.
   La prueba es `cada línea del título cabe a 320px…` en `e2e/responsive.spec.ts` (Task 4).
2. **Contenido que se queda invisible**, ya sea con movimiento reducido o porque un reveal no se
   dispara. Las pruebas `con movimiento reducido…` y `con movimiento normal nada queda oculto…`
   están en `e2e/motion.spec.ts` (Task 9).
3. **Mensajes de WhatsApp con ñ, tildes, `&`, `#` o saltos de línea, y consultas vacías o solo con
   espacios.** Lo cubren las pruebas unitarias de `tests/unit/whatsapp.test.ts` (Task 2) y
   `e2e/footer.spec.ts` (Task 8).
4. **El usuario pone sus fotos.** El script de marcadores no debe pisarlas, y una foto con otro
   nombre o extensión debe dar un error claro.
   La prueba es `tests/unit/images.test.ts` (Task 3).
5. **La cabecera fija tapa la sección a la que lleva un enlace, o el menú móvil deja la página
   bloqueada.** Las pruebas son `e2e/menu.spec.ts` (Task 4) y `al pulsar Servicios…` en
   `e2e/motion.spec.ts` (Task 9).

---

## Estructura de archivos

```
src/
  domain/barbershop.ts           tipos puros
  data/barberData.ts             contenido del negocio (único sitio a editar)
  lib/whatsapp.ts                URLs y mensajes de WhatsApp
  lib/format.ts                  precio y teléfono
  lib/images.ts                  nombre de archivo → ImageMetadata
  components/ui/                 ArrowButton, SectionHeading, Logo, SocialLinks, ServiceIcon, Photo
  components/sections/           Navbar, Hero, Intro, Services, Values, Master, Gallery, Footer
  layouts/BaseLayout.astro       head, fuentes, skip link, carga de main.ts
  scripts/main.ts                punto de entrada: smooth-scroll, menú, animaciones, formulario
  scripts/smooth-scroll.ts       Lenis + gsap.ticker + anclas
  scripts/menu.ts                menú móvil
  scripts/animations.ts          coreografías GSAP (gsap.matchMedia)
  scripts/inquiry-form.ts        formulario de consulta del footer
  styles/global.css              Tailwind 4 + @theme + .wrap
  assets/images/                 16 marcadores grises (los reemplaza el usuario)
  pages/index.astro
scripts/placeholders.mjs         genera los marcadores con sharp, sin pisar fotos existentes
tests/unit/                      Vitest (lógica pura, datos, imágenes)
e2e/                             Playwright (secciones, responsive, movimiento)
IMAGENES.md                      tabla de fotos: archivo, uso, proporción, tamaño mínimo
```

### Contrato de atributos (lo emiten las tareas 4–8 y lo consume la 9)

| Atributo / id | Dónde | Lo usa |
|---|---|---|
| `[data-nav-item]` | logo, enlaces y accesos de la cabecera | cascada de entrada |
| `[data-hero-bg]` | contenedor de la foto del hero | zoom-out 1.1 → 1 |
| `[data-hero-line]` | `<span class="block">` dentro de cada máscara `overflow-hidden` del h1 | revelado por líneas |
| `[data-hero-fade]` | eyebrow, subtítulo, CTA, esquinas e indicador de scroll | aparición |
| `[data-parallax="0.6\|1\|1.4"]` | los 3 marcos del collage | parallax `scrub: 1.2` |
| `[data-counter]` | número con su valor final en el HTML y `aria-hidden="true"` | contador |
| `[data-reveal-group]` / `[data-reveal]` | rejilla de servicios / tarjeta; rejilla de galería / foto | `stagger: 0.08` |
| `[data-signature]` | `<svg>` de la firma; sus `<path>` con `fill="none"` | trazo con scroll |
| `[data-magnetic]` | todo `ArrowButton` | efecto magnético |
| `#nav-principal`, `#menu-toggle`, `#menu-movil` | cabecera | menú y anclas |
| `form[data-inquiry-form]`, `#consulta`, `#consulta-error` | footer | formulario |
| Ids de sección | `#inicio`, `#nosotros`, `#servicios`, `#valores`, `#maestro`, `#galeria`, `#contacto` | navegación y pruebas |

---

### Task 1: Estructura del proyecto, herramientas y repositorio

**Modelo:** Haiku inspecciona la carpeta y comprueba al final. Sonnet configura.

**Files:**
- Create: `package.json`, `astro.config.mjs` (lo genera `astro add`), `tsconfig.json`,
  `vitest.config.ts`, `playwright.config.ts`, `.gitignore`, `src/pages/index.astro`,
  `src/styles/global.css`, `public/favicon.svg`
- Test: `e2e/smoke.spec.ts`

**Interfaces:**
- Produces: los scripts `npm run dev | build | preview | check | test | test:e2e | placeholders`.
  `check` = `astro check && vitest run && astro build`.

- [ ] **Step 1 [Haiku]: Inspeccionar la carpeta.** Debe contener solo `docs/`. Comprueba
  `gh repo view MurginhaSebastian/montecarlo-barbershop`: tiene que responder "not found". Si el repo
  ya existe, **para y pregunta al usuario**.
- [ ] **Step 2: Inicializar.** `git init -b main` y `npm init -y`. Después, en `package.json`:
  `"name": "montecarlo-barbershop"`, `"type": "module"`, `"private": true`, los `engines` y los
  scripts de arriba.

  No uses `npm create astro`: se niega a trabajar en una carpeta que no está vacía.
- [ ] **Step 3: Instalar.**
  ```bash
  npm i astro@^7.4 gsap@^3.15 lenis@^1.3 @lucide/astro@^1.84 @fontsource-variable/syne @fontsource-variable/plus-jakarta-sans
  npm i -D @astrojs/check typescript vitest@^5 @playwright/test sharp
  npx astro add tailwind --yes
  ```
  - `tsconfig.json`:
    `{ "extends": "astro/tsconfigs/strict", "include": [".astro/types.d.ts", "**/*"], "exclude": ["dist"] }`.
  - `vitest.config.ts`: `test.include = ['tests/**/*.test.ts']` y `passWithNoTests: true`, porque
    esta tarea todavía no tiene pruebas unitarias y `check` fallaría.
- [ ] **Step 4: Configurar Playwright.** Copia el patrón de `../luis-barbershop/playwright.config.ts`:
  - `testDir: './e2e'` y `reporter: [['list']]`;
  - `use.channel: 'msedge'`, porque Edge ya viene con Windows y así no se descargan navegadores;
  - `baseURL: 'http://localhost:4329'` y un solo proyecto `escritorio` de 1440×900;
  - `webServer: { command: 'npm run build && npx astro preview --port 4329', url: 'http://localhost:4329', timeout: 180_000, reuseExistingServer: false }`.
- [ ] **Step 5: `.gitignore`.** Incluye `node_modules/`, `dist/`, `.astro/`, `test-results/`,
  `playwright-report/`, `tests/.tmp/`, `docs/referencia/` y `.taste-skill/`.
- [ ] **Step 6: Escribir la prueba de humo que falla.**
  ```ts
  // e2e/smoke.spec.ts
  import { test, expect } from '@playwright/test';
  test('la página carga en español con el nombre del negocio', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page).toHaveTitle(/Montecarlo Barbershop/);
  });
  ```
  Ejecuta `npx playwright test e2e/smoke.spec.ts`. Lo esperado es FAIL: todavía no hay página.
- [ ] **Step 7: Página mínima.** Crea `src/pages/index.astro` con
  `<html lang="es"><head><title>Montecarlo Barbershop</title>…` e importa
  `../styles/global.css`. Crea `public/favicon.svg`: una "M" blanca sobre un cuadrado `#0A0A0A`.
- [ ] **Step 8 [Haiku]: Verificar.** `npx playwright test e2e/smoke.spec.ts` debe dar PASS y
  `npm run check` tiene que salir con código 0.
- [ ] **Step 9: Commit, crear el repo y hacer push.**
  ```bash
  git add -A
  git commit -m "Estructura inicial: Astro, Tailwind y pruebas"
  gh repo create MurginhaSebastian/montecarlo-barbershop --public --source . --remote origin --push
  ```

---

### Task 2: Dominio, datos del negocio y enlaces de WhatsApp

**Modelo:** Sonnet.

**Files:**
- Create: `src/domain/barbershop.ts`, `src/lib/format.ts`, `src/lib/whatsapp.ts`,
  `src/data/barberData.ts`
- Test: `tests/unit/format.test.ts`, `tests/unit/whatsapp.test.ts`, `tests/unit/barberData.test.ts`

**Interfaces:**
- Produces (`src/domain/barbershop.ts`):
  ```ts
  export type ServiceIcon = 'scissors' | 'beard' | 'towel' | 'mustache' | 'face' | 'wash' | 'kid' | 'combo';
  export interface Photo { file: string; alt: string }
  export interface Service { id: string; name: string; description: string; price: number; icon: ServiceIcon }
  export interface Metric { value: number; prefix?: '>'; label: string }
  export interface ValueProp { title: string; photo: Photo }
  export interface OpeningHours { days: string; hours: string }
  export interface Address { street: string; district: string; city: string }
  export interface Business {
    name: string; whatsapp: string; foundedYear: number; address: Address;
    hours: OpeningHours[]; social: { instagram: string; facebook: string; tiktok: string };
  }
  ```
- Produces (`src/lib/format.ts`):
  - `formatPrice(amount: number): string` devuelve `'S/ 35'` o `'S/ 35.50'`. Lanza
    `RangeError` si el importe no es finito o es menor que 0.
  - `formatPhone(phone: string): string` devuelve `'+51 900 000 000'` para el 51 seguido de 9
    dígitos y `'+' + dígitos` en cualquier otro caso.
- Produces (`src/lib/whatsapp.ts`):
  - `waMeBase(phone: string): string` quita lo que no sea dígito y exige entre 8 y 15 dígitos. Si no
    se cumple, lanza `Error('Número de WhatsApp inválido: <phone>')`. Devuelve `'https://wa.me/<dígitos>'`.
  - `buildWhatsAppUrl(phone: string, message: string): string` devuelve
    `${waMeBase(phone)}?text=${encodeURIComponent(message)}`.
  - `bookingMessage(businessName: string, service?: Pick<Service, 'name' | 'price'>): string`
  - `inquiryMessage(businessName: string, text: string): string | null` devuelve `null` si el texto
    recortado queda vacío.
- Produces (`src/data/barberData.ts`): `business`, `seo`, `navLinks`, `hero`, `intro`, `metrics`,
  `services`, `values`, `master`, `gallery`. Los tipos y valores están en el Step 5.

- [ ] **Step 1: Escribir las pruebas que fallan.**
  ```ts
  // tests/unit/format.test.ts
  expect(formatPrice(35)).toBe('S/ 35');
  expect(formatPrice(35.5)).toBe('S/ 35.50');
  expect(() => formatPrice(-1)).toThrow(RangeError);
  expect(() => formatPrice(Number.NaN)).toThrow(RangeError);
  expect(formatPhone('51900000000')).toBe('+51 900 000 000');
  expect(formatPhone('+51 900 000 000')).toBe('+51 900 000 000');
  expect(formatPhone('15550001111')).toBe('+15550001111');

  // tests/unit/whatsapp.test.ts
  const N = 'Montecarlo Barbershop';
  expect(waMeBase('+51 900 000 000')).toBe('https://wa.me/51900000000');
  expect(() => waMeBase('123')).toThrow('Número de WhatsApp inválido: 123');
  expect(buildWhatsAppUrl('51900000000', 'Hola')).toBe('https://wa.me/51900000000?text=Hola');
  expect(buildWhatsAppUrl('51900000000', 'Año & niño #1\nok'))
    .toBe('https://wa.me/51900000000?text=A%C3%B1o%20%26%20ni%C3%B1o%20%231%0Aok');
  expect(bookingMessage(N)).toBe('Hola Montecarlo Barbershop, quiero reservar una cita.');
  expect(bookingMessage(N, { name: 'Corte clásico / Fade', price: 35 }))
    .toBe('Hola Montecarlo Barbershop, quiero reservar: Corte clásico / Fade (S/ 35).');
  expect(inquiryMessage(N, '   ')).toBeNull();
  expect(inquiryMessage(N, '  ¿Atienden el domingo?  '))
    .toBe('Hola Montecarlo Barbershop, tengo una consulta: ¿Atienden el domingo?');

  // tests/unit/barberData.test.ts
  expect(services.map(s => s.name)).toEqual(['Corte clásico / Fade', 'Arreglo de barba',
    'Afeitado con toalla caliente', 'Diseño de bigote', 'Limpieza facial', 'Lavado capilar',
    'Corte infantil', 'Combo completo']);
  expect(new Set(services.map(s => s.id)).size).toBe(8);
  expect(services.every(s => Number.isFinite(s.price) && s.price > 0)).toBe(true);
  expect(metrics.map(m => [m.prefix, m.value])).toEqual([[undefined, 10], [undefined, 15], ['>', 20], ['>', 450]]);
  expect(values.map(v => v.title)).toEqual(['Atención individual', 'Equipo de calidad', 'Asesoría gratuita']);
  expect(gallery.photos).toHaveLength(6);
  expect(master.points).toHaveLength(3);
  expect(() => waMeBase(business.whatsapp)).not.toThrow();
  // Todas las Photo (hero, collage×3, lateral, valores×3, maestro, galería×6): alt no vacío,
  // y file con el patrón /^[a-z0-9-]+\.(jpg|png)$/
  ```
- [ ] **Step 2: Ejecutar `npm test`.** Lo esperado es FAIL: los módulos no existen.
- [ ] **Step 3: Implementar `src/domain/barbershop.ts`, `src/lib/format.ts` y `src/lib/whatsapp.ts`**
  con las firmas de arriba. `formatPrice` es un template literal con
  `toFixed(Number.isInteger(n) ? 0 : 2)`, sin `Intl`. `bookingMessage` usa `formatPrice`.
- [ ] **Step 4: Ejecutar `npm test`.** Las pruebas de `format` y `whatsapp` deben dar PASS.
- [ ] **Step 5: Escribir `src/data/barberData.ts`.** Solo importa tipos de `domain`. Valores
  exactos; marca con `// REEMPLAZAR` lo que indica la tabla:

  | Export | Contenido |
  |---|---|
  | `business` | name `'Montecarlo Barbershop'` · whatsapp `'51000000000'` (REEMPLAZAR) · foundedYear `2016` · address `{ street: 'Av. Ejemplo 123', district: 'Miraflores', city: 'Lima' }` (REEMPLAZAR) · hours `[{ days: 'Lunes a viernes', hours: '9:00 – 21:00' }, { days: 'Sábado', hours: '9:00 – 20:00' }, { days: 'Domingo', hours: '10:00 – 15:00' }]` (REEMPLAZAR) · social con las URL raíz de instagram.com, facebook.com y tiktok.com (REEMPLAZAR) |
  | `seo` | title `'Montecarlo Barbershop · Barbería en Miraflores, Lima'` · description `'Cortes, fades, barba y afeitado con toalla caliente en Miraflores, Lima. Reserva tu cita por WhatsApp en un minuto.'` · ogImage `'og.jpg'` |
  | `navLinks` | Inicio `#inicio` · Nosotros `#nosotros` · Servicios `#servicios` · El barbero `#maestro` · Galería `#galeria` · Contacto `#contacto` |
  | `hero` | eyebrow `'Tu barbero personal'` · titleLines `['Montecarlo', 'Barbershop']` · subtitle `'Cortes, barba y afeitado clásico en Miraflores, Lima.'` · photo `hero.jpg` |
  | `intro` | eyebrow `'Desde 2016'` · title `'Somos Montecarlo y cortamos como si fuera para nosotros.'` · body: dos frases sobre oficio y trato sin prisas · collage `intro-1.jpg`, `intro-2.jpg`, `intro-3.jpg` · side `intro-lateral.jpg` |
  | `metrics` | `{10,'Años de experiencia'}`, `{15,'Barberos en el equipo'}`, `{'>',20,'Estilos de corte'}`, `{'>',450,'Clientes al mes'}` |
  | `services` (precios REEMPLAZAR) | `corte-clasico` · Corte clásico / Fade · 35 · scissors — `arreglo-barba` · Arreglo de barba · 25 · beard — `afeitado-toalla` · Afeitado con toalla caliente · 30 · towel — `diseno-bigote` · Diseño de bigote · 15 · mustache — `limpieza-facial` · Limpieza facial · 40 · face — `lavado-capilar` · Lavado capilar · 15 · wash — `corte-infantil` · Corte infantil · 25 · kid — `combo-completo` · Combo completo · 70 · combo. Cada uno con una descripción de una frase (≤ 70 caracteres) |
  | `values` | los tres títulos con `valor-1.jpg`, `valor-2.jpg`, `valor-3.jpg` |
  | `master` | eyebrow `'Por qué elegirnos'` · title `'Un maestro barbero al frente de cada silla.'` · body: dos frases · points `['Productos profesionales y herramientas esterilizadas', 'Asesoría de estilo antes de cada corte', 'Masaje de cabeza y hombros al terminar']` · quote `'Eres tan bueno como tu último corte.'` · name `'Nombre del maestro'` (REEMPLAZAR) · photo `maestro.png` |
  | `gallery` | eyebrow `'Galería'` · title `'Nuestros trabajos y proceso.'` · subtitle `'Cortes reales de la semana, del primer pase de máquina al último detalle con navaja.'` · photos `galeria-1.jpg` … `galeria-6.jpg`, cada una con un alt que describe el corte |

- [ ] **Step 6: Ejecutar `npm test`.** Todo debe dar PASS.
- [ ] **Step 7: Commit y push.**
  `git add -A && git commit -m "Datos del negocio y enlaces de WhatsApp" && git push`

---

### Task 3: Marcadores de fotos, resolución de imágenes e IMAGENES.md

**Modelo:** Sonnet. Haiku audita las rutas al final.

**Files:**
- Create: `scripts/placeholders.mjs`, `src/lib/images.ts`, `src/assets/images/*` (los genera el
  script), `IMAGENES.md`
- Test: `tests/unit/images.test.ts`

**Interfaces:**
- Consumes: los datos de Task 2.
- Produces (`scripts/placeholders.mjs`):
  - `export const SLOTS: { file: string; width: number; height: number; tone: 'dark' | 'light'; use: string }[]`
  - `export async function createPlaceholders(dir: string, slots = SLOTS, opts?: { force?: boolean }): Promise<{ created: string[]; skipped: string[] }>`
  - Por línea de comandos: `node scripts/placeholders.mjs [--force]` escribe en `src/assets/images/`.
    **Sin `--force` nunca sobrescribe un archivo que ya existe.**
- Produces (`src/lib/images.ts`): `photoSrc(file: string): ImageMetadata`. Usa
  `import.meta.glob('/src/assets/images/*.{jpg,png}', { eager: true, import: 'default' })`. Si falta
  el archivo, lanza `Error('Falta src/assets/images/<file>. Revisa IMAGENES.md.')`.

`SLOTS` (16 archivos):

| Archivo | Tamaño | Tono | Uso |
|---|---|---|---|
| `hero.jpg` | 2400×1350 | dark | Portada |
| `intro-1.jpg` | 1200×900 | dark | Collage: foto grande |
| `intro-2.jpg` | 900×900 | dark | Collage: abajo |
| `intro-3.jpg` | 900×675 | dark | Collage: derecha |
| `intro-lateral.jpg` | 1200×1000 | dark | Foto de apoyo |
| `valor-1.jpg` … `valor-3.jpg` | 1500×900 | dark | Banner de valores |
| `maestro.png` | 1200×1500 | light | Retrato del maestro |
| `galeria-1.jpg` … `galeria-6.jpg` | 1000×1000 | dark | Galería |
| `og.jpg` | 1200×630 | dark | Imagen al compartir |

Cada marcador es un fondo plano (`#1C1C1C` en el tono dark, `#E9E9E7` en el light) con el texto
`"<archivo> · <ancho>×<alto>"` centrado. Se compone con un SVG mediante `sharp`.

- [ ] **Step 1: Escribir las pruebas que fallan** en `tests/unit/images.test.ts`:
  1. `createPlaceholders no pisa una foto existente`:
     - dentro de `tests/.tmp/<aleatorio>/`, escribe `hero.jpg` con el contenido `REAL`;
     - ejecuta `createPlaceholders(dir)`;
     - comprueba `skipped` contiene `'hero.jpg'` y que el archivo sigue diciendo `REAL`;
     - comprueba que `galeria-1.jpg` existe y que `sharp(...).metadata()` da `width 1000, height 1000`;
     - al terminar, borra la carpeta con `rm -r`.
  2. `con force sí regenera`: después de `createPlaceholders(dir, SLOTS, { force: true })`,
     `hero.jpg` ya no contiene `REAL`.
  3. `SLOTS coincide con los datos`: el conjunto de `SLOTS.map(s => s.file)` es igual a todas las
     `Photo.file` de `barberData` más `seo.ogImage`.
  4. `todas las fotos de los datos existen`: comprueba `existsSync('src/assets/images/' + file)`
     para cada archivo.
  5. `photoSrc avisa con claridad`:
     `expect(() => photoSrc('no-existe.jpg')).toThrow('Falta src/assets/images/no-existe.jpg. Revisa IMAGENES.md.')`.
- [ ] **Step 2: Ejecutar `npm test -- images`.** Lo esperado es FAIL.
- [ ] **Step 3: Implementar `scripts/placeholders.mjs` y `src/lib/images.ts`.** Después ejecuta
  `npm run placeholders`: debe crear los 16 archivos.
- [ ] **Step 4: Escribir `IMAGENES.md`.** Lleva la tabla de `SLOTS` con una columna de tamaño
  mínimo recomendado y estas instrucciones:
  - reemplaza cada archivo por tu foto **con el mismo nombre y extensión**;
  - en el hero, el sujeto debe ir centrado, porque en el móvil se recorta a lo alto;
  - `maestro.png` va recortado con fondo transparente o blanco;
  - `npm run placeholders` solo crea los marcadores que falten.
- [ ] **Step 5 [Haiku]: Verificar.** `npm test` debe dar PASS y `npm run build` tiene que salir con
  código 0.
- [ ] **Step 6: Commit y push.**
  `git add -A && git commit -m "Marcadores de fotos e IMAGENES.md" && git push`

---

### Task 4: Primera pantalla: layout, componentes base, cabecera, menú y hero

**Modelo:** Sonnet.

**Files:**
- Create: `src/layouts/BaseLayout.astro`, `src/components/ui/{ArrowButton,SectionHeading,Logo,SocialLinks,Photo}.astro`,
  `src/components/sections/{Navbar,Hero}.astro`, `src/scripts/main.ts`, `src/scripts/menu.ts`,
  `e2e/helpers.ts`
- Modify: `src/styles/global.css`, `src/pages/index.astro`
- Test: `e2e/hero.spec.ts`, `e2e/menu.spec.ts`, `e2e/responsive.spec.ts`

**Interfaces:**
- Consumes: `business`, `seo`, `navLinks` y `hero`; `buildWhatsAppUrl` y `bookingMessage`;
  `formatPhone`; `photoSrc`.
- Produces:
  - `ArrowButton.astro`:
    `{ href: string; label: string; tone: 'light' | 'dark'; size?: 'md' | 'sm'; external?: boolean; ariaLabel?: string }`.
    Es un `<a data-magnetic class="group">`: el texto, luego un recuadro de 48px separado por un
    borde fino, con `ArrowUpRight` dentro. Al hover la flecha gira 45° (`group-hover:rotate-45`),
    al pulsar `active:scale-[0.98]` y mide 48px de alto.
  - `SectionHeading.astro`: `{ eyebrow: string; title: string; tone: 'light' | 'dark'; align?: 'left' | 'center' }`.
    Emite un `<h2>`.
  - `Photo.astro`: `{ photo: Photo; widths: number[]; sizes: string; class?: string; eager?: boolean }`.
    Envuelve `<Picture>` con avif/webp; con `eager` añade `loading="eager"` y `fetchpriority="high"`.
  - `Logo.astro`: `{ tone: 'light' | 'dark' }`. "MONTECARLO" en Syne con "BARBERSHOP" más pequeño
    debajo y una barra diagonal como marca. Es texto HTML.
  - `SocialLinks.astro`: `{ tone; class? }`. Instagram, Facebook y TikTok en SVG CC0, cada uno de
    44×44 y con `aria-label`.
  - `e2e/helpers.ts` exporta:
    - `WIDTHS = [320, 390, 768, 1024, 1440]`
    - `scrollThrough(page)`: baja con `page.mouse.wheel(0, 400)` cada 80 ms hasta el final.
    - `decodeText(href)`: devuelve `decodeURIComponent(href.split('text=')[1])`.
  - `main.ts` llama a `initMenu()`; las demás inicializaciones se añaden en las tareas 8 y 9.
  - Las pruebas e2e importan `business`, `seo`, `services`… de `../src/data/barberData` y las
    funciones de `../src/lib/*`, así que las pruebas y la página comparten la misma fuente.

- [ ] **Step 1: Escribir las pruebas que fallan.**
  ```ts
  // e2e/hero.spec.ts
  test('la portada muestra el nombre y reserva por WhatsApp', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toHaveText(/montecarlo\s*barbershop/i);
    const cta = page.locator('#inicio').getByRole('link', { name: /reservar cita/i });
    expect(await cta.getAttribute('href')).toBe(buildWhatsAppUrl(business.whatsapp, bookingMessage(business.name)));
    await expect(cta).toHaveAttribute('target', '_blank');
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

  // e2e/menu.spec.ts — test.use({ viewport: { width: 390, height: 844 } })
  test('el menú abre, se cierra con Escape y devuelve el foco', async ({ page }) => {
    await page.goto('/');
    const toggle = page.locator('#menu-toggle');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#menu-movil')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#menu-movil')).toBeHidden();
    await expect(toggle).toBeFocused();
  });
  test('un enlace del menú lo cierra y la página vuelve a desplazarse', async ({ page }) => {
    await page.goto('/');
    await page.locator('#menu-toggle').click();
    await page.locator('#menu-movil a[href="#servicios"]').click();
    await expect(page.locator('#menu-movil')).toBeHidden();
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  });

  // e2e/responsive.spec.ts
  for (const width of WIDTHS) {
    test(`sin scroll horizontal a ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      await scrollThrough(page);
      const [sw, cw] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
      expect(sw).toBeLessThanOrEqual(cw);
    });
  }
  test('cada línea del título cabe a 320px sin cortarse', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/');
    const fits = await page.$$eval('h1 [data-hero-line]', els => els.every(e => e.scrollWidth <= e.parentElement!.clientWidth));
    expect(fits).toBe(true);
  });
  test('anclas válidas, imágenes con alt y consola limpia', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto('/');
    await scrollThrough(page);
    const hrefs = await page.$$eval('a[href^="#"]', as => as.map(a => a.getAttribute('href')!).filter(h => h.length > 1));
    for (const h of new Set(hrefs)) await expect(page.locator(h)).toHaveCount(1);
    await expect(page.locator('img:not([alt])')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
  ```
- [ ] **Step 2: Ejecutar `npx playwright test e2e/hero.spec.ts e2e/menu.spec.ts e2e/responsive.spec.ts`.**
  Lo esperado es FAIL.
- [ ] **Step 3: `global.css`.** Lleva `@import "tailwindcss"`, el `@theme` con los tokens de Global
  Constraints, `@utility wrap`, `--header-h`, `scroll-padding-top` y
  `@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth } }`.

  También la regla `.js-anim [data-hero-line], .js-anim [data-hero-fade], .js-anim [data-nav-item] { opacity: 0 }`
  y `transition: none` para todo cuando el movimiento está reducido.
- [ ] **Step 4: `BaseLayout.astro`.**
  - Props: `{ title: string; description: string }`.
  - Importa las fuentes de `@fontsource-variable` y `global.css`.
  - Head (sin canonical hasta que haya dominio): `theme-color #0A0A0A`, `og:*` con
    `og:locale es_PE` y la imagen de `getImage({ src: photoSrc(seo.ogImage), width: 1200, height: 630, format: 'jpg' })`,
    `twitter:card` y el JSON-LD `HairSalon` con name, telephone, address (`addressCountry: 'PE'`),
    `priceRange` (mínimo y máximo de `services` con `formatPrice`) y URL.
  - Script en línea en el head: añade `js-anim` a `<html>` si **no** hay movimiento reducido y la
    quita con `setTimeout(…, 3000)`.
  - El skip link `Saltar al contenido`, que apunta a `#contenido` (el `<main>`), es el primer
    elemento del body y se ve al recibir el foco.
  - `<script>import '../scripts/main'</script>`.
- [ ] **Step 5: `Navbar.astro`.**
  - `<header>` fijo, de `h-[var(--header-h)]` y `bg-ink/80 backdrop-blur-md`. Así se lee sobre
    secciones blancas sin depender de JS.
  - Logo a la izquierda.
  - `#nav-principal`: enlaces centrados, visibles desde `lg`, en mayúsculas a 12px con
    `tracking-[0.12em]`.
  - A la derecha: Instagram y `ArrowButton size="sm"` con el texto "Reservar", visible desde `sm`.
  - `#menu-toggle`: botón de 44×44 visible por debajo de `lg`, con `aria-expanded`,
    `aria-controls="menu-movil"` y una etiqueta que cambia entre "Abrir menú" y "Cerrar menú".
  - `#menu-movil`: overlay `fixed inset-0 bg-ink` con `hidden` al inicio. Contiene los enlaces
    grandes en Syne, "Reservar cita" y `SocialLinks`.
  - Todos los elementos llevan `data-nav-item`.
- [ ] **Step 6: `menu.ts`.** Exporta `initMenu(onToggle?: (open: boolean) => void): void`. Al abrir:
  - quita `hidden`;
  - pone `aria-expanded` y bloquea el scroll con `overflow: hidden` en `<html>`;
  - mueve el foco al primer enlace.

  Escape, un clic en un enlace y `matchMedia('(min-width: 1024px)')` cierran el menú: se restaura
  el scroll y el foco vuelve al botón (solo en el caso de Escape). `onToggle` lo usa la Task 9 para
  parar o arrancar Lenis.
- [ ] **Step 7: `Hero.astro`.** Es `<section id="inicio">` con `min-h-[100svh]`, `bg-ink` y
  **`overflow-hidden`**. Sin esto, el zoom de entrada (`scale: 1.1`) desborda en el móvil durante
  2 s.
  - **Foto:** `[data-hero-bg]` a sangre completa con `Photo` `eager`, `widths [640, 960, 1280, 1920, 2400]`
    y `sizes="100vw"`, `object-cover`. Encima, un degradado `from-black/55 via-black/30 to-black/70`.
  - **Contenido centrado:**
    - eyebrow (12px, tracking 0.2em);
    - h1 con dos máscaras `<span class="block overflow-hidden">` y dentro `<span data-hero-line class="block">`;
    - subtítulo;
    - `ArrowButton tone="light"` con el texto "Reservar cita" y el mensaje `bookingMessage(business.name)`.
  - **Tamaño del h1:** `font-size: clamp(2.25rem, 10.5vw, 9rem)` y `leading-[0.95]`. Si la prueba
    de 320px falla, baja el `vw`, nunca el `clamp` mínimo por debajo de 2rem.
  - **Esquinas inferiores (desde `sm`):** a la izquierda, el icono de WhatsApp con
    `formatPhone(business.whatsapp)` enlazado a WhatsApp; a la derecha, `SocialLinks`.
  - **Indicador de scroll:** abajo y centrado, un semicírculo `bg-ink` de 144×72 con
    `rounded-t-full`. Es `<a href="#nosotros" aria-label="Bajar a la presentación">` y el texto
    "SCROLL" va en blanco.
  - Todo lo que no es la foto ni el h1 lleva `data-hero-fade`, **siempre en un envoltorio y nunca
    en el propio `[data-magnetic]`**. Si no, el transform que deja el fade choca con el efecto
    magnético y con su prueba.
- [ ] **Step 8: `index.astro`.** Monta `BaseLayout`, `Navbar` y `<main id="contenido">` con el `Hero`.
  Añade secciones provisionales vacías con sus ids (`nosotros`, `servicios`, `valores`, `maestro`,
  `galeria`) y `<footer id="contacto">`, cada una con `min-h-screen`. Las tareas 5–8 las reemplazan.
- [ ] **Step 9 [Haiku]: Verificar.** Las tres pruebas e2e de esta tarea y `npm run check` deben dar
  PASS.
- [ ] **Step 10: Commit y push.**
  `git add -A && git commit -m "Primera pantalla: cabecera, menú y portada" && git push`

---

### Task 5: Presentación y cifras (`#nosotros`)

**Modelo:** Sonnet.

**Files:** Create `src/components/sections/Intro.astro`. Modify `src/pages/index.astro`.
Test: `e2e/intro.spec.ts`.

**Interfaces:**
- Consumes: `intro`, `metrics` y `business`; `ArrowButton`, `SectionHeading` y `Photo`;
  `buildWhatsAppUrl` y `bookingMessage`.

- [ ] **Step 1: Escribir la prueba que falla.**
  ```ts
  test('presentación: collage, texto con reserva y cuatro cifras', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('#nosotros');
    await expect(s.locator('h2')).toHaveText(intro.title);
    await expect(s.locator('[data-parallax] img')).toHaveCount(3);
    await s.locator('[data-counter]').last().scrollIntoViewIfNeeded();
    await expect(s.locator('[data-counter]')).toHaveText(['10', '15', '20', '450']);
    await expect(s.locator('.sr-only', { hasText: '450 Clientes al mes' })).toHaveCount(1);
    expect(await s.getByRole('link', { name: /reservar/i }).getAttribute('href'))
      .toBe(buildWhatsAppUrl(business.whatsapp, bookingMessage(business.name)));
  });
  ```
  Ejecútala: lo esperado es FAIL.
- [ ] **Step 2: Implementar `Intro.astro`.** Fondo `paper` con `py-24 lg:py-32`. La prueba
  `responsive.spec.ts` sigue vigente.
  - **Desde `lg`:** rejilla de 12 columnas.
    - Collage en `col-span-4`, con contenedor `relative` y `aspect-[4/5]`. Tres marcos con
      `data-parallax`: `intro-1` en la parte superior izquierda al 75% del ancho, `intro-2` abajo
      a la izquierda y `intro-3` a la derecha a media altura, que se solapan como en la referencia.
    - Texto centrado en `col-span-5`: eyebrow, h2 de `text-3xl/tight lg:text-4xl`, cuerpo en
      `muted` y CTA `tone="dark"` con el texto "Reservar una cita".
    - Foto lateral en `col-span-3`, centrada en vertical.
  - **De 768 a 1023:** el texto y el collage van en dos columnas y la foto lateral se oculta.
  - **Por debajo de 768:** primero el texto y después el collage, con `intro-3` oculto y solape
    reducido.
  - **Cifras:** fila de 4 desde `lg` y rejilla 2×2 por debajo. Cada una es
    `<span aria-hidden="true">{prefix}<span data-counter>{value}</span></span>`, seguida de la
    etiqueta en dos líneas de 12px y de `<span class="sr-only">{prefix}{value} {label}</span>`.
    El número va en Syne, de 40 a 56px.
- [ ] **Step 3 [Haiku]: Verificar.** `npx playwright test` (toda la suite) y `npm run check` deben
  dar PASS.
- [ ] **Step 4: Commit y push.**
  `git add -A && git commit -m "Sección de presentación y cifras" && git push`

---

### Task 6: Catálogo de servicios (`#servicios`)

**Modelo:** Sonnet.

**Files:** Create `src/components/sections/Services.astro` and `src/components/ui/ServiceIcon.astro`.
Modify `src/pages/index.astro`. Test: `e2e/services.spec.ts`.

**Interfaces:**
- Consumes: `services` y `business`; `formatPrice`, `buildWhatsAppUrl` y `bookingMessage`.
- Produces: `ServiceIcon.astro`, `{ icon: ServiceIcon; class?: string }`, que relaciona cada clave
  con un componente de `@lucide/astro`:

  | Clave | Icono |
  |---|---|
  | `scissors` | `Scissors` |
  | `beard` | `Brush` |
  | `towel` | `Flame` |
  | `mustache` | `PenTool` |
  | `face` | `Sparkles` |
  | `wash` | `ShowerHead` |
  | `kid` | `Baby` |
  | `combo` | `Crown` |

  Todos van a 32px con `stroke-width 1.25` y `aria-hidden`. Si un nombre no existe en el paquete
  instalado, el build falla: elige el más cercano de lucide.dev y anótalo en el commit.

- [ ] **Step 1: Escribir la prueba que falla.**
  ```ts
  test('8 servicios y cada uno reserva su servicio exacto', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#servicios [data-reveal]')).toHaveCount(8);
    for (const s of services) {
      const link = page.locator(`#servicios [data-service-booking="${s.id}"]`);
      expect(await link.getAttribute('href')).toBe(buildWhatsAppUrl(business.whatsapp, bookingMessage(business.name, s)));
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
      await expect(page.locator('#servicios')).toContainText(formatPrice(s.price));
    }
  });
  ```
  Ejecútala: lo esperado es FAIL.
- [ ] **Step 2: Implementar `Services.astro`.**
  - **Contenedor:** `bg-ink`, texto blanco, `py-24 lg:py-32`.
  - **Encabezado:** `SectionHeading tone="light"` alineado a la izquierda, con el eyebrow
    "Carta de servicios" y el título "Servicios y precios.".
  - **Rejilla:** `[data-reveal-group]` de 4 columnas desde `lg`, 2 desde `sm` y 1 por debajo, con
    `gap-x-8 gap-y-14`.
  - **Tarjeta (`<article data-reveal>`):**
    - el icono;
    - un h3 en Syne de 18px en mayúsculas;
    - la descripción en `muted-dark` de 14px;
    - el precio en Syne;
    - el enlace `data-service-booking={id}` con el texto "Reservar" y `ArrowUpRight` de 16px, con
      `aria-label="Reservar {name} por WhatsApp"` y un área táctil de al menos 44px de alto.
  - **Hover del enlace:** el subrayado se dibuja (`bg-size` de 0 a 100%) y la flecha gira 45°.
- [ ] **Step 3 [Haiku]: Verificar.** La suite e2e completa y `npm run check` deben dar PASS.
- [ ] **Step 4: Commit y push.**
  `git add -A && git commit -m "Catálogo de servicios con reserva por WhatsApp" && git push`

---

### Task 7: Banner de valores (`#valores`) y maestro barbero (`#maestro`)

**Modelo:** Sonnet.

**Files:** Create `src/components/sections/{Values,Master}.astro` and
`src/components/ui/Signature.astro`. Modify `src/pages/index.astro`. Test: `e2e/values-master.spec.ts`.

**Interfaces:**
- Consumes: `values`, `master` y `business`; `Photo` y `ArrowButton`.
- Produces: `Signature.astro`. Es un `<svg data-signature viewBox="0 0 400 160" aria-hidden="true">`
  con 1 a 3 `<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">`
  que trazan una firma cursiva provisional. El usuario podrá cambiarla por la suya si viene como
  trazo, no como relleno.

- [ ] **Step 1: Escribir la prueba que falla.**
  ```ts
  test('banner de valores con sus tres títulos', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#valores h3')).toHaveText(values.map(v => v.title));
  });
  test('maestro: 3 diferenciales, la cita y una firma que se puede trazar', async ({ page }) => {
    await page.goto('/');
    const s = page.locator('#maestro');
    await expect(s.locator('li')).toHaveCount(3);
    await expect(s.locator('blockquote')).toContainText(master.quote);
    const path = s.locator('[data-signature] path').first();
    await expect(path).toHaveAttribute('fill', 'none');
    expect(await path.evaluate(p => (p as SVGPathElement).getTotalLength())).toBeGreaterThan(100);
  });
  ```
  Ejecútala: lo esperado es FAIL.
- [ ] **Step 2: Implementar `Values.astro`.**
  - Ocupa todo el ancho, sin `.wrap`. Lleva un `<h2 class="sr-only">Lo que nos distingue</h2>`.
  - Tres columnas sin separación desde `md`, con `aspect-[5/3]`. Por debajo de `md`, una sola
    columna con `aspect-[16/9]`.
  - Cada celda tiene su foto (`sizes="(min-width: 768px) 33vw, 100vw"`), una capa `bg-black/45` y
    un h3 centrado en Syne blanco de 28 a 40px.
  - Al hover la foto hace zoom de 1.03 dentro del marco.
- [ ] **Step 3: Implementar `Master.astro`.**
  - **Contenedor:** `bg-mist` con `pt-24` y **sin padding inferior**, para que el retrato toque el
    borde como en la referencia.
  - **Columna izquierda (desde `lg`):**
    - `SectionHeading tone="dark"` con un `text-muted` de 14 a 16px;
    - el cuerpo;
    - un `<ul>` de 3 elementos con `ArrowUpRight` de 16px;
    - el CTA "Reservar con el maestro".

    La columna lleva `pb-24`.
  - **Columna derecha (`relative`):**
    - `maestro.png` alineado abajo, `max-w-[520px]`;
    - `Signature` en posición absoluta arriba a la derecha, de 220 a 320px de ancho y en tinta;
    - `<figure>` con un `<blockquote>` de la cita en una tarjeta `bg-ink` blanca, en posición
      absoluta abajo a la izquierda, de 280px de ancho y con padding 32.
  - **Por debajo de `lg`:** todo se apila en una columna, primero el texto. El retrato se centra
    con `max-w-[420px]`, la firma mide 180px y la tarjeta queda debajo del retrato con
    `-mt-10 relative`.
- [ ] **Step 4 [Haiku]: Verificar.** La suite e2e completa y `npm run check` deben dar PASS.
- [ ] **Step 5: Commit y push.**
  `git add -A && git commit -m "Banner de valores y sección del maestro barbero" && git push`

---

### Task 8: Galería (`#galeria`), footer (`#contacto`) y formulario de consulta

**Modelo:** Sonnet.

**Files:**
- Create: `src/components/sections/{Gallery,Footer}.astro`, `src/scripts/inquiry-form.ts`
- Modify: `src/pages/index.astro` (sin secciones provisionales), `src/scripts/main.ts`
- Test: `e2e/gallery.spec.ts`, `e2e/footer.spec.ts`

**Interfaces:**
- Consumes: `gallery` y `business`; `waMeBase`, `buildWhatsAppUrl` e `inquiryMessage`;
  `formatPhone`.
- Produces: `initInquiryForm(form: HTMLFormElement): void`. Lee `data-phone` y `data-business`,
  pone `form.noValidate = true` y gestiona el submit. `main.ts` lo llama con cada
  `form[data-inquiry-form]`.

- [ ] **Step 1: Escribir las pruebas que fallan.**
  ```ts
  // e2e/gallery.spec.ts
  test('galería de 6 fotos con Instagram y reserva', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#galeria [data-reveal] img')).toHaveCount(6);
    await expect(page.locator('#galeria').getByRole('link', { name: /instagram/i })).toHaveAttribute('href', business.social.instagram);
    await expect(page.locator('#galeria').getByRole('link', { name: /reservar cita/i })).toHaveCount(1);
  });

  // e2e/footer.spec.ts
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      (window as any).__abiertas = [];
      window.open = ((u: string) => { (window as any).__abiertas.push(u); return null; }) as typeof window.open;
    });
    await page.goto('/');
  });
  test('horario, dirección y alternativa sin JS', async ({ page }) => {
    const f = page.locator('#contacto');
    await expect(f.locator('[data-hours] li')).toHaveCount(business.hours.length);
    await expect(f).toContainText(business.address.district);
    await expect(f.locator('form[data-inquiry-form]')).toHaveAttribute('action', waMeBase(business.whatsapp));
    await expect(f.locator('#consulta')).toHaveAttribute('name', 'text');
  });
  test('consulta vacía muestra el error y no abre WhatsApp', async ({ page }) => {
    await page.locator('#consulta').fill('   ');
    await page.getByRole('button', { name: /enviar por whatsapp/i }).click();
    await expect(page.locator('#consulta-error')).toHaveText('Escribe tu consulta antes de enviarla.');
    await expect(page.locator('#consulta')).toHaveAttribute('aria-invalid', 'true');
    expect(await page.evaluate(() => (window as any).__abiertas)).toEqual([]);
  });
  test('consulta con tildes y símbolos abre WhatsApp con el texto exacto', async ({ page }) => {
    const texto = '¿Atienden el domingo? Precio & horario #1';
    await page.locator('#consulta').fill(texto);
    await page.getByRole('button', { name: /enviar por whatsapp/i }).click();
    expect(await page.evaluate(() => (window as any).__abiertas))
      .toEqual([buildWhatsAppUrl(business.whatsapp, inquiryMessage(business.name, texto)!)]);
    await expect(page.locator('#consulta-error')).toBeHidden();
  });
  ```
  Ejecútalas: lo esperado es FAIL.
- [ ] **Step 2: Implementar `Gallery.astro`.**
  - Fondo `paper` con `py-24 lg:py-32` y `SectionHeading align="center"` con el subtítulo.
  - `[data-reveal-group]`: rejilla de 3 columnas desde `lg` y 2 por debajo, con `gap-3 lg:gap-6`.
  - Cada celda es `[data-reveal]`, `aspect-square overflow-hidden`, y al hover la foto hace zoom
    de 1.03. Usa `sizes="(min-width: 1024px) 33vw, 50vw"`.
  - Debajo y centrados: `ArrowButton` con el texto "Ver más en Instagram" (externo) y
    `ArrowButton` con "Reservar cita".
- [ ] **Step 3: Implementar `Footer.astro`.**
  - **Contenedor:** `bg-ink`, texto blanco, `pt-20`.
  - **Rejilla:** 4 columnas desde `lg`, 2 desde `sm` y 1 por debajo. Contiene:
    1. el logo con una línea de texto;
    2. "Horario", un `<ul data-hours>` con días y horas;
    3. "Ubicación": calle, distrito y ciudad, y el teléfono con `formatPhone` enlazado a WhatsApp;
    4. "Escríbenos":
       - `<form data-inquiry-form action={waMeBase(...)} method="get" target="_blank" data-phone data-business>`;
       - `<label for="consulta">` visible con el texto "Tu consulta";
       - el campo `<input id="consulta" name="text" required maxlength="500" aria-describedby="consulta-error">`;
       - un botón cuadrado de 48px con el icono `Send` y `aria-label="Enviar por WhatsApp"`;
       - `<p id="consulta-error" role="alert" hidden>`;
       - y `SocialLinks`.
  - **Barra legal:** borde superior `white/10`, `© {año de build} Montecarlo Barbershop` y
    "Volver arriba", que enlaza a `#inicio`.
- [ ] **Step 4: Implementar `inquiry-form.ts`.** Al hacer submit:
  1. `preventDefault`.
  2. Calcula `inquiryMessage(...)`.
  3. Si da `null`: muestra el error, pone `aria-invalid="true"` y enfoca el campo.
  4. Si no: oculta el error, quita `aria-invalid` y abre
     `window.open(buildWhatsAppUrl(...), '_blank', 'noopener')`.
- [ ] **Step 5: Retirar las secciones provisionales que queden en `index.astro`.**
- [ ] **Step 6 [Haiku]: Verificar.** La suite e2e completa y `npm run check` deben dar PASS.
- [ ] **Step 7: Commit y push.**
  `git add -A && git commit -m "Galería y pie con consulta por WhatsApp" && git push`

---

### Task 9: Coreografías GSAP, scroll suave y microinteracciones

**Modelo:** Sonnet.

**Files:**
- Create: `src/scripts/smooth-scroll.ts`, `src/scripts/animations.ts`
- Modify: `src/scripts/main.ts`
- Test: `e2e/motion.spec.ts`

**Interfaces:**
- Consumes: el contrato de atributos e `initMenu(onToggle)` de la Task 4.
- Produces:
  - `initSmoothScroll(): Lenis | null`. Devuelve `null` con movimiento reducido.
  - `initAnimations(): gsap.MatchMedia`.
  - `main.ts` queda así:
    `const lenis = initSmoothScroll(); initMenu(open => open ? lenis?.stop() : lenis?.start()); initAnimations();`
    y después el `forEach(initInquiryForm)` que añadió la Task 8, sin cambios.

- [ ] **Step 1: Escribir las pruebas que fallan.**
  ```ts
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
  test('al pulsar Servicios la sección empieza justo bajo la cabecera', async ({ page }) => {
    await page.goto('/');
    await page.locator('#nav-principal a[href="#servicios"]').click();
    await page.waitForTimeout(1800);
    const headerBottom = await page.locator('header').evaluate(e => e.getBoundingClientRect().bottom);
    const top = await page.locator('#servicios').evaluate(e => e.getBoundingClientRect().top);
    expect(Math.abs(top - headerBottom)).toBeLessThanOrEqual(2);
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
  ```
  Ejecútalas. Lo esperado es FAIL solo en "arranca en 0".
  - La del ancla ya pasa gracias a `scroll-padding-top`. Sirve de guardia: si Lenis pierde el
    desplazamiento, pasa a rojo.
  - Las de visibilidad también pueden pasar. No las relajes.
  - Si al conectar Lenis falla `e2e/menu.spec.ts` (enlace del menú), es porque Lenis está parado
    mientras el menú sigue abierto. Arréglalo con `lenis.scrollTo(target, { force: true, offset })`
    o cerrando el menú antes de desplazar. No toques la prueba.
- [ ] **Step 2: Implementar `smooth-scroll.ts`.**
  - Si hay movimiento reducido, devuelve `null`.
  - Si no, crea `new Lenis({ autoRaf: false, anchors: { offset: -headerHeight } })` e importa
    `lenis/dist/lenis.css`.
  - Conecta `lenis.on('scroll', ScrollTrigger.update)` y
    `gsap.ticker.add(t => lenis.raf(t * 1000))`, con `gsap.ticker.lagSmoothing(0)`.
  - Si `anchors` no existe en la versión instalada (míralo en `node_modules/lenis/README.md`),
    intercepta los clics en `a[href^="#"]` y llama a `lenis.scrollTo(target, { offset })`.
- [ ] **Step 3: Implementar `animations.ts`.** Registra `ScrollTrigger` y crea un único
  `gsap.matchMedia()`, que envuelve `gsap.context` y revierte solo.
  - **Rama `(prefers-reduced-motion: no-preference)`:**
    - **Hero.** Es un timeline. Primero aplica el estado inicial con `gsap.set` y retira `.js-anim`.
      Luego encadena:
      1. `[data-nav-item]` desde `y: -16, autoAlpha: 0` con `stagger 0.06`;
      2. `[data-hero-bg]` desde `scale: 1.1` hasta 1 en 2.2 s con `power2.out`, en paralelo;
      3. `[data-hero-line]` desde `yPercent: 110` con `stagger 0.12`, 1 s, `power4.out`;
      4. `[data-hero-fade]` desde `y: 20, autoAlpha: 0` con `stagger 0.08`.
    - **Contadores.** Para cada `[data-counter]`, lee el valor final del texto y anima con
      `gsap.from(el, { textContent: 0, snap: { textContent: 1 }, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } })`.
    - **Reveal en rejilla.** Para cada `[data-reveal-group]`, aplica
      `gsap.set(hijos, { autoAlpha: 0, y: 40 })` y después
      `ScrollTrigger.batch(hijos, { start: 'top 88%', once: true, onEnter: b => gsap.to(b, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out' }) })`.
    - **Firma.** Para cada `[data-signature] path`, toma `len = getTotalLength()`, pone
      `strokeDasharray` y `strokeDashoffset` a `len` y lo anima a 0 con
      `scrollTrigger: { trigger: '#maestro', start: 'top 70%', end: 'center center', scrub: true }`.
  - **Rama `(prefers-reduced-motion: no-preference) and (min-width: 1024px)`:** cada
    `[data-parallax]` va a `yPercent: -12 * speed` con `ease: 'none'` y
    `scrollTrigger: { trigger: '#nosotros', start: 'top bottom', end: 'bottom top', scrub: 1.2 }`.
  - **Rama `(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)`:**
    efecto magnético. Para cada `[data-magnetic]`, crea `gsap.quickTo` en x e y (0.4 s, `power3`).
    En `pointermove`, desplaza hacia el puntero un 25% de la distancia, con un tope de 10px. En
    `pointerleave`, vuelve a 0. Devuelve una limpieza que quita los listeners.
  - **Siempre:** `document.fonts.ready.then(() => ScrollTrigger.refresh())` y
    `addEventListener('load', () => ScrollTrigger.refresh())`.
- [ ] **Step 4: Conectar `main.ts`** tal como dicen las Interfaces.
- [ ] **Step 5 [Haiku]: Verificar.** La suite e2e completa (con `motion.spec.ts`) y
  `npm run check` deben dar PASS. Abre `npm run dev` y confirma que en `localhost:4321` la consola
  queda limpia.
- [ ] **Step 6: Commit y push.**
  `git add -A && git commit -m "Animaciones con GSAP y scroll suave" && git push`

---

### Task 10: Auditoría visual y responsive contra la referencia

**Modelo:** Haiku saca las capturas. Opus compara y decide. Sonnet aplica los arreglos.

**Files:** Create `e2e/capturas.spec.ts`. Se salta si no existe `CAPTURAS` y guarda en
`test-results/capturas/`. Modify: los componentes que hagan falta.

- [ ] **Step 1: Escribir `capturas.spec.ts`.** Llama a `test.skip(!process.env.CAPTURAS)`. Para cada
  ancho de `WIDTHS`, con alto 900, recorre la página con `scrollThrough`, espera 2.5 s y guarda una
  captura `fullPage` en `test-results/capturas/<ancho>.png`.
- [ ] **Step 2 [Haiku]: Ejecutar** `$env:CAPTURAS=1; npx playwright test e2e/capturas.spec.ts` en
  PowerShell y lista los 5 PNG.
- [ ] **Step 3 [Opus]: Comparar.** Lee `docs/referencia/plantilla.png` y las capturas, y apunta las
  diferencias sección por sección:
  - el ritmo oscuro/claro;
  - la escala tipográfica;
  - los solapes del collage;
  - la rejilla 4×2;
  - el banner sin separaciones;
  - el retrato con la tarjeta de la cita;
  - la galería 3×2;
  - el footer de 4 columnas.

  Comprueba también, a 390 y 320, que nada se monta encima de otra cosa y que los botones tienen
  44px. Haz una lista priorizada; caben 2 rondas como mucho.
- [ ] **Step 4 [Sonnet]: Aplicar la lista.** Vuelve a ejecutar el Step 2 y luego `npm run check` y
  `npx playwright test`. Todo debe dar PASS.
- [ ] **Step 5: Commit y push.**
  `git add -A && git commit -m "Ajustes responsive tras la revisión visual" && git push`

---

### Task 11: CLAUDE.md, README y entrega

**Modelo:** Sonnet escribe. Opus hace el resumen final.

**Files:** Create `CLAUDE.md` and `README.md`.

- [ ] **Step 1: `CLAUDE.md`.** Empieza por el encabezado estándar de `/init`:
  "This file provides guidance to Claude Code…". Contenido:
  - los comandos: dev, build, preview, check, test y `npx vitest run tests/unit/whatsapp.test.ts`
    para una sola prueba unitaria; `npx playwright test e2e/menu.spec.ts` para una e2e;
    `npm run placeholders`; y las capturas con `CAPTURAS=1`;
  - las capas y la regla de dependencias;
  - el contrato de atributos (remite a este plan);
  - las imágenes (`IMAGENES.md`, `photoSrc` y la regla de no pisar fotos);
  - WhatsApp, cuyo único origen es `lib/whatsapp.ts` y el número sale de `business.whatsapp`;
  - el movimiento: `gsap.matchMedia`, `.js-anim` con su autoapagado y Lenis parado con el menú;
  - las pruebas: Vitest para la lógica y Playwright con Edge, sin descargas;
  - git: commit y push por tarea, en español y sin `Co-Authored-By`;
  - que el brief manda sobre `design-taste-frontend`.

  Nada genérico.
- [ ] **Step 2: `README.md` para el usuario, en español.** Explica:
  - cómo arrancar (`npm install`, `npm run dev` y `http://localhost:4321`);
  - dónde cambiar el número (`src/data/barberData.ts` → `business.whatsapp`) y el resto de datos
    marcados con REEMPLAZAR;
  - cómo poner las fotos (`IMAGENES.md`);
  - cómo cambiar la firma (un SVG de trazo, no de relleno);
  - cómo ejecutar las pruebas.
- [ ] **Step 3 [Haiku]: Verificar.** `npm run check` y `npx playwright test` deben dar PASS.
- [ ] **Step 4: Commit y push.**
  `git add -A && git commit -m "CLAUDE.md y README" && git push`
- [ ] **Step 5 [Opus]: Resumen final.** Incluye:
  - la estructura creada;
  - `http://localhost:4321`;
  - la lista de datos REEMPLAZAR;
  - las 16 fotos pendientes;
  - que el repo es privado, por si el usuario lo quiere público;
  - lo que no se hizo: la barra fija de WhatsApp en el móvil, el dominio canónico y la imagen
    `og` definitiva.

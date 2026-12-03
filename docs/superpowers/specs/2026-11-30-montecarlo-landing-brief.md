# Brief: landing de Montecarlo Barbershop

Fecha: 2026-11-30. Referencia visual: `docs/referencia/plantilla.png` (plantilla "Blade Hub").
Esa imagen no se sube a git.

## Decisiones del usuario (30-nov-2026)

Estas decisiones ganan sobre el prompt de abajo cuando no coinciden.

- **Nombre en el título:** "MONTECARLO BARBERSHOP" va en el h1 del hero, en dos líneas, en lugar de
  "PERSONAL BARBER". La carpeta conserva su nombre, `montercarlo-barbershop`.
- **Proyecto:** del mismo rubro que luis-barbershop pero distinto de él: solo una landing page.
  Con clean architecture y el stack del prompt.
- **País:** Perú. Precios en soles (S/, PEN) y WhatsApp con prefijo +51.
- **Git:** repo propio. Commit y push al terminar cada tarea, en
  `MurginhaSebastian/montecarlo-barbershop`.
- **Fotos:** las pone el usuario. Hasta entonces quedan marcadores con el nombre y la proporción
  exactos. **La web debe ser responsive.**
- **Tipografía:** Syne 700 para los títulos en mayúsculas y Plus Jakarta Sans para los textos.
- **Skills:** usar las que hagan falta para la mejor entrega.
- **Paleta "Clásica moderna" (2-dic-2026):** negro `#0B0B0B`, gris oscuro `#1F1F1F`, azul
  `#2563EB`, gris claro `#E5E7EB` y blanco `#FFFFFF`. Sustituye al `#0A0A0A` del prompt. El azul
  es el acento.
- **Logo (2-dic-2026):** la máquina con "MC" del usuario va en la cabecera.
- **Fotos de referencia (2-dic-2026):** fotos con licencia libre hasta que el usuario ponga las suyas.

## Prompt original del usuario (literal)

# SYSTEM ROLE & MULTI-AGENT ORCHESTRATION
Actúa como un Arquitecto Principal de Software Frontend utilizando **Claude Opus** como agente orquestador. Tu objetivo es construir una landing page de alto impacto para una barbería en mi entorno local, replicando la estructura, estética editorial y contrastes blanco/negro de la plantilla de referencia adjunta, pero elevándola con coreografías complejas en **GSAP + ScrollTrigger** y conversión directa a **WhatsApp**.

### Reglas de Delegación de Sub-Agentes:
1. **Agente Orquestador (Opus):** Define la arquitectura de carpetas, gestiona el estado global de las tareas, coordina el flujo entre sub-agentes y audita que la estética visual coincida exactamente con las secciones de la imagen.
2. **Agente Lector/Inspector (Haiku):** Ejecuta tareas rápidas de lectura de archivos (`package.json`, configuraciones, logs de consola), verificación de dependencias instaladas, auditoría de rutas de imágenes locales y comprobación de errores de compilación.
3. **Agente Desarrollador (Sonnet):** Escribe todo el código limpio, modular y tipado en TypeScript, componentes de Astro, islas interactivas, estilos en Tailwind CSS y líneas de tiempo de GSAP.

---

# TECH STACK & LOCAL SETUP
- **Framework:** Astro (última versión estable, salida estática con islas interactivas).
- **Estilos:** Tailwind CSS + Tipografía editorial de alto contraste (ej. *Oswald* o *Syne* para títulos en mayúsculas y *Plus Jakarta Sans* para textos).
- **Coreografías y Animación:** GSAP (`gsap`, `ScrollTrigger`, `SplitText` o separación manual de caracteres/líneas) + Lenis Smooth Scroll para un desplazamiento sedoso.
- **Iconografía:** Lucide Astro (iconos minimalistas de trazo fino para tijeras, navajas, peines).
- **Entorno:** Ejecución 100% funcional en mi carpeta local actual (`npm create astro@latest` o inicialización directa en el directorio abierto) usando imágenes locales de placeholder o Unsplash de alta resolución mientras cargo las reales.

---

# ARCHITECTURAL BLUEPRINT (BASADO EN LA PLANTILLA)
Construye el proyecto respetando fielmente el ritmo visual, bloques alternos (oscuro/claro) y composición de la imagen de referencia:

1. **Navbar & Hero Section (Fondo Oscuro / Fotografía Full-Bleed):**
   - Header transparente con logo minimalista a la izquierda, enlaces de navegación centrados y accesos rápidos a la derecha.
   - Imagen hero dramática en tonos oscuros y cálidos con titular gigante centrado en mayúsculas (*"PERSONAL BARBER"*), subtítulo y botón principal con borde fino y flecha diagonal (*"Reservar Cita"* -> redirige a WhatsApp).
   - Indicador inferior semicircular de *Scroll* y datos de contacto/redes sociales en las esquinas inferiores.

2. **Sección Intro & Contadores (Fondo Blanco Puro):**
   - Composición asimétrica con collage de 2-3 fotografías superpuestas a la izquierda, texto editorial de presentación a la derecha con botón CTA hacia WhatsApp, y fotografía de apoyo en el extremo derecho.
   - Fila inferior de 4 métricas clave con números grandes (*10 Años de Experiencia*, *15 Barberos*, *>20 Estilos*, *>450 Clientes al Mes*).

3. **Catálogo de Servicios (Fondo Negro Sólido `#0A0A0A`):**
   - Título en mayúsculas alineado a la izquierda.
   - Cuadrícula de 4 columnas x 2 filas (8 servicios: *Corte Clásico/Fade, Arreglo de Barba, Afeitado con Toalla Caliente, Diseño de Bigote, Limpieza Facial, Lavado Capilar, Corte Infantil, Combo Completo*).
   - Cada tarjeta incluye: icono minimalista superior, título en mayúsculas, descripción breve, precio y enlace interactivo *"Reservar corte →"* que abre WhatsApp con el mensaje prellenado del servicio exacto (`https://wa.me...`).

4. **Banner Tripartito de Valores (3 Columnas Full-Width):**
   - Tres fotografías oscuras lado a lado sin márgenes entre sí con textos superpuestos en mayúsculas: *"ATENCIÓN INDIVIDUAL"*, *"EQUIPO DE CALIDAD"*, *"ASESORÍA GRATUITA"*.

5. **Sección Autoridad / Maestro Barbero (Fondo Blanco Puro):**
   - Columna izquierda con título editorial, párrafo descriptivo, lista de 3 diferenciales con viñetas de icono y botón CTA.
   - Columna derecha con retrato recortado/integrado sobre fondo blanco, firma caligráfica en SVG animada y tarjeta flotante oscura con cita destacada (*"Eres tan bueno como tu último corte"*).

6. **Galería de Trabajos & Proceso (Fondo Blanco Puro):**
   - Título centrado y cuadrícula simétrica de 3x2 (6 fotografías de cortes y procesos en alta calidad) con botón inferior *"Ver más en Instagram / Reservar"*.

7. **Footer Minimalista (Fondo Negro Sólido):**
   - Logo, horarios de atención, dirección exacta, formulario/input rápido para enviar consulta directa a WhatsApp y barra legal inferior.

---

# GSAP CHOREOGRAPHY SPECIFICATIONS (COREOGRAFÍAS COMPLEJAS)
El Agente Desarrollador (Sonnet) debe implementar un archivo central `src/scripts/animations.ts` bien estructurado con `gsap.context()` para evitar fugas de memoria:

- **Hero Entrance Timeline:** Al cargar la página, revelar el titular mediante máscara (`clip-path` o desplazamiento vertical escalonado por líneas), hacer un zoom-out sutil (`scale: 1.1 -> 1`) en la imagen de fondo y desplegar los elementos del navbar en cascada.
- **Parallax & Collage Depth (Sección 2):** Vincular las fotos superpuestas a `ScrollTrigger` con `scrub: 1.2` para que se desplacen a distintas velocidades verticales creando profundidad 3D.
- **Animated Counters:** Al entrar en viewport, animar los números (`10`, `15`, `20`, `450`) desde `0` hasta su valor final con `ease: "power3.out"`.
- **Staggered Grid Reveal (Servicios y Galería):** Aparición coreografiada de las 8 tarjetas de servicios y las 6 fotos de galería usando `stagger: 0.08` y efectos hover magnéticos en los botones.
- **SVG Signature Draw (Sección 5):** Animar el trazo de la firma del barbero usando `strokeDashoffset` sincronizado con el scroll cuando el usuario llega a esa sección.
- **Microinteracciones en Botones:** Efecto magnético sutil al acercar el cursor y rotación de `45deg` en las flechas de los botones al hacer hover.

---

# EXECUTION PLAN (PASO A PASO)
1. **[Haiku]:** Inspecciona el directorio local actual para verificar si está vacío o si ya existen archivos.
2. **[Opus -> Sonnet]:** Inicializa el proyecto Astro con Tailwind CSS, instala `gsap` y `lucide-astro`, y crea la estructura de carpetas (`src/components`, `src/data`, `src/layouts`, `src/scripts`).
3. **[Sonnet]:** Crea el archivo `src/data/barberData.ts` con toda la información estructurada, precios y la función generadora de URLs de WhatsApp (`encodeURIComponent`).
4. **[Sonnet]:** Desarrolla los componentes modulares de las 7 secciones y el motor de animaciones en GSAP.
5. **[Haiku]:** Ejecuta `npm run build` y levanta el servidor de desarrollo local (`npm run dev`), verificando que no existan errores de TypeScript, rutas rotas ni advertencias en consola.
6. **[Opus]:** Entrega un resumen final con la estructura de archivos creada, la URL local (`localhost:4321`) y las instrucciones de dónde reemplazar el número de WhatsApp y las fotos finales.

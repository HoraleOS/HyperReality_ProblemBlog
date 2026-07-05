# Documentación Arquitectónica

## Tecnologías Principales

- **Astro**: Generador de sitios web estático-primero de alto rendimiento.
- **React**: Utilizado exclusivamente para elementos dinámicos en el lado del cliente ("islands" o islas) tales como el canvas 3D e interfaces interactivas complejas.
- **Tailwind CSS (v4)**: Framework de estilos moderno utilitario configurado mediante archivos CSS nativos.
- **TypeScript**: Configuración estricta para garantizar un tipado robusto.

## Organización de Directorios

- `src/assets/`: Importaciones de recursos estáticos.
- `src/components/ui/`: Componentes visuales puros y reutilizables (Botones, Inputs, Tarjetas).
- `src/components/layout/`: Plantillas estructurales comunes (Header, Footer, Navbar).
- `src/components/sections/`: Envoltorios de secciones de página (Hero, Servicios, Proyectos).
- `src/components/interactive/`: Componentes hidratados con JavaScript en el cliente (Menú Móvil, Modales).
- `src/features/seo/`: Generación de metadatos SEO, builders de OpenGraph y rutas alternativas.
- `src/features/cms/`: Adaptadores de comunicación y normalización con la API de WordPress Headless.
- `src/features/three/`: Componentes 3D aislados, canvas, model loaders y controladores de escena.
- `src/i18n/`: Configuración multilingüe, diccionarios de traducción y utilidades de idioma en URLs.
- `src/lib/`: Integraciones centrales de bajo nivel (logger estructurado, clases de error personalizadas).
- `src/styles/`: Tipografía centralizada, propiedades personalizadas de CSS (variables) y hojas de estilo de utilidades.

## Sistema de Diseño y Tema

Sistema de diseño centralizado utilizando variables de CSS en `src/styles/tokens.css` expuestas hacia el compilador de Tailwind CSS.

- **Color Principal**: `#0F3FFF` (Hyper Blue)
- **Tema Principal**: Dark Mode / Modo Oscuro (Por defecto)
- **Tema Secundario**: Light Mode / Modo Claro
- **Tipografía**: Clash Grotesk cargada centralizadamente desde Fontshare en los estilos globales. La escala global usa títulos en peso 700 hasta 160px, subtítulos en peso 400 hasta 64px, contenidos en peso 400 hasta 48px y destacados de contenido en peso 600.

## Soporte Multilingüe (i18n)

- Idioma predeterminado es `es`. Inglés (`en`) soportado de forma nativa.
- Todos los textos visibles se localizan dinámicamente mediante diccionarios clave-valor.
- Detección automática de idioma del navegador via `navigator.language` en `<head>` (script `is:inline`).
- Preferencia persistida en `localStorage` con clave `hr-lang`.
- La redirección a `/en/` ocurre de forma transparente bajo el preloader.

## Global Scroll and Motion Architecture

### Decisión arquitectónica

El sistema de scroll y animaciones del proyecto sigue la estrategia:

```
Native browser scroll + CSS position: sticky + GSAP ScrollTrigger + progressive enhancement
```

### Motivación

- El scroll nativo es la fuente única y global de desplazamiento.
- No se instala ni utiliza ningún motor de smooth scroll externo.
- GSAP ScrollTrigger sincroniza animaciones con el progreso real del scroll sin interceptarlo.
- El contenido es funcional sin JavaScript activo.

### Librerías explícitamente excluidas

No se instalarán ni usarán globalmente: Lenis, Locomotive Scroll, Framer Motion, react-spring ni ninguna librería de smooth scroll. El alias `@motion/*` apunta exclusivamente a `src/shared/motion/`.

### Responsabilidad de CSS

CSS controla estructura, layout, breakpoints, stacking contexts, overflow y estados visuales base. `position: sticky` se usa cuando CSS puede resolver el comportamiento sin JavaScript. `scroll-behavior: smooth` se limita a navegación por anchors.

### Responsabilidad de GSAP y ScrollTrigger

GSAP controla únicamente storytelling: timelines, reveals, opacity, transform (translate, scale, rotate), parallax moderado y secuencias de entrada/salida. No anima propiedades que generan layout recalculation: `top`, `left`, `width`, `height`, `margin`, `padding`.

### Arquitectura centralizada

```
src/shared/motion/
├── gsap.ts                — registro único de GSAP + ScrollTrigger
├── create-scroll-scene.ts — abstracción reutilizable para escenas
├── motion-preferences.ts  — detección de reduced motion y listeners
├── scroll-breakpoints.ts  — breakpoints de animación centralizados
└── types.ts               — tipos estrictos para configuraciones
```

Importar siempre desde `@motion/gsap` para garantizar el registro único del plugin.

### Estrategia mobile-first

- Mobile: scroll completamente nativo, sin parallax, sin Canvas 3D innecesario, sin timelines pesadas.
- Tablet y desktop: timelines más completas activadas mediante `gsap.matchMedia()`.
- Nunca cargar modelos 3D en mobile sin validación explícita de rendimiento.

### Reduced motion

`prefers-reduced-motion: reduce` se detecta centralmente en `motion-preferences.ts`. Cuando está activo: `createScrollScene` salta al estado final de la timeline (`progress(1)`), sin animación progresiva. No se repite esta lógica en cada componente.

### Ciclo de vida y limpieza

En componentes React: usar `gsap.context()` dentro de `useEffect` con cleanup en el return. `createScrollScene` retorna una función de cleanup que llama `trigger.kill()` y `timeline.kill()`. Nunca dejar triggers huérfanos ni acumular instancias entre navegaciones.

### Secciones cinematográficas — convención

```html
<section class="scroll-scene">
  <div class="scroll-scene__sticky">
    <div class="scroll-scene__media"></div>
    <div class="scroll-scene__content"></div>
  </div>
</section>
```

La altura de cada escena la define su contenido. No usar valores arbitrarios de `vh` sin justificación. La home usa pocas escenas cinematográficas clave.

### Estrategia de assets

Orden de preferencia por eficiencia:

1. Imagen estática responsive
2. Video corto optimizado
3. Animación DOM controlada por scroll
4. Secuencia de imágenes cuando esté justificado
5. 3D en tiempo real solo cuando la interacción lo requiera

### Uso de R3F

React Three Fiber permanece aislado en islands específicas bajo `src/features/three/`. No se integra en el sistema de scroll global. Se activa solo cuando existe necesidad de interacción 3D real.

### Compatibilidad con Astro

Astro controla estructura, HTML semántico, SEO y render inicial. React se usa solo para interacciones con estado o ciclo de vida complejo. Los componentes Astro simples pueden inicializar GSAP mediante scripts de módulo sin convertirse en islands React.

### Errores que deben evitarse

- Aplicar `will-change: transform` globalmente.
- Usar `ScrollTrigger.refresh()` indiscriminadamente.
- Crear ScrollTriggers fuera de un `gsap.context()` en React.
- Animar elementos sticky directamente (animar sus hijos internos).
- Instalar cualquier librería de smooth scroll global.
- Dejar timelines sin cleanup al desmontar componentes.

---

## Implementación actual de scroll — Home v2

### Escena compartida — `src/components/sections/HomeIntroScene.astro`

Hero y About forman una sola escena cinematográfica. El contenedor `[data-intro-track]` mide `280vh` y su hijo visual usa `position: sticky`, `top: 0` y `height: 100vh`. El scroll nativo permanece como única fuente de desplazamiento.

Un único ScrollTrigger conecta el recorrido completo con una timeline normalizada:

```js
ScrollTrigger.create({
  animation: timeline,
  trigger: track,
  start: 'top top',
  end: 'bottom bottom',
  scrub: 1.2,
  invalidateOnRefresh: true,
});
```

La escena prepara sus estados invisibles antes de retirar el preloader y espera `hr:preloader-done` antes de medir el layout. El preloader también persiste `data-preloader-done="true"` en `<html>` para evitar condiciones de carrera si el módulo de la escena termina de cargar después del evento. `Hero.astro` y `About.astro` son paneles de contenido reutilizables; no crean triggers propios.

### Secuencia visual

Las seis estatuas están superpuestas dentro de `[data-statue-group]`. El grupo mantiene un único glow centrado detrás de todos los frames y recorre una trayectoria descendente de izquierda a derecha mediante `xPercent`, `yPercent` y `scale`.

| Progreso    | Estado principal                                    |
| ----------- | --------------------------------------------------- |
| `0.00–0.14` | Hero y estatua inicial visibles                     |
| `0.12–0.72` | Cinco transiciones de frame en cascada              |
| `0.14–0.32` | Salida del contenido Hero                           |
| `0.52–0.80` | Entrada secuencial del contenido About              |
| `0.80–1.00` | Entrada individual de iconos y estabilización final |

Cada transición mantiene brevemente dos frames visibles: el anterior sale hacia la derecha y el siguiente entra desde la izquierda. No se animan propiedades que provoquen layout recalculation.

### Responsive y reduced motion

- Desktop amplio (`min-width: 1280px`): escena sticky completa de `280vh`.
- Mobile y tablet/iPad: Hero y About permanecen en flujo normal sin scroll cinematográfico.
- `prefers-reduced-motion: reduce`: se usa el mismo fallback en flujo normal incluso en desktop.

---

### Patrón estándar para nuevas secciones

Toda sección que requiera scroll animations debe seguir este patrón:

```js
// 1. Importar desde el alias centralizado
import { gsap, ScrollTrigger } from '@motion/gsap';
import { prefersReducedMotion } from '@motion/motion-preferences';

// 2. Estado inicial invisible (antes del preloader)
if (!prefersReducedMotion()) {
  gsap.set('[data-xxx-element]', { opacity: 0 });
}

// 3. Inicializar SOLO después del preloader
function initXxxAnimations() {
  if (prefersReducedMotion()) return;
  const section = document.querySelector < HTMLElement > '#xxx';
  if (!section) return;

  const ctx = gsap.context(() => {
    const tl = gsap.timeline();
    // ... fromTo tweens ...

    ScrollTrigger.create({
      animation: tl,
      trigger: section, // referencia directa, no selector string
      start: 'top top',
      end: '+=900',
      pin: true,
      scrub: 1.5,
      anticipatePin: 1,
    });
  }, section);

  return () => ctx.revert();
}

window.addEventListener(
  'hr:preloader-done',
  () => {
    ScrollTrigger.refresh();
    initXxxAnimations();
  },
  { once: true },
);
```

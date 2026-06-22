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
- **Tipografía**: Space Grotesk precargada centralizadamente en el Layout global.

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

### Regla de timing: esperar `hr:preloader-done`

Ninguna sección inicializa GSAP o ScrollTrigger directamente al cargar el módulo. Todas esperan el evento `hr:preloader-done` que despacha `Preloader.tsx` al completar su secuencia. Hacerlo antes produce mediciones de posición incorrectas porque `body.overflow: hidden` está activo durante el preloader.

```js
window.addEventListener('hr:preloader-done', () => {
  ScrollTrigger.refresh(); // re-mide posiciones con layout real
  initXxxAnimations();
}, { once: true });
```

`ScrollTrigger.refresh()` se llama una vez por sección que use ScrollTrigger, inmediatamente antes de inicializar sus triggers. Esto corrige coordenadas que pudieron calcularse con el DOM en estado de preloader.

---

### Hero — `src/components/sections/Hero.astro`

**Tipo:** Entrance animation + parallax de salida scrubado.

**Entrada:** Timeline GSAP clásica (no scrubada) que se dispara una vez al recibir `hr:preloader-done`. Anima imagen, headline, subtítulo, CTA y socials con `power3.out`.

**Salida (scroll-out parallax):** Tres ScrollTriggers independientes dentro del mismo `gsap.context()`, todos scrubados contra `#hero-section`:

| Target | Efecto | Start / End |
|---|---|---|
| `[data-hero-image]` | `yPercent: -15` (flota hacia arriba) | `top top` → `bottom top` |
| `[data-hero-headline]`, `[data-hero-label]` | `yPercent: -20` + `opacity: 0` | `center top` → `bottom top` |
| `[data-hero-subtitle]`, `[data-hero-cta]` | `yPercent: -15` + `opacity: 0` | `center top` → `bottom top` |

El contenido del hero se desvanece y asciende mientras el usuario baja. La imagen tiene un parallax más lento que el scroll, creando profundidad de capas.

**Import:** `import { gsap } from '@motion/gsap'` — `ScrollTrigger` no se importa directamente porque se usa como config inline `scrollTrigger: {}`. El plugin está registrado por `@motion/gsap` al cargarse.

---

### About — `src/components/sections/About.astro`

**Tipo:** Pin + scrub (experiencia tipo Apple).

**Comportamiento:** La sección se ancla (`pin: true`) cuando su borde superior toca el tope del viewport. Mientras el usuario continúa haciendo scroll 900px adicionales, la timeline avanza proporcionalmente (`scrub: 1.5`). Al completarse, la sección se desancla y el scroll continúa normalmente.

```js
ScrollTrigger.create({
  animation: tl,
  trigger: section,   // referencia directa al elemento, no selector
  start: 'top top',
  end: '+=900',
  pin: true,
  scrub: 1.5,
  anticipatePin: 1,
});
```

**Timeline:** Sin `ease` ni `defaults.ease` (irrelevante con scrub — la velocidad la dicta el scroll). Las `duration` relativas controlan el peso proporcional de cada paso dentro del recorrido total.

| Elemento | From | To | Posición relativa |
|---|---|---|---|
| `[data-about-label]` | `opacity:0, y:40` | visible | inicio |
| `[data-about-title]` | `opacity:0, y:80` | visible | `<0.2` |
| `[data-about-p1]` | `opacity:0, y:50` | visible | `<0.4` |
| `[data-about-p2]` | `opacity:0, y:50` | visible | `<0.3` |
| `[data-about-tags]` | `opacity:0, y:30` | visible | `<0.3` |
| `[data-about-image]` | `opacity:0, x:120, scale:0.92` | visible | `0` (paralelo desde el inicio) |

**Sin `clearProps`:** Con scrub la animación es bidireccional (avanza y retrocede con el scroll). `clearProps` rompería el retroceso.

**Import:** `import { gsap, ScrollTrigger } from '@motion/gsap'` — `ScrollTrigger` se usa directamente en `ScrollTrigger.create()` y `ScrollTrigger.refresh()`.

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
  const section = document.querySelector<HTMLElement>('#xxx');
  if (!section) return;

  const ctx = gsap.context(() => {
    const tl = gsap.timeline();
    // ... fromTo tweens ...

    ScrollTrigger.create({
      animation: tl,
      trigger: section,       // referencia directa, no selector string
      start: 'top top',
      end: '+=900',
      pin: true,
      scrub: 1.5,
      anticipatePin: 1,
    });
  }, section);

  return () => ctx.revert();
}

window.addEventListener('hr:preloader-done', () => {
  ScrollTrigger.refresh();
  initXxxAnimations();
}, { once: true });
```

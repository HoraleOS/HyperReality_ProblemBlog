# Technical Debt Log

## Estado actual

### TD-009 — Breakpoints heredados fuera de la tabla de device classes

**Evidencia.** Convive más de un juego de cortes para el mismo concepto: `src/shared/motion/scroll-breakpoints.ts` declara desktop en `min-width: 1024px`, mientras el resto de la interfaz usa `1280px`. En componentes coexisten `max-width: 759px`, `max-width: 767px`, `max-width: 1023px`, `max-width: 1279px`, `(orientation: landscape) and (max-width: 1279px)` y `(max-width: 1279px) and (orientation: landscape) and (max-height: 520px)` (`Hero.astro`, `About.astro`, `Products.astro`, `CustomerHighlights.astro`, `HomeIntroScene.astro`, `GlobalScrollIndicator.astro`, `ScrollHintLabel.astro`, `Preloader.tsx`, `DetailLanding.astro`).

**Impacto actual.** Un mismo viewport puede entrar en una variante de una sección y no en la equivalente de otra, y el corte de altura `520px` de las secciones no coincide con el límite `600px` que separa teléfono de tablet en horizontal. El shell de navegación ya está migrado a la tabla canónica; las secciones no.

**Criterio de cierre.** Toda media query de móvil o tablet en `src/` deriva de la tabla de `src/shared/responsive/device-classes.ts`, `scroll-breakpoints.ts` alinea su límite de desktop con `1280px` sin regresión en las escenas de GSAP, y los cinco proyectos de Playwright pasan.

## Estado del despliegue

La configuración de producción está versionada, pero el servicio existente de Render debe
sincronizar el Blueprint y desplegar estos cambios antes de considerar cerrado el estado operativo.
La verificación posterior debe confirmar Node 22.23.1, canonical HTTPS y `model/gltf-binary`.

## Controles vigentes

- El CMS de WordPress está conectado mediante REST API y el formulario usa Contact Form 7.
- React Three Fiber está integrado como una isla diferida, limitada a desktop y usuarios sin reducción de movimiento.
- Las animaciones respetan `prefers-reduced-motion` y las variantes responsive usan `gsap.matchMedia()` donde corresponde.
- La experiencia entre 1024 y 1279 px se mantiene deliberadamente en el layout adaptable sin escena 3D; es una decisión de producto y rendimiento, no una deuda técnica.
- El grafo completo de la escena 3D y su hidratación tienen presupuestos de tamaño verificados automáticamente después de cada build.
- La integridad SHA-256 del GLB fuente y del artefacto publicado en `dist` se valida durante el build.
- El Blueprint de Render versiona el build reproducible, publica `dist` y declara `model/gltf-binary` para los GLB.
- El guardián de consola E2E no ignora errores de React Three Fiber. La escena carga en desarrollo sin `dispatcher.getOwner is not a function`.
- Typecheck, ESLint, Prettier, build y Playwright forman parte del flujo de calidad del repositorio.
- Móvil y tablet están separados por orientación en una tabla única de device classes documentada en `docs/architecture.md`, con proyectos de Playwright por clase.
- El shell del menú siempre queda por encima del CTA flotante de las landings: el orden lo fijan `--z-nav-shell` y `--z-floating-cta` en `tokens.css`, verificado en E2E.
- El panel del menú solo recibe eventos de puntero cuando está abierto, incluso antes de hidratar la isla de React.
- Cambiar de tema con el menú abierto ya no reinicia la posición del panel: el color del botón se aplica en su propio efecto y la inicialización de GSAP solo depende de `position`.

## Historial de cierre

| ID     | Asunto                                           | Estado                                                      |
| ------ | ------------------------------------------------ | ----------------------------------------------------------- |
| TD-001 | Conexión con WordPress y Contact Form 7          | Resuelto                                                    |
| TD-002 | Integración de React Three Fiber y carga del GLB | Resuelto                                                    |
| TD-003 | Fallbacks de reducción de movimiento             | Resuelto                                                    |
| TD-004 | Variantes responsive con `gsap.matchMedia()`     | Resuelto                                                    |
| TD-005 | Error de desarrollo `dispatcher.getOwner`        | Resuelto y retirado de la lista de excepciones              |
| TD-006 | Chunk 3D superior a 500 kB                       | Resuelto mediante división real y presupuestos verificables |
| TD-007 | Tooling de calidad y configuración ESLint        | Resuelto                                                    |
| TD-008 | Comportamiento 1024–1279 px                      | Cerrado como decisión explícita de producto                 |

Las nuevas entradas solo deben añadirse con evidencia reproducible, impacto actual y un criterio de cierre verificable.

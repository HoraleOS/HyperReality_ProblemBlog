# Technical Debt Log

## Estado actual

No hay deuda técnica abierta en el código fuente al 2026-07-26.

## Estado del despliegue

La configuración de producción está versionada en GitHub Actions y publica el build de Astro en Managed Hosting for WordPress mediante SSH/rsync. El primer intento del 2026-08-04 llegó hasta el servidor y la autenticación terminó con `Permission denied (password,publickey)` y código `255`. El segundo intento del 2026-08-04, tras endurecer la validación de entradas, se detuvo antes del build con `SSH_HOST must contain only the hostname, without protocol, user, port or path`: el secreto `SSH_HOST` del environment `production` guarda un valor con protocolo, usuario, puerto, ruta o espacios.

El workflow usa el método documentado para este hosting: usuario y contraseña SSH/SFTP, sin llave privada. El estado operativo seguirá abierto hasta corregir `SSH_HOST` en el environment `production`, confirmar que `SSH_USER`, `SSH_PASSWORD`, `SSH_PORT` y `SSH_KNOWN_HOSTS` correspondan al login vigente de GoDaddy y completar un despliegue con la verificación HTTP aprobada. El build no es la causa del incidente y ningún cambio en el repositorio sustituye la corrección de esos valores.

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
- El panel del menú solo recibe eventos de puntero cuando está abierto, incluso antes de hidratar la isla de React, y queda fuera del orden de tabulación mediante `inert` mientras está cerrado.
- Ninguna frontera de device class vive fuera de la tabla canónica: los cortes `1023px`, `760px` y `759px` fueron migrados a `1279px`, `768px` y `767px` en `DetailLanding.astro`, `Footer.astro` y `Preloader.tsx`, y `scroll-breakpoints.ts` deriva sus consultas de `@responsive/device-classes`. Los cortes por altura `360px` y `520px` y los de ancho `380px`, `430px`, `480px`, `640px`, `900px`, `1024px` y `1180px` son refinamientos dentro de una clase, no fronteras.
- La tipografía compacta en horizontal crece con la pantalla mediante la escala de `tokens.css`, verificada en E2E como monótona de 568×320 a 1180×820.
- La guía "desliza para explorar" desaparece tras el primer scroll tanto en la home como en las landings de detalle.
- Cambiar de tema con el menú abierto ya no reinicia la posición del panel: el color del botón se aplica en su propio efecto y la inicialización de GSAP solo depende de `position`.

## Historial de cierre

| ID     | Asunto                                           | Estado                                                       |
| ------ | ------------------------------------------------ | ------------------------------------------------------------ |
| TD-001 | Conexión con WordPress y Contact Form 7          | Resuelto                                                     |
| TD-002 | Integración de React Three Fiber y carga del GLB | Resuelto                                                     |
| TD-003 | Fallbacks de reducción de movimiento             | Resuelto                                                     |
| TD-004 | Variantes responsive con `gsap.matchMedia()`     | Resuelto                                                     |
| TD-005 | Error de desarrollo `dispatcher.getOwner`        | Resuelto y retirado de la lista de excepciones               |
| TD-006 | Chunk 3D superior a 500 kB                       | Resuelto mediante división real y presupuestos verificables  |
| TD-007 | Tooling de calidad y configuración ESLint        | Resuelto                                                     |
| TD-008 | Comportamiento 1024–1279 px                      | Cerrado como decisión explícita de producto                  |
| TD-009 | Breakpoints heredados fuera de la tabla          | Resuelto migrando fronteras y derivando `scroll-breakpoints` |

Las nuevas entradas solo deben añadirse con evidencia reproducible, impacto actual y un criterio de cierre verificable.

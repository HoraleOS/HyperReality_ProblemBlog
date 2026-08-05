# Technical Debt Log

## Estado actual

Hay una deuda abierta de cobertura al 2026-08-05: TD-010, las comprobaciones de la escena 3D que dependen de GPU no se ejecutan en runners sin GPU.

## Estado del despliegue

La configuración de producción está versionada en GitHub Actions y publica el build de Astro en Managed Hosting for WordPress mediante SSH/rsync. El primer intento del 2026-08-04 llegó hasta el servidor y la autenticación terminó con `Permission denied (password,publickey)` y código `255`. El segundo intento del 2026-08-04, tras endurecer la validación de entradas, se detuvo antes del build con `SSH_HOST must contain only the hostname, without protocol, user, port or path`: el secreto `SSH_HOST` del environment `production` guarda un valor con protocolo, usuario, puerto, ruta o espacios.

El tercer intento, del 2026-08-05 sobre el commit `986ace3`, superó la validación de entradas y el build, y se detuvo en el paso `Configure SSH known hosts` con `SSH_KNOWN_HOSTS has no entry for the configured host and port`. El workflow busca la entrada como `$SSH_HOST` cuando `SSH_PORT` es 22 y como `[$SSH_HOST]:$SSH_PORT` en cualquier otro caso, así que el secreto guarda un `known_hosts` generado para un puerto distinto al almacenado en `SSH_PORT`, o sin el formato que produce `ssh-keyscan -p <SSH_PORT> <SSH_HOST>`.

El workflow usa el método documentado para este hosting: usuario y contraseña SSH/SFTP, sin llave privada. El secreto `SSH_PRIVATE_KEY` del environment `production` no tiene consumidor, porque `SSH_OPTS` fuerza `PubkeyAuthentication=no`. El estado operativo seguirá abierto hasta regenerar `SSH_KNOWN_HOSTS` con el puerto vigente, confirmar que `SSH_USER`, `SSH_PASSWORD` y `SSH_PORT` correspondan al login vigente de GoDaddy y completar un despliegue con la verificación HTTP aprobada. El build no es la causa del incidente y ningún cambio en el repositorio sustituye la corrección de esos valores.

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
| TD-010 | Sombreado de la estatua sin verificar en CI      | Abierto                                                      |

Las nuevas entradas solo deben añadirse con evidencia reproducible, impacto actual y un criterio de cierre verificable.

## TD-010 · Sombreado de la estatua sin verificar en CI

`ubuntu-latest` no tiene GPU, así que Chromium resuelve WebGL 2 con el rasterizador por software SwiftShader. Con esa ruta la escena se compone casi negra: medido el 2026-08-05 con `--use-gl=angle --use-angle=swiftshader`, la proporción de píxeles visibles del canvas se estabiliza en `0.00203`, diez veces por debajo del umbral `0.02`, mientras que la misma página sobre GPU dedicada da `0.11551`. Cada captura del canvas cuesta entre 2,8 y 5,0 segundos, de modo que la comprobación además es cara.

El mismo commit `986ace3` dejó CI en verde en `hector-phase-2` y en rojo en `alan` y `main` el 2026-08-05, con fallos distintos en cada corrida: primero la opacidad del host tras recuperar el contexto, después el ancho del canvas tras redimensionar el viewport, que quedó en `2160` sin crecer durante los 20 segundos de espera. Localmente esas mismas operaciones tardan 737 ms el redimensionado y 1,2 segundos la recuperación, incluso por la ruta ANGLE con SwiftShader. No es un defecto de la escena: es el hilo principal saturado rasterizando por software mientras se le pide relayout y recarga del GLB.

Por eso `tests/e2e/smoke.spec.ts` ejecuta la medición de píxeles, el redimensionado del canvas y la recuperación tras `WEBGL_lose_context` solo cuando `WEBGL_debug_renderer_info` reporta una GPU real, y anota `escena-3d-no-verificada` en el resto. Siguen corriendo en todos los entornos la integridad SHA-256 del GLB, el `content-type`, `statueStatus`, el canvas visible y un drawing buffer de tamaño mayor que cero, que prueba que el contexto WebGL existe de verdad.

Consecuencia: hoy CI no detiene una regresión que deje la estatua en negro, que rompa el seguimiento del canvas al redimensionar o que impida recuperarse de una pérdida de contexto, siempre que el modelo siga cargando. Sí las detiene una corrida local headed.

Criterio de cierre: ejecutar la suite en un runner con GPU o adoptar un servicio de regresión visual, y volver a exigir el umbral `0.02`, el redimensionado y la recuperación de contexto en todos los entornos.

Pendiente relacionado: revisar si el sombreado casi negro bajo SwiftShader afecta también a usuarios reales con GPU bloqueada o en máquinas virtuales.

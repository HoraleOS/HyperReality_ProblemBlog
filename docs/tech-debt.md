# Technical Debt Log

## Estado actual

Hay dos deudas abiertas al 2026-08-05: TD-010, las comprobaciones de la escena 3D que dependen de GPU no se ejecutan en runners sin GPU; y TD-011, el CDN cachea el HTML durante 31 días y los visitantes no ven los despliegues.

## Estado del despliegue

La configuración de producción está versionada en GitHub Actions y publica el build de Astro en Managed Hosting for WordPress mediante SSH/rsync. **El despliegue quedó operativo el 2026-08-05**: el run `Deploy production` número 10, sobre el commit `f4ae7b9`, completó los quince pasos, incluida la verificación HTTP.

La causa raíz de los nueve intentos fallidos anteriores fue una migración de GoDaddy: el hostname SSH/SFTP cambió al patrón `<id>.<región>.ssh.myftpupload.com`, marcado como `UPDATED` en el panel de hosting y anunciado como "nuevo patrón de dominios temporales". Los secretos `SSH_HOST` y `SSH_KNOWN_HOSTS` seguían apuntando al servidor anterior, así que el paso `Configure SSH known hosts` no encontraba la entrada. El workflow busca esa entrada como `$SSH_HOST` cuando `SSH_PORT` es 22 y como `[$SSH_HOST]:$SSH_PORT` en cualquier otro caso.

La corrección consistió en regenerar `SSH_HOST`, `SSH_PORT` y `SSH_KNOWN_HOSTS` contra el host vigente, con `ssh-keyscan -p 22 <host>` y validando el resultado con `ssh-keygen -F` antes de guardarlo. `SSH_USER` y `SSH_PASSWORD` no se tocaron y resultaron correctos: la autenticación pasó sin regenerar el login de GoDaddy. Ni el build ni el código fueron causa del incidente.

Queda una lección operativa: entre el 2026-07-28 y el 2026-08-05 el sitio se publicó a mano mientras el pipeline fallaba en silencio, porque `deploy-production.yml` y `ci.yml` disparan en paralelo sin dependencia entre sí y nadie revisaba los runs. Un `main` rojo no detiene una publicación, y un despliegue fallido no detiene un merge.

El Blueprint de Render se retiró el 2026-08-06 porque ese entorno ya no se usa. Producción se publica únicamente desde GitHub Actions hacia GoDaddy, y con el Blueprint se retiraron también los respaldos `RENDER_EXTERNAL_URL` de `astro.config.mjs` y `scripts/validate-build.mjs`: ambos resuelven `SITE_URL` y, en su defecto, el dominio de producción.

El workflow usa el método documentado para este hosting: usuario y contraseña SSH/SFTP, sin llave privada. El secreto `SSH_PRIVATE_KEY` del environment `production` no tiene consumidor, porque `SSH_OPTS` fuerza `PubkeyAuthentication=no`, y debe eliminarse: es una credencial vigente que nadie usa.

## Controles vigentes

- El CMS de WordPress está conectado mediante REST API y el formulario usa Contact Form 7.
- React Three Fiber está integrado como una isla diferida, limitada a desktop y usuarios sin reducción de movimiento.
- Las animaciones respetan `prefers-reduced-motion` y las variantes responsive usan `gsap.matchMedia()` donde corresponde.
- La experiencia entre 1024 y 1279 px se mantiene deliberadamente en el layout adaptable sin escena 3D; es una decisión de producto y rendimiento, no una deuda técnica.
- El grafo completo de la escena 3D y su hidratación tienen presupuestos de tamaño verificados automáticamente después de cada build.
- La integridad SHA-256 del GLB fuente y del artefacto publicado en `dist` se valida durante el build.
- Cada landing de artículo se audita después del build: prosa con texto real, con algún bloque de contenido, sin scripts, iframes, contenedores, clases ni atributos heredados del editor, y con identificadores de encabezado únicos.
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
| TD-011 | El CDN cachea el HTML 31 días                    | Abierto                                                      |

Las nuevas entradas solo deben añadirse con evidencia reproducible, impacto actual y un criterio de cierre verificable.

## TD-010 · Sombreado de la estatua sin verificar en CI

`ubuntu-latest` no tiene GPU, así que Chromium resuelve WebGL 2 con el rasterizador por software SwiftShader. Con esa ruta la escena se compone casi negra: medido el 2026-08-05 con `--use-gl=angle --use-angle=swiftshader`, la proporción de píxeles visibles del canvas se estabiliza en `0.00203`, diez veces por debajo del umbral `0.02`, mientras que la misma página sobre GPU dedicada da `0.11551`. Cada captura del canvas cuesta entre 2,8 y 5,0 segundos, de modo que la comprobación además es cara.

El mismo commit `986ace3` dejó CI en verde en `hector-phase-2` y en rojo en `alan` y `main` el 2026-08-05, con fallos distintos en cada corrida: primero la opacidad del host tras recuperar el contexto, después el ancho del canvas tras redimensionar el viewport, que quedó en `2160` sin crecer durante los 20 segundos de espera. Localmente esas mismas operaciones tardan 737 ms el redimensionado y 1,2 segundos la recuperación, incluso por la ruta ANGLE con SwiftShader. No es un defecto de la escena: es el hilo principal saturado rasterizando por software mientras se le pide relayout y recarga del GLB.

Por eso `tests/e2e/smoke.spec.ts` ejecuta la medición de píxeles, el redimensionado del canvas y la recuperación tras `WEBGL_lose_context` solo cuando `WEBGL_debug_renderer_info` reporta una GPU real, y anota `escena-3d-no-verificada` en el resto. Siguen corriendo en todos los entornos la integridad SHA-256 del GLB, el `content-type`, `statueStatus`, el canvas visible y un drawing buffer de tamaño mayor que cero, que prueba que el contexto WebGL existe de verdad.

Consecuencia: hoy CI no detiene una regresión que deje la estatua en negro, que rompa el seguimiento del canvas al redimensionar o que impida recuperarse de una pérdida de contexto, siempre que el modelo siga cargando. Sí las detiene una corrida local headed.

Criterio de cierre: ejecutar la suite en un runner con GPU o adoptar un servicio de regresión visual, y volver a exigir el umbral `0.02`, el redimensionado y la recuperación de contexto en todos los entornos.

Pendiente relacionado: revisar si el sombreado casi negro bajo SwiftShader afecta también a usuarios reales con GPU bloqueada o en máquinas virtuales.

## TD-011 · El CDN cachea el HTML 31 días

Medido el 2026-08-05, justo después de un despliegue exitoso: `https://hyperrealitycompany.com/` responde con `Server: cloudflare`, `CF-Cache-Status: HIT`, `Age: 14432`, `Last-Modified: Tue, 28 Jul 2026` y `Cache-Control: public, max-age=2678400`, es decir 31 días. Ese HTML cacheado referencia `highlights.CTIp7JiV.css` y `Footer.DvhLuzlt.css`, mientras que la misma URL con `Cache-Control: no-cache` y parámetro de invalidación devuelve `media.nw1LjR8M.css` y `Footer.CfoWWzZT.css`, los del build vigente. El origen está actualizado y el CDN sirve una copia de hace más de una semana.

El HTML no debe cachearse con la misma política que los assets. Los archivos bajo `/_astro/` llevan hash en el nombre y toleran `max-age` largo; el HTML que los referencia necesita revalidación para que un despliegue sea visible.

Esto además invalida la garantía del paso `Verify production over HTTP` del workflow: envía `Cache-Control: no-cache` y `?deploy=<sha>`, así que esquiva el CDN y aprueba comprobando el origen, no lo que recibe un visitante. Un despliegue puede reportarse correcto mientras el público sigue viendo la versión anterior.

Criterio de cierre: servir el HTML con revalidación en vez de `max-age` de 31 días, purgar el CDN como parte del despliegue, y añadir a la verificación HTTP una comprobación sin cabeceras de invalidación que confirme lo que realmente recibe un visitante.

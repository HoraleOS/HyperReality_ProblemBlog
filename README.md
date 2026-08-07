# Hyper Reality Website v2

Sitio corporativo bilingüe de Hyper Reality Company, construido con una arquitectura Astro-first. Combina contenido estático optimizado, landings de productos y portafolio, animaciones con scroll, experiencias 3D y conexión con WordPress Headless.

## Estado actual

El proyecto se encuentra en desarrollo activo y cuenta con:

- Home completa en español e inglés.
- Landings dinámicas de productos: 3D CGI, Realidad Aumentada, Realidad Virtual e Inteligencia Artificial.
- Landings bilingües de portafolio por industria con historias de clientes y contenido multimedia.
- Escena 3D interactiva, animaciones GSAP y soporte para `prefers-reduced-motion`.
- Tema oscuro y claro, navegación responsive e internacionalización ES/EN.
- Blog y formulario de contacto conectados con WordPress.
- Pipeline local para convertir y optimizar imágenes y videos.
- Pruebas end-to-end con Playwright y despliegue automatizado desde `main`.

## Stack

- Astro 7.0.6
- React 19.2.7
- TypeScript 6.0.3
- Tailwind CSS 4.3.1
- GSAP 3.15
- Three.js, React Three Fiber y Drei
- ESLint, Prettier y Playwright
- Node.js 22.23.1

## Arquitectura

- Astro genera la estructura, el HTML semántico, las rutas y el contenido inicial.
- React se reserva para islas con estado o ciclo de vida complejo.
- `src/config/` centraliza productos, industrias, highlights y contenido estructurado.
- `src/i18n/` contiene los diccionarios y utilidades ES/EN.
- `src/shared/motion/` centraliza GSAP, ScrollTrigger y preferencias de movimiento.
- `src/shared/responsive/` define las cinco clases de dispositivo del proyecto.
- `src/features/cms/` integra el blog y Contact Form 7 de WordPress.
- `src/features/three/` aísla las escenas y controladores 3D.
- `public/media/` contiene los recursos finales servidos por las landings.

Consulta [docs/architecture.md](docs/architecture.md) para las decisiones de layout, responsive, scroll, animaciones, tema e i18n.

## Rutas principales

| Contenido  | Español              | Inglés                  |
| ---------- | -------------------- | ----------------------- |
| Home       | `/`                  | `/en/`                  |
| Producto   | `/productos/[slug]/` | `/en/products/[slug]/`  |
| Portafolio | `/portfolio/[slug]/` | `/en/portfolio/[slug]/` |

## Configuración local

1. Instala Node.js 22.23.1 y `ffmpeg`/`ffprobe` si trabajarás con medios.
2. Instala dependencias:

   ```sh
   npm ci
   ```

3. Crea `.env` a partir de `.env.example`:

   ```env
   SITE_URL=https://hyperrealitycompany.com
   WP_API_URL=https://hyperrealitycompany.com
   ```

4. Inicia el entorno local:

   ```sh
   npm run dev
   ```

## Scripts

| Comando                  | Propósito                                      |
| ------------------------ | ---------------------------------------------- |
| `npm run dev`            | Servidor local de Astro                        |
| `npm run typecheck`      | Validación de Astro y TypeScript               |
| `npm run lint`           | Reglas de ESLint y accesibilidad estática      |
| `npm run format:check`   | Validación de formato con Prettier             |
| `npm run build`          | Build de producción y validación del resultado |
| `npm run preview`        | Vista local del directorio `dist/`             |
| `npm run test:e2e`       | Suite responsive de Playwright                 |
| `npm run optimize:media` | Conversión de medios crudos a formatos web     |

## Pipeline multimedia

Las tarjetas detectan automáticamente los archivos finales ubicados en `showcase/` e `image/`. El frontend reproduce video `.mp4` o `.webm` y acepta imágenes `.jpg`, `.jpeg`, `.png` o `.webp`; archivos `.mov` no son formatos finales válidos.

Los originales se colocan en la subcarpeta `raw/` y se procesan con:

```sh
npm run optimize:media
```

El script conserva la proporción, evita aumentar la resolución, limita el lado más largo a 1920 px, genera MP4 H.264 con `faststart` y crea un poster JPG. Los originales en `raw/` no se versionan ni se publican en producción.

Además genera las variantes responsive que consumen `SmartVideo` y `SmartImage`:

- Video: `nombre.480.mp4`, `nombre.720.mp4` y `nombre.1080.mp4`, con CRF y techo de bitrate por escalón. El escalón se mide sobre el lado corto, así que funciona igual en horizontal y en vertical. Nunca se escala hacia arriba.
- Imagen: `nombre.<ancho>.avif` y `nombre.<ancho>.webp` en los anchos 480, 960, 1440 y el ancho nativo. Las imágenes con canal alfa solo generan WebP, porque el codificador AVIF de ffmpeg descarta la transparencia.
- Poster: si una carpeta con video no tiene ninguna imagen, se extrae el primer fotograma.

El script es idempotente y reanudable: omite lo que ya está al día. Opciones útiles:

```sh
npm run optimize:media -- --dry-run
npm run optimize:media -- --only=portfolio/salud
npm run optimize:media -- --videos --force
```

Los escalones `480 / 720 / 1080` y los anchos `480 / 960 / 1440` están declarados en `scripts/optimize-media.mjs` y en `src/shared/media/types.ts`. Deben mantenerse iguales en ambos archivos: el resolvedor de build solo emite las variantes que encuentra en disco, y una variante fuera de esos escalones nunca se serviría.

Todo el sitio sigue funcionando aunque las variantes no existan todavía: `src/lib/media.ts` comprueba el disco en tiempo de build y cae al archivo maestro cuando falta un escalón.

Consulta [public/media/README.md](public/media/README.md) para el uso diario y [docs/media-pipeline.md](docs/media-pipeline.md) para la referencia técnica completa.

## Carga diferida de medios

`SmartVideo` no emite `src` ni `<source>` en el HTML: publica el catálogo de renditions en un atributo `data-` y deja que `src/shared/media/smart-video.ts` decida. El controlador es global para toda la página y aplica:

- Carga solo al acercarse al viewport, y elige la rendition según el tamaño real del elemento, el `devicePixelRatio` (con tope en 2) y `navigator.connection` (`saveData` y `effectiveType` fuerzan el escalón más bajo).
- Un presupuesto compartido de reproducciones simultáneas: 1 en móvil y tablet, 4 en escritorio. Al superarlo pausa la más antigua.
- Pausa al salir del viewport y al ocultarse la pestaña, con reanudación al volver.
- Sin autoplay cuando el usuario pide `prefers-reduced-motion`; la reproducción manual sigue disponible.

## Responsive y temas

El proyecto diferencia `mobile-portrait`, `mobile-landscape`, `tablet-portrait`, `tablet-landscape` y `desktop`. Los cambios visuales deben comprobarse en las cinco clases, en tema oscuro y claro, sin overflow horizontal y respetando reduced motion.

## Calidad obligatoria

Antes de integrar cambios:

```sh
npm run lint
npm run typecheck
npm run format:check
npm run build
```

Para cambios visuales o de navegación también se debe ejecutar `npm run test:e2e` o verificar manualmente los viewports afectados.

## Despliegue

`.github/workflows/deploy-production.yml` ejecuta producción con cada push a `main` o mediante `workflow_dispatch` desde esa misma rama. GitHub Actions compila y valida `dist/`, sube una release a un servidor externo por SSH/rsync, la activa de forma atómica, verifica el sitio por HTTP y restaura la versión anterior si la comprobación falla.

GitHub coordina el despliegue, pero no aloja el sitio. La configuración actual asume Managed Hosting for WordPress de GoDaddy y usa el acceso SSH/SFTP por contraseña, además de `known_hosts` estricto. La llave privada `SSH_PRIVATE_KEY` no forma parte de este flujo.

El environment `production` de GitHub debe definir:

- Variables: `SITE_URL` y `WP_API_URL`.
- Secretos:
  - `SSH_HOST`: solo el hostname, por ejemplo `nombre.prod.region.secureserver.net`. Sin `ssh://`, sin `usuario@`, sin `:puerto`, sin rutas y sin espacios ni saltos de línea.
  - `SSH_USER`: solo el usuario SSH/SFTP creado en GoDaddy, sin `@host` y sin espacios.
  - `SSH_PASSWORD`: la contraseña de ese mismo usuario.
  - `SSH_PORT`: solo el número de puerto, normalmente `22`.
  - `SSH_KNOWN_HOSTS`: la salida de `ssh-keyscan -p <SSH_PORT> <SSH_HOST>`, que debe incluir la entrada del host y puerto configurados.

No se debe copiar el comando completo `ssh usuario@host -p puerto` dentro de ninguno de los secretos. Cuando se crea un nuevo login SSH/SFTP en GoDaddy, el usuario y la contraseña anteriores se eliminan; por eso `SSH_USER` y `SSH_PASSWORD` deben actualizarse juntos en el environment `production`.

El workflow valida el formato de esas entradas y prueba la autenticación antes de ejecutar rsync. Cada mensaje señala el secreto y el defecto concreto:

- `SSH_HOST contains @ | : | /` o `SSH_USER contains @`: el valor guardado incluye partes que pertenecen a otro secreto. Se corrige separando usuario, hostname y puerto.
- `SSH_HOST contains spaces or line breaks`: el valor tiene un espacio o un salto de línea, normalmente por copiar y pegar. Se corrige reescribiendo el secreto en una sola línea.
- `SSH_KNOWN_HOSTS has no entry for the configured host and port`: el `known_hosts` no corresponde al host o al puerto configurados. Se corrige regenerándolo con `ssh-keyscan`.
- `Permission denied (password,publickey)` o código `255`: credenciales desactualizadas o acceso SSH deshabilitado en el hosting. No indica un fallo del build ni que GitHub esté alojando el sitio.

Ninguno de esos errores se corrige desde el repositorio: los valores viven en el environment `production` de GitHub.

## Flujo de ramas

- `main` debe permanecer estable y desplegable.
- El trabajo se realiza en ramas independientes y se integra después de validar el diff.
- Los commits deben estar en español, en imperativo y sin atribuciones a herramientas de IA.
- No deben subirse archivos crudos, secretos, `.env`, `dist/` ni artefactos de pruebas.

## Documentación

- [Arquitectura](docs/architecture.md)
- [Pipeline multimedia](docs/media-pipeline.md)
- [Deuda técnica](docs/tech-debt.md)

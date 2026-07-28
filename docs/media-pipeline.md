# Pipeline de video/imagen en páginas de detalle

Cómo tienen que llegar los archivos de video/imagen y qué correr para que
aparezcan bien recortados, comprimidos y con la orientación correcta en
`DetailLanding.astro` (hero, tarjetas de cliente) y en las cards de
`Products.astro`.

## Requisitos

- `ffmpeg` y `ffprobe` instalados y en el `PATH` del sistema (el script los
  invoca como binarios externos, no como dependencia de npm).

## Estructura de carpetas

Todo vive bajo `public/media/{products|portfolio}/{slug}/...`. Hay tres tipos
de carpeta según qué la consume:

| Carpeta                              | Quién la lee                                                        | Contenido esperado                          |
| ------------------------------------ | ------------------------------------------------------------------- | ------------------------------------------- |
| `{slug}/hero/`                       | `src/config/products.ts` (campos `video`/`poster`, cableado a mano) | Un video + poster para el hero del producto |
| `{slug}/{clientStorySlug}/showcase/` | `findMedia()` en `DetailLanding.astro` (automático)                 | Video o imagen de la tarjeta "showcase"     |
| `{slug}/{clientStorySlug}/image/`    | `findMedia()` en `DetailLanding.astro` (automático)                 | Video o imagen de la tarjeta "image"        |

`{clientStorySlug}` es el `slug` que pusiste en `clientStories` dentro de
`src/config/products.ts` (ej. `kia`, `oakland`). Portfolio usa el mismo
patrón bajo `public/media/portfolio/{slug}/showcase/`.

Dentro de cada una de esas carpetas debe existir una subcarpeta `raw/` con el
archivo original tal como sale de cámara/celular — ahí es donde arrastras el
archivo nuevo. El resto (`.gitkeep`, el `.mp4`/`.jpg` final) lo genera el
script, no se sube a mano.

```
public/media/products/3d-cgi/kia/showcase/
├── raw/
│   └── kia-original.mov      ← vos ponés esto
├── Kia.mp4                    ← generado
└── Kia.jpg                    ← generado (poster, primer frame)
```

## Paso a paso para agregar un video o imagen nuevo

1. Crea (si no existe) la carpeta `raw/` dentro de la carpeta que corresponda
   (`hero/`, `{clientSlug}/showcase/` o `{clientSlug}/image/`).
2. Copia ahí el archivo tal cual, sin editar. Formatos aceptados:
   - Video: `.mov`, `.mp4`, `.m4v`, `.webm`, `.mkv`, `.avi`
   - Imagen: `.jpg`, `.jpeg`, `.png`, `.webp`, `.tif`, `.tiff`, `.heic`
3. Corre desde la raíz del proyecto:
   ```
   npm run optimize:media
   ```
4. El script recorre **todas** las carpetas `raw/` que encuentre bajo
   `public/media/`, procesa lo pendiente y deja el resultado un nivel arriba
   de `raw/` (junto a ella, no dentro).
5. Si es para un cliente nuevo, agrega la entrada en `clientStories` dentro
   de `src/config/products.ts` con el mismo `slug` que usaste en la carpeta
   — eso es lo único que necesita tocarse en código; el video/imagen se
   detecta solo por convención de carpeta.
6. Corre `npx astro check` (gate estándar del proyecto) y revisa la página
   en `npm run dev`.

## Qué hace exactamente `optimize:media`

- **Video** → recorta al centro a una relación de aspecto fija según la
  orientación detectada con `ffprobe` (alto ≥ ancho → **1080×1920**
  vertical; si no, **1920×1080** horizontal), reescala con
  `force_original_aspect_ratio=increase` + `crop`, codifica en H.264
  (`crf 23`, `preset slow`, `yuv420p`) con audio AAC 128k y `+faststart`
  para que arranque a reproducir sin esperar la descarga completa. Genera
  además un poster `.jpg` tomando el primer frame del video ya procesado.
- **Imagen** → reescala (si mide más de 1920px de ancho) y convierte a
  `.jpg` con `ffmpeg -q:v 3`.
- Es **incremental**: solo procesa lo que encuentra en carpetas `raw/`; si
  ya corriste el script antes y no agregaste nada nuevo, no hace nada.
- El resultado se pisa siempre (`-y` en ffmpeg): si necesitas reprocesar un
  archivo, simplemente vuelve a correr `npm run optimize:media`.

## Por qué el recorte fijo importa (orientación automática en el frontend)

El frontend (`DetailVideoShell.astro` + el script de `DetailLanding.astro`)
lee `video.videoWidth`/`video.videoHeight` en cuanto el video carga metadata
y decide solo:

- pone `data-video-orientation="portrait"` o `"landscape"` en el frame,
- setea `--detail-video-aspect: {width} / {height}` como custom property CSS,

y el CSS (`aspect-ratio: var(--detail-video-aspect, 16/9)` + los distintos
tamaños por breakpoint) se ajusta solo. **No hay que configurar nada a mano
para portrait vs landscape** — con que el video ya venga recortado a 9:16 o
16:9 por el script alcanza, el resto es automático.

## Diferencia clave: hero vs showcase/image

- **Hero** (`{slug}/hero/`): la ruta al `.mp4`/`.jpg` se escribe a mano en
  `src/config/products.ts` (`video:` / `poster:`). Si el archivo no existe
  en esa ruta exacta, `Products.astro` detecta `hasVideo: false` (con
  `fs.existsSync`) y no intenta reproducir nada roto.
- **Showcase / image**: no se declara ninguna ruta en config — `findMedia()`
  busca sola cualquier archivo de imagen o video dentro de la carpeta y
  arma la URL. Si dejas la carpeta vacía (solo con `.gitkeep`), la tarjeta
  cae al fallback `data-detail-device-fill` (bloque de color con el nombre
  del cliente), no rompe la página.

## Dónde termina cada video una vez optimizado

Cualquier `video` que llegue a `DetailCardShowcase.astro` o
`DetailCardImage.astro` se renderiza con el mismo componente
`DetailVideoShell.astro` que usa el hero: controles custom completos (play,
progreso, tiempo, mute, expandir a modal), no el `<video controls>` nativo
del navegador.

# Pipeline de video e imagen

Referencia para preparar los recursos que usan `DetailLanding.astro`, `Products.astro` y `CustomerHighlights.astro`.

## Requisitos

- `ffmpeg` y `ffprobe` instalados y disponibles en el `PATH`.
- Node.js 22.23.1 y dependencias instaladas con `npm ci`.

Los binarios multimedia son herramientas del sistema y no dependencias de npm.

## Estructura de carpetas

Todo vive bajo `public/media/products/` o `public/media/portfolio/`.

| Carpeta                                      | Consumidor                                         | Contenido esperado                                  |
| -------------------------------------------- | -------------------------------------------------- | --------------------------------------------------- |
| `products/<producto>/hero/`                  | `src/config/products.ts`                           | Video y poster del hero del producto                |
| `portfolio/<industria>/collage/`             | `CustomerHighlights.astro` y `DetailLanding.astro` | Video o imagen de la industria en el home y su hero |
| `<producto-o-industria>/<cliente>/showcase/` | `findMedia()` en `DetailLanding.astro`             | Pieza principal de la historia del cliente          |
| `<producto-o-industria>/<cliente>/image/`    | `findMedia()` en `DetailLanding.astro`             | Segunda pieza visual de la historia                 |

El slug de cada cliente debe coincidir con `clientStories` en:

- `src/config/products.ts` para productos.
- `src/config/portfolioLandings.ts` para industrias.

`collage/` no crea una historia adicional. Su recurso alimenta la tarjeta de la industria en el home y el hero de su landing. Como la tarjeta del home usa una proporción vertical, conviene que los collages se produzcan en vertical para evitar un encuadre demasiado cerrado.

Cada slot puede incluir una subcarpeta `raw/` para los originales:

```text
public/media/portfolio/educacion-universidades/uvg/showcase/
├── raw/
│   └── UVG-original.mov
├── UVG.mp4
└── UVG.jpg
```

Los archivos de `raw/` están ignorados por Git y todas esas carpetas se excluyen del rsync de producción. Solo los archivos finales deben versionarse y publicarse.

## Formatos

### Entradas aceptadas por el optimizador

- Video: `.mov`, `.mp4`, `.m4v`, `.webm`, `.mkv`, `.avi`
- Imagen: `.jpg`, `.jpeg`, `.png`, `.webp`, `.tif`, `.tiff`, `.heic`

### Salidas aceptadas por el frontend

- Video: `.mp4`, `.webm`
- Imagen: `.jpg`, `.jpeg`, `.png`, `.webp`

Un `.mov` puede procesarse, pero no debe quedar como archivo final: `src/lib/media.ts` no lo resuelve y los navegadores no ofrecen compatibilidad uniforme.

## Procesar archivos

1. Crea `raw/` dentro del slot correspondiente.
2. Copia ahí el original.
3. Ejecuta:

   ```sh
   npm run optimize:media
   ```

4. Revisa el MP4/JPG generado un nivel arriba de `raw/`.
5. Elimina archivos finales anteriores que ya no deban resolverse.
6. Si es un cliente nuevo, agrega el mismo slug a `clientStories` en la configuración de producto o industria.
7. Ejecuta `npm run typecheck`, `npm run build` y una revisión visual.

El script recorre todas las carpetas `raw/` bajo `public/media/` y sobrescribe resultados con el mismo nombre base.

## Transformaciones

### Video

- Conserva la proporción y orientación del original.
- No recorta ni aumenta la resolución.
- Limita el lado más largo a 1920 px y garantiza dimensiones pares.
- Codifica H.264 High, `yuv420p`, CRF 23 y preset `slow`.
- Codifica audio AAC a 128 kbps cuando existe.
- Añade `faststart`.
- Genera un poster JPG desde el primer frame del MP4 final.

### Imagen

- Conserva la proporción.
- No recorta ni aumenta la resolución.
- Limita el lado más largo a 1920 px.
- Genera JPG con `q:v 3`.

### Renditions de video

Sobre cada MP4 final el script genera tres escalones medidos por el **lado corto**, de modo que un vertical 1080x1920 y un horizontal 1920x1080 producen el mismo escalón:

| Archivo           | Lado corto | CRF | Techo de bitrate | Audio    |
| ----------------- | ---------- | --- | ---------------- | -------- |
| `nombre.480.mp4`  | 480 px     | 28  | 1200 kbps        | 96 kbps  |
| `nombre.720.mp4`  | 720 px     | 26  | 2600 kbps        | 128 kbps |
| `nombre.1080.mp4` | 1080 px    | 24  | 4800 kbps        | 128 kbps |

Nunca escala hacia arriba: si la fuente tiene el lado corto en 540 px, el escalón 720 se codifica a 540 px y el 1080 se omite por duplicado. Todos llevan `-g 60` y `faststart` para que el arranque y el seek sean inmediatos.

Si una carpeta con video no contiene ninguna imagen, el script extrae el primer fotograma como poster. No toca las carpetas que ya tienen una imagen, para no alterar la que `findMedia()` selecciona.

### Variantes de imagen

Por cada JPG/PNG final se generan `nombre.<ancho>.avif` y `nombre.<ancho>.webp` en los anchos 480, 960, 1440 y el ancho nativo (con tope en 1920). Los anchos mayores que el nativo se omiten.

El AVIF usa `yuv444p` para no degradar el croma de logos y texto. **Las imágenes con canal alfa solo generan WebP**: el codificador AVIF de ffmpeg descarta la transparencia sin avisar, así que emitirlas produciría un fondo opaco.

### Poda de archivos maestro

Una vez generadas las renditions, el archivo maestro solo servia de respaldo. Se elimina con:

```sh
npm run optimize:media -- --prune-masters          # simulacion
npm run optimize:media -- --prune-masters --apply  # borrado real
```

Solo borra un maestro si **todos** los escalones de su plan existen y pesan mas de cero, y si la carpeta tiene poster. Cualquier otro caso lo conserva e informa por que.

A partir de ahi la rendition mas alta pasa a ser el respaldo, y `findMedia()` deduce el nombre canonico desde las propias renditions. **Las renditions se vuelven la fuente de mayor calidad disponible**: para regenerarlas hace falta el original en `raw/`, que no esta versionado. Antes de podar, guarda los originales fuera del repositorio si vas a necesitarlos.

Los maestros borrados siguen recuperables del historial de Git mientras no se reescriba.

### Escalones acoplados

Los escalones de video y los anchos de imagen están declarados por duplicado en `scripts/optimize-media.mjs` y en `src/shared/media/types.ts`. Deben mantenerse iguales: el resolvedor de build solo emite las variantes que encuentra en disco y con el nombre exacto que espera, así que una variante generada fuera de esos escalones nunca llegaría al HTML.

## Resolución automática en el frontend

`findMedia()` ordena alfabéticamente los archivos de un slot y selecciona el primer video compatible y la primera imagen compatible. Si ambos existen, los componentes reproducen el video y usan la imagen como poster. Si no encuentra formatos finales válidos, la tarjeta muestra el fallback con el nombre del cliente. Ignora los archivos generados (`nombre.<numero>.<ext>`) para que una variante nunca desplace al archivo maestro.

`resolveVideo()` y `resolveImage()` comprueban el disco en tiempo de build y solo declaran las variantes que existen. El sitio funciona igual antes y después de ejecutar el optimizador: sin variantes cae al archivo maestro.

Las rutas de `hero/` para productos se declaran manualmente en `src/config/products.ts`. Los slots `collage/`, `showcase/` e `image/` se resuelven por convención de carpetas.

`DetailVideoShell.astro` y el script de `DetailLanding.astro` leen `videoWidth` y `videoHeight`, publican la orientación y ajustan el `aspect-ratio` del contenedor. Por eso el pipeline debe conservar la proporción real y el frontend no necesita configuración manual para portrait o landscape.

### Logos para slots `image/` vacíos

Antes de publicar una landing, audita todos sus slots `image/`. Si el slot ya contiene una imagen o un video final válido, no lo reemplaces. Si está vacío, usa un logo descargado del sitio oficial o del portal de identidad de la marca y conserva la URL de origen en la documentación de la tarea.

No uses bancos de logos de terceros. Si no existe un logo oficial verificable, o si el nombre configurado no coincide con la marca visible en el proyecto, mantén el fallback y reporta la inconsistencia en lugar de asignar una identidad incorrecta.

## Revisión visual

Verifica cada recurso en:

- Desktop.
- Tablet/iPad portrait y landscape.
- Mobile portrait y landscape.
- Tema oscuro y claro.
- Carga inicial con poster.
- Reproducción, pausa, progreso, mute y modal.
- Ausencia de overflow o deformación.

## Diagnóstico rápido

- Fallback en vez de video: confirma que el archivo final sea `.mp4` o `.webm` y esté fuera de `raw/`.
- Poster incorrecto: elimina imágenes obsoletas del mismo slot o renómbralas de forma inequívoca.
- Tarjeta ausente: comprueba el slug en `clientStories`.
- Video pesado: vuelve a colocar el original en `raw/` y ejecuta `npm run optimize:media`.
- Error de binario: verifica `ffmpeg -version` y `ffprobe -version` en la terminal.

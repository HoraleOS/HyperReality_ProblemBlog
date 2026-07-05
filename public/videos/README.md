# Videos — Customer Highlights

Los videos de la sección **Customer Highlights** viven en esta carpeta y se sirven tal cual (Astro no procesa video).

## Convención de nombres (obligatoria)

Un archivo por cliente, usando el `slug` definido en `src/config/highlights.ts`:

| Cliente | slug | Video | Poster |
| --- | --- | --- | --- |
| CANTONESA | `cantonesa` | `cantonesa.mp4` | `cantonesa.jpg` |
| CAYALÁ | `cayala` | `cayala.mp4` | `cayala.jpg` |
| DISTEFANO x EVANGELION | `distefano` | `distefano.mp4` | `distefano.jpg` |
| DOMINO'S | `dominos` | `dominos.mp4` | `dominos.jpg` |
| CC PARQUE LAS AMÉRICAS | `parqueLasAmericas` | `parqueLasAmericas.mp4` | `parqueLasAmericas.jpg` |
| OAKLAND PLACE | `oaklandPlace` | `oaklandPlace.mp4` | `oaklandPlace.jpg` |
| CC PORTALES | `portales` | `portales.mp4` | `portales.jpg` |

## Cómo funciona

La sección detecta en tiempo de build/dev qué archivos existen aquí:

- Si existe `<slug>.mp4`, se renderiza el `<video>` (autoplay silencioso en loop, `preload="none"`, se reproduce solo el visible).
- Si además existe `<slug>.jpg`, se usa como `poster`.
- Si el `.mp4` no existe, se muestra el placeholder con degradado (estado actual).

No hay que tocar código: basta con dejar el archivo con el nombre correcto.

## Formato recomendado

- Contenedor: **MP4 (H.264 / yuv420p)**, `+faststart`.
- Relación de aspecto: **9:16** (vertical), máx **1080×1920**.
- **Sin audio** (el autoplay es silenciado): reduce peso.
- Objetivo de peso: **< 3–4 MB** por video.
- Poster: **JPG** (o WebP), primer frame representativo.

## Conversión rápida (crudos → web)

Coloca los crudos en `public/videos/raw/` con el nombre del slug y corre desde la raíz del proyecto:

```
node scripts/optimize-videos.mjs
```

o convierte manualmente cada uno:

```
ffmpeg -i raw/cantonesa.mov -an -vf "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2" -c:v libx264 -profile:v high -pix_fmt yuv420p -crf 24 -preset slow -movflags +faststart cantonesa.mp4
ffmpeg -i cantonesa.mp4 -vf "select=eq(n\,0)" -frames:v 1 -q:v 3 cantonesa.jpg
```

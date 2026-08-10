# Media de productos y portafolio

Esta carpeta contiene los recursos finales que Astro copia al build y que las landings muestran en sus heroes, collages y tarjetas de clientes.

## Estructura

```text
public/media/
├── products/
│   └── <producto>/
│       ├── hero/
│       └── <cliente>/
│           ├── showcase/
│           └── image/
└── portfolio/
    └── <industria>/
        ├── collage/
        └── <cliente>/
            ├── showcase/
            └── image/
```

- `hero/`: video y poster principal de una landing de producto.
- `collage/`: recurso de una industria usado en el home y en el hero de su landing.
- `showcase/`: contenido principal de la historia de un cliente.
- `image/`: segunda pieza visual de la misma historia.
- `raw/`: originales locales pendientes de procesar; Git y el despliegue los excluyen.

El nombre de la carpeta del cliente debe coincidir con su `slug` en `src/config/products.ts` o `src/config/portfolioLandings.ts`.

## Formatos finales compatibles

`src/lib/media.ts` detecta los archivos por extensión:

- Video: `.mp4`, `.webm`
- Imagen: `.jpg`, `.jpeg`, `.png`, `.webp`

El nombre del archivo no determina la tarjeta. Si hay video e imagen en un mismo slot, el video se reproduce y la imagen funciona como poster. Si la carpeta no contiene un formato compatible, se muestra el fallback visual.

`.mov`, `.m4v`, `.mkv`, `.avi`, `.tif`, `.tiff` y `.heic` son formatos de entrada, no formatos finales para el navegador.

## Control de tarjetas vacías

- Revisa todos los slots `image/` al agregar o actualizar una landing.
- Conserva cualquier imagen o video final válido que ya exista.
- Si `image/` está vacío y la tarjeta cae al fallback, usa únicamente un logo obtenido del sitio oficial o del portal de identidad de la marca.
- No uses agregadores de logos ni asignes la identidad de otra marca cuando el nombre de la historia y el contenido no coincidan.
- Valida proporción, nitidez y contraste del logo en tema oscuro y claro antes de publicarlo.

## Agregar o reemplazar contenido

1. Coloca el original dentro de `raw/` en el slot correspondiente.
2. Ejecuta desde la raíz:

   ```sh
   npm run optimize:media
   ```

3. Comprueba que el resultado aparezca un nivel arriba de `raw/`.
4. Elimina versiones finales obsoletas para que el resolutor no elija otro archivo por orden alfabético.
5. Ejecuta `npm run typecheck` y `npm run build`.
6. Revisa la landing en desktop, tablet/iPad y mobile, incluyendo ambas orientaciones cuando corresponda.

El paso 2 ya no depende de la memoria: `npm run build` falla si publica una imagen o un video local
sin sus variantes, nombrando la página y el archivo. Las fuentes remotas quedan fuera de esa
comprobación porque el optimizador no puede procesarlas.

## Cómo se muestran

Usa `SmartImage` para imágenes y `SmartVideo` para videos. Ambos eligen la variante según el tamaño
real del elemento, la densidad de pantalla y el ahorro de datos del dispositivo.

`SmartVideo` se activa solo: carga la fuente y arranca la reproducción al entrar en pantalla sin que
haya que cablear nada. Una sección puede tomar el control llamando a `observeSmartVideos` con sus
propias opciones, y en ese caso el arranque automático no la toca.

## Resultado del optimizador

### Video

- Contenedor MP4
- Codec H.264, perfil High y `yuv420p`
- CRF 23 y preset `slow`
- Audio AAC a 128 kbps cuando el original tiene audio
- `faststart` para reproducción progresiva
- Proporción original sin recorte ni ampliación
- Lado más largo limitado a 1920 px
- Poster JPG generado desde el primer frame

### Imagen

- Conversión a JPG con calidad `q:v 3`
- Proporción original sin recorte ni ampliación
- Lado más largo limitado a 1920 px

## Secuencias de frames por scroll

`public/media/sequences/` guarda las animaciones que un `<canvas>` reproduce cuadro por cuadro
mientras el usuario hace scroll. Cada secuencia parte de un video en `raw/`.

```text
public/media/sequences/
└── <secuencia>/
    ├── raw/
    │   └── <secuencia>.mp4
    ├── 480/
    │   ├── 0001.avif
    │   └── 0001.webp
    ├── 960/
    └── manifest.json
```

Las carpetas numeradas son el ancho en píxeles. Los frames se numeran desde `0001` con cuatro
dígitos. `manifest.json` lo genera el script y es la única fuente de verdad: declara el total de
frames, el relleno del nombre, los formatos y las variantes con su lado corto real.

Para generar la secuencia:

```sh
npm run extract:frames
```

Opciones útiles:

- `--only=<nombre>`: procesa una sola secuencia.
- `--widths=480,960`: limita los anchos generados. El mayor de la lista también es el techo.
- `--formats=avif,webp`: formatos de salida. Por defecto `avif,webp`. Agrega `jpg` para cubrir
  navegadores anteriores a WebP, a costa de casi duplicar el peso en disco.
- `--fps=30` o `--frames=150`: controla cuántos frames se extraen.
- `--image-crf=32`, `--webp-quality=78`, `--jpeg-quality=4`: ajustan el peso por frame.
- `--cpu-used=6`: velocidad de codificación AVIF. Menos es más lento y más pequeño.
- `--force`, `--dry-run`.
- `--synthetic=<nombre> --synthetic-frames=60`: genera un video de prueba y su secuencia sin
  necesidad del material real.

Los frames que quedan de un formato retirado se borran solos en la siguiente corrida, así que el
manifest y el disco no se desincronizan.

AVIF no se puede escribir como secuencia numerada en una sola pasada: el muxer `image2` produce
archivos que el navegador rechaza y el muxer `avif` ignora la numeración. El script extrae PNG a un
directorio temporal del sistema y codifica cada frame por separado. Es el paso más lento y necesita
espacio libre equivalente al ancho mayor que se esté generando.

Para mostrarla:

```astro
<ScrollSequence
  name="<secuencia>"
  label="Nombre accesible de la sección"
  description="Descripción de la animación para lectores de pantalla."
/>
```

Si la secuencia no existe, el componente no renderiza nada. `track` y `trackDesktop` definen la
altura del recorrido en `svh`; con `prefers-reduced-motion` la sección se reduce a una pantalla y
solo se dibuja el primer frame.

La variante se elige por lado corto contra el tamaño del canvas en píxeles físicos. Un lienzo a
pantalla completa en un móvil vertical de 2x necesita frames con más de 1300 px de lado corto, así
que una secuencia apaisada obliga a recortar mucho. Decide antes de exportar si habrá una secuencia
por orientación.

## Requisitos

`ffmpeg` y `ffprobe` deben estar instalados y disponibles en el `PATH`. No son dependencias de npm.

Consulta [../../docs/media-pipeline.md](../../docs/media-pipeline.md) para la referencia técnica del resolutor, las rutas y el comportamiento responsive.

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

## Requisitos

`ffmpeg` y `ffprobe` deben estar instalados y disponibles en el `PATH`. No son dependencias de npm.

Consulta [../../docs/media-pipeline.md](../../docs/media-pipeline.md) para la referencia técnica del resolutor, las rutas y el comportamiento responsive.

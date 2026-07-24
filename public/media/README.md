# Media — Tarjetas de clientes (landings de productos e industrias)

Cada landing de producto (y, a futuro, de industria) tiene una carpeta por sección con una subcarpeta por cliente. Dentro de cada cliente hay dos slots: `showcase/` (tarjeta central) e `image/` (tercera tarjeta).

```
public/media/
  products/
    3d-cgi/
      kia/
        showcase/   ← imagen o video de la tarjeta central para Kia
        image/      ← imagen de la tercera tarjeta para Kia
      oakland/
      bayer/
      chikys/
    augmented-reality/
      adrenaline/
      pollo-campero/
      mcdonalds/
      toyota/
    virtual-reality/
      colgate/
      solventum/
      suzuki/
    artificial-intelligence/
      pepsi/
      botran/
      remington/
      pollo-campero/
      union-europea/
  portfolio/
    <slug-de-industria>/
      showcase/
      image/
```

## Cómo funciona

La landing detecta en tiempo de build qué archivo existe dentro de cada `showcase/` e `image/` (el nombre del archivo no importa, solo la extensión):

- Si hay un `.mp4` o `.webm`, se renderiza como video (autoplay silencioso en loop).
- Si no hay video pero hay `.jpg`, `.jpeg`, `.png` o `.webp`, se usa como imagen.
- Si la carpeta está vacía, se muestra el placeholder con degradado (estado actual).

No hay que tocar código ni el archivo de configuración: basta con dejar el archivo optimizado dentro de la carpeta correcta.

## Comprimir automáticamente (crudos → web)

1. Coloca el archivo crudo (sin comprimir) dentro de la subcarpeta `raw/` del slot correspondiente, por ejemplo `products/3d-cgi/kia/showcase/raw/mi-video.mov`.
2. Corre desde la raíz del proyecto:

```
npm run optimize:media
```

El script recorre **todas** las carpetas `raw/` dentro de `public/media/`, comprime cada archivo con ffmpeg (máx. 1920px en el lado más largo, sin recorte forzado — el `object-fit: cover` de la tarjeta se encarga del encuadre final) y deja el resultado optimizado un nivel arriba (`showcase/` o `image/`), listo para que la tarjeta lo use. Los videos generan además su poster (`.jpg`) automáticamente.

Requiere tener `ffmpeg` instalado y disponible en el PATH.

## Formato recomendado

- Video: **MP4 (H.264 / yuv420p)**, con audio AAC cuando el archivo original lo incluye.
- Imagen: JPG o WebP.
- El script ya limita el tamaño máximo a 1920px conservando el aspecto original; no hace falta preprocesar antes de subirlo a `raw/`.

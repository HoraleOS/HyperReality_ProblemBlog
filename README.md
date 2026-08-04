# Hyper Reality website v2

## Overview

Plataforma web premium para Hyper Reality Company. Una experiencia web interactiva, responsiva, mobile-first y multilingüe que integra componentes tridimensionales en tiempo real, animaciones fluidas, capacidades de WordPress Headless y estrictos estándares de ingeniería de software.

## Project Status

El proyecto se encuentra en la **fase de inicialización y bases**. La estructura de carpetas, configuraciones clave, variables de tema y directorios de internacionalización ya están creados y validados.

## Current Phase

**Fase 1: Bases de Arquitectura** — Configuración de límites de directorios, alias de rutas, variables de configuración, esquemas de temas, internacionalización (i18n), excepciones del dominio y herramientas de validación.

## Implemented

- Inicialización del proyecto mínimo en Astro v6.
- Integración nativa de React y Tailwind CSS v4.
- Configuración de compilador estricto de TypeScript y alias de rutas.
- Tokens del Sistema de Diseño (`tokens.css`, `typography.css`, `utilities.css`, `global.css`).
- Diccionario de traducción dinámico y utilidades de enrutamiento i18n (`es` como predeterminado, `en` soportado).
- Excepciones personalizadas del dominio (`AppError`, `CmsError`, `Scene3DError`, `LocaleError`).
- Logger estructurado y formateado por consola.
- Componentes visuales base: Layout, Header, Hero, Button y ThemeToggle.
- Organización de directorios del proyecto.
- Bitácoras de arquitectura y registro de deuda técnica.

## In Progress

- Pruebas y staging del baseline de la arquitectura.

## Planned

- **Fase 2:** Desarrollo de componentes comunes de UI, layouts completos y secciones de página.
- **Fase 3:** Integración del CMS de WordPress Headless (endpoints REST/GraphQL, adaptadores y validación de esquemas).
- **Fase 4:** Integración de Canvas 3D con React Three Fiber, compresión y optimización de polígonos/texturas.
- **Fase 5:** Animaciones complejas y timelines sincronizados con scroll usando GSAP y ScrollTrigger.

## Tech Stack

- **Core:** Astro v6, React, Tailwind CSS v4, TypeScript
- **Estado:** React Context (Zustand planificado para sincronización 3D)
- **CMS:** WordPress Headless (planificado)
- **Gráficos 3D:** React Three Fiber / Three.js (planificado)
- **Animaciones:** GSAP y ScrollTrigger (planificado)
- **Calidad:** ESLint, Prettier, npm scripts

## Architecture

Ver detalles en [architecture.md](file:///c:/Users/hecto/Documents/Hyper%20Reality%20Company/Proyectos/hyper-reality-website-v2/docs/architecture.md).

## Folder Structure

```text
src/
├── assets/             # Recursos estáticos importados (SVGs, iconos)
├── components/
│   ├── ui/             # Componentes visuales reutilizables puros (Button, Input)
│   ├── layout/         # Componentes estructurales (Header, Footer, Navbar)
│   ├── sections/       # Divisiones principales de página (Hero, Services, Projects)
│   └── interactive/    # Islas interactivas hidratadas con JS (ThemeToggle)
├── config/             # Configuración general y de servicios del sitio
├── constants/          # Constantes estables y límites globales
├── content/            # Colecciones locales de Astro schemas
├── features/
│   ├── cms/            # Clientes de WordPress API y adaptadores
│   ├── seo/            # Generadores de metadatos y URL canonicals
│   └── three/          # Componentes aislados y escenas 3D
├── hooks/              # Hooks reutilizables de React
├── i18n/
│   ├── translations/   # Diccionarios de traducción (es.ts, en.ts)
│   └── utils.ts        # Extractores de locales de URLs y builders de rutas
├── layouts/            # Plantillas globales de documentos (Layout.astro)
├── lib/                # Utilidades de infraestructura (logger, errors)
├── pages/              # Controladores de rutas de Astro
├── store/              # Estado global del cliente
├── styles/             # Variables CSS y configuraciones globales de estilos
├── types/              # Interfaces globales compartidas de TypeScript
└── utils/              # Funciones puras de utilidad
```

## Design System

Variables centralizadas en Hex declaradas en [tokens.css](file:///c:/Users/hecto/Documents/Hyper%20Reality%20Company/Proyectos/hyper-reality-website-v2/src/styles/tokens.css) y mapeadas dentro de Tailwind CSS v4.

- **Temas:** Tema oscuro (Dark) por defecto, soporte de tema claro (Light) disponible.
- **Color Principal:** `#0F3FFF` (Hyper Blue)
- **Fondo de Tema Oscuro:** `#000000` (Dark)
- **Texto de Tema Oscuro:** `#FFFFFF` (White)

## Typography

- **Fuente Principal:** Clash Grotesk cargada centralizadamente desde Fontshare en los estilos globales.
- **Escala global:** títulos en peso 700 hasta 160px, subtítulos en peso 400 hasta 64px, contenidos en peso 400 hasta 48px y destacados de contenido en peso 600.

## Theme

Configurado mediante atributos de HTML `data-theme`. No se requiere React para aplicar los temas iniciales, previniendo parpadeos de color y hydration mismatch en el cliente.

## Internationalization

Ubicado en [src/i18n/](file:///c:/Users/hecto/Documents/Hyper%20Reality%20Company/Proyectos/hyper-reality-website-v2/src/i18n/).

- Idiomas: `es` (predeterminado), `en` (soportado).
- Para añadir traducciones, basta con extender los archivos diccionarios dentro de `translations/` bajo la firma común `TranslationSchema`.

## SEO

Metadatos inyectados dinámicamente en `Layout.astro` configurando OpenGraph, Twitter Cards, validación canonical y etiquetas hreflang para multilenguaje.

## SEM and Analytics

Preparado para implementaciones futuras de trackers (GA4, píxeles de Meta, GTM) centralizados en archivos de configuración específicos para no dispersar scripts en el código.

## WordPress Headless

Estructuras preparadas bajo `features/cms/`. Los adaptadores se encargarán de mapear y normalizar las respuestas crudas de la API hacia modelos de tipado interno.

## 3D Architecture

Las dependencias y configuraciones 3D se mantienen aisladas bajo `features/three/`. Las directivas de carga diferida de Astro (`client:visible`, `client:media`) se usarán para optimizar la hidratación del Canvas 3D.

## Asset Optimization

Los modelos 3D futuros deben limpiarse y exportarse como archivos GLB/gltf comprimidos mediante Draco o Meshopt y texturas optimizadas en WebP/KTX2 antes de subirse.

## Error Handling

Estructura de excepciones tipadas en [errors.ts](file:///c:/Users/hecto/Documents/Hyper%20Reality%20Company/Proyectos/hyper-reality-website-v2/src/lib/errors.ts) cubriendo fallas de red del CMS, errores de renderizado 3D e idiomas no soportados.

## Testing

Soportes para Vitest y Playwright listos para ser configurados e implementados en fases posteriores de la UI.

## Performance

- Objetivos Core Web Vitals: LCP < 2.5s, CLS < 0.1, INP < 200ms.
- Enfoque estático por defecto. La carga de JavaScript se restringe a las islas interactivas necesarias.

## Accessibility

Uso de HTML5 semántico estructurado, focus ring visible en interacciones de teclado, skip link para navegación rápida y etiquetas de accesibilidad ARIA preparadas en layouts.

## Environment Variables

- `PUBLIC_LOG_LEVEL`: Modifica la cantidad de logs mostrados por consola (debug, info, warn, error).

## Development

Para iniciar el servidor de desarrollo local:

```sh
npm run dev
```

Para realizar la compilación estática de producción:

```sh
npm run build
```

Para previsualizar la compilación de producción de forma local:

```sh
npm run preview
```

## Deployment

El bundle estático generado se guarda en el directorio local `dist/`. Producción se despliega automáticamente con el workflow `Deploy production` en cada push a `main`, y también puede lanzarse a mano desde Actions con `workflow_dispatch`. El workflow rechaza cualquier ref distinta de `refs/heads/main`.

El flujo es: compilar, verificar el contenido de `dist/`, subir la release por `rsync` sobre SSH a `~/html/wp-content/react-home-release-<sha>`, validarla en el servidor, activarla renombrando `react-home` a `react-home-previous` y la release nueva a `react-home`, y comprobar por HTTP que producción responde con los assets esperados. Si la verificación HTTP falla después de activar, el workflow restaura `react-home-previous` de forma automática.

El servidor exige autenticación SSH en dos factores encadenados: contraseña **y** llave pública. Ambas son obligatorias; con una sola la conexión se rechaza con `Permission denied`.

El environment `production` de GitHub necesita estas variables:

| Variable     | Contenido                     |
| ------------ | ----------------------------- |
| `SITE_URL`   | Origen https de producción    |
| `WP_API_URL` | Origen de la API de WordPress |

Y estos secrets:

| Secret            | Contenido                                                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `SSH_HOST`        | Host SSH del servidor                                                                                                      |
| `SSH_USER`        | Usuario SSH                                                                                                                |
| `SSH_PASSWORD`    | Contraseña SSH, primer factor                                                                                              |
| `SSH_PORT`        | Puerto SSH, numérico                                                                                                       |
| `SSH_KNOWN_HOSTS` | Entrada de `ssh-keyscan` del host, requerida por `StrictHostKeyChecking=yes`                                               |
| `SSH_PRIVATE_KEY` | Llave privada OpenSSH sin passphrase, segundo factor. Su llave pública debe estar en `~/.ssh/authorized_keys` del servidor |

Para renovar la entrada de `known_hosts`:

```sh
ssh-keyscan -p <puerto> <host>
```

## Git Workflow

1. La rama `main` siempre debe ser estable, funcional y compilar limpiamente.
2. Está prohibido el desarrollo directo sobre `main`. Se deben usar ramas de corta duración prefijadas (`feat/`, `fix/`, `chore/`).
3. Los mensajes de commit se escriben en español, en imperativo y describiendo el cambio, sin atribución a herramientas de IA.

## Technical Debt

Ver el archivo [tech-debt.md](file:///c:/Users/hecto/Documents/Hyper%20Reality%20Company/Proyectos/hyper-reality-website-v2/docs/tech-debt.md).

## Contribution Rules

- Nombres de archivos, variables, componentes, commits y comentarios técnicos deben escribirse en inglés.
- Prohibido el uso deliberado de anotaciones `any`.
- No colocar explicaciones técnicas en comentarios del código; toda justificación debe registrarse en las bitácoras o documentación de arquitectura en Markdown.
- Dar formato a los archivos con Prettier antes de subirlos.

## Progress Log

- **2026-06-13:** Bootstrap de Astro, Tailwind v4, React, estructura i18n, custom errors, utilidades de logs, tokens de temas y layouts semánticos.

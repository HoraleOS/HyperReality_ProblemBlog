# Documentación Arquitectónica

## Tecnologías Principales
- **Astro**: Generador de sitios web estático-primero de alto rendimiento.
- **React**: Utilizado exclusivamente para elementos dinámicos en el lado del cliente ("islands" o islas) tales como el canvas 3D e interfaces interactivas complejas.
- **Tailwind CSS (v4)**: Framework de estilos moderno utilitario configurado mediante archivos CSS nativos.
- **TypeScript**: Configuración estricta para garantizar un tipado robusto.

## Organización de Directorios
- `src/assets/`: Importaciones de recursos estáticos.
- `src/components/ui/`: Componentes visuales puros y reutilizables (Botones, Inputs, Tarjetas).
- `src/components/layout/`: Plantillas estructurales comunes (Header, Footer, Navbar).
- `src/components/sections/`: Envoltorios de secciones de página (Hero, Servicios, Proyectos).
- `src/components/interactive/`: Componentes hidratados con JavaScript en el cliente (Menú Móvil, Modales).
- `src/features/seo/`: Generación de metadatos SEO, builders de OpenGraph y rutas alternativas.
- `src/features/cms/`: Adaptadores de comunicación y normalización con la API de WordPress Headless.
- `src/features/three/`: Componentes 3D aislados, canvas, model loaders y controladores de escena.
- `src/i18n/`: Configuración multilingüe, diccionarios de traducción y utilidades de idioma en URLs.
- `src/lib/`: Integraciones centrales de bajo nivel (logger estructurado, clases de error personalizadas).
- `src/styles/`: Tipografía centralizada, propiedades personalizadas de CSS (variables) y hojas de estilo de utilidades.

## Sistema de Diseño y Tema
Sistema de diseño centralizado utilizando variables de CSS en `src/styles/tokens.css` expuestas hacia el compilador de Tailwind CSS.
- **Color Principal**: `#0F3FFF` (Hyper Blue)
- **Tema Principal**: Dark Mode / Modo Oscuro (Por defecto)
- **Tema Secundario**: Light Mode / Modo Claro
- **Tipografía**: Space Grotesk precargada centralizadamente en el Layout global.

## Soporte Multilingüe (i18n)
- Idioma predeterminado es `es`. Inglés (`en`) soportado de forma nativa.
- Todos los textos visibles se localizan dinámicamente mediante diccionarios clave-valor.

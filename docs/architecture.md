# Architectural Documentation

## Core Technologies
- **Astro**: High-performance static-first site generator.
- **React**: Used exclusively for dynamic client-side elements ("islands") such as 3D canvas and interactive components.
- **Tailwind CSS (v4)**: Modern utility-first CSS framework configured via CSS-first configurations.
- **TypeScript**: Strict configuration for robust types.

## Folder Organization
- `src/assets/`: Static asset imports.
- `src/components/ui/`: Pure reusable visual components (Buttons, Inputs, Cards).
- `src/components/layout/`: Common structural layouts (Header, Footer, Navbar).
- `src/components/sections/`: Page section wrappers (Hero, Services, Projects).
- `src/components/interactive/`: JavaScript-hydrated components (MobileMenu, Modals).
- `src/features/seo/`: SEO metadata generation, OpenGraph builders, translation alternates.
- `src/features/cms/`: Headless WordPress API communication adapters, normalization layers.
- `src/features/three/`: Isolated 3D components, canvas, loaders and controllers.
- `src/i18n/`: Multilingual configuration, translation dictionaries, URL language utilities.
- `src/lib/`: Low-level core integrations (structured logger, custom typed errors).
- `src/styles/`: Centralized typography, CSS custom properties, and utility styles.

## Design System & Theme
Centralized design system utilizing CSS Custom Properties in `src/styles/tokens.css` extending into Tailwind config.
- **Primary Color**: `#0F3FFF` (Hyper Blue)
- **Primary Theme**: Dark Mode (Default)
- **Secondary Theme**: Light Mode
- **Typography**: Space Grotesk loaded via layout prefetching.

## Multilingual Support (i18n)
- Locale default is `es`. English (`en`) is supported.
- All visible texts are localized via key-value mappings.

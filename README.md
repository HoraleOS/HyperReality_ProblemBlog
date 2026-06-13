# Hyper Reality website v2

## Overview
Hyper Reality Company's premium web platform. A high-performance, mobile-first, multilingüe, interactive web experience integrating three-dimensional design components, fluid animations, headless CMS capabilities, and strict engineering standards.

## Project Status
The project is currently in the **foundation stage**. The core architecture, layouts, design system variables, and internationalization directories are initialized and verified.

## Current Phase
**Phase 1: Architecture Foundation** — Setting up directory boundaries, path aliases, configuration variables, themes, i18n, custom errors, and verification tooling.

## Implemented
- Minimal Astro v6 project scaffolding.
- React and Tailwind CSS v4 integrations.
- TypeScript strict compiler options and path aliases.
- Design System theme tokens (`tokens.css`, `typography.css`, `utilities.css`, `global.css`).
- Localized translations dictionary and routing helper utilities (`es` as default, `en` supported).
- Custom structured error classes (`AppError`, `CmsError`, `Scene3DError`, `LocaleError`).
- Centralized structured console logger.
- Visual components: Layout, Header, Hero, Button, ThemeToggle.
- Core folder organization.
- Architecture docs and technical debt logging.

## In Progress
- Staging and auditing architecture baseline.

## Planned
- **Phase 2:** Component development (visual UI, layouts, sections, form inputs).
- **Phase 3:** Headless WordPress CMS integration (REST API/GraphQL, schemas, adapters).
- **Phase 4:** React Three Fiber 3D Canvas integration, asset compression pipelines, and performance budgets.
- **Phase 5:** GSAP timeline animations and scroll-synchronized triggers.

## Tech Stack
- **Core:** Astro v6, React, Tailwind CSS v4, TypeScript
- **State Management:** React Context (Zustand planned for 3D state)
- **CMS:** Headless WordPress (planned)
- **3D Graphics:** React Three Fiber / Three.js (planned)
- **Animations:** GSAP & ScrollTrigger (planned)
- **Tooling:** ESLint, Prettier, npm (scripts build/dev/preview/check)

## Architecture
See details in [architecture.md](file:///c:/Users/hecto/Documents/Hyper%20Reality%20Company/Proyectos/hyper-reality-website-v2/docs/architecture.md).

## Folder Structure
```text
src/
├── assets/             # Images, SVGs, static files
├── components/
│   ├── ui/             # Reusable visual components (Button, Input)
│   ├── layout/         # Structural wrappers (Header, Footer)
│   ├── sections/       # Main section divisions (Hero, About)
│   └── interactive/    # Interactive islands (ThemeToggle, MobileMenu)
├── config/             # Site configuration and parameters
├── constants/          # Constant declarations and limits
├── content/            # Local content collections (Astro schemas)
├── features/
│   ├── cms/            # Headless WordPress clients and adapters
│   ├── seo/            # Metadata and canonical URL builders
│   └── three/          # Isolated 3D scene elements
├── hooks/              # Reusable React hooks
├── i18n/
│   ├── translations/   # Dictionary files (es.ts, en.ts)
│   └── utils.ts        # URL locale extractors and path builders
├── layouts/            # Global document layouts (Layout.astro)
├── lib/                # Shared infrastructure (logger, errors)
├── pages/              # Astro routing controllers
├── store/              # Global state wrappers
├── styles/             # Centralized design tokens and CSS configurations
├── types/              # Domain interfaces
└── utils/              # Pure utility helpers
```

## Design System
Centralized HSL/Hex color variables declared in [tokens.css](file:///c:/Users/hecto/Documents/Hyper%20Reality%20Company/Proyectos/hyper-reality-website-v2/src/styles/tokens.css) and registered inside Tailwind CSS v4.
- **Themes:** Default Dark theme, Light theme toggle support.
- **Primary Color:** `#0F3FFF` (Hyper Blue)
- **Primary Theme Background:** `#000000` (Dark)
- **Primary Theme Text:** `#FFFFFF` (White)

## Typography
- **Primary Font:** Space Grotesk loaded via Google Fonts prefetching.
- **Weights:** 300 (light detail), 400 (body), 500 (labels), 600 (subheadings), 700 (headings).

## Theme
Configured using `data-theme` HTML root attributes. React-independent styling defaults avoid flashing or mismatching hydration states.

## Internationalization
Managed dynamically under [src/i18n/](file:///c:/Users/hecto/Documents/Hyper%20Reality%20Company/Proyectos/hyper-reality-website-v2/src/i18n/).
- Locales: `es` (default), `en` (supported).
- Add new translations by creating dictionary files under `translations/` matching `TranslationSchema`.

## SEO
Primary meta tag injection blocks are built dynamically in `Layout.astro` including OpenGraph, Twitter Cards, canonical link validation, and localized alternate indexes.

## SEM and Analytics
Prepared for tag managers and tracking inputs. Code implementations are isolated and will be added under config files once tracking credentials are confirmed.

## WordPress Headless
Prepared CMS data pipeline structures located under `features/cms/`. Connectors must convert raw external responses into validated domain model objects using adapters.

## 3D Architecture
R3F, canvas, and Draco-compression workflows are isolated inside `features/three/`. Budget policies require loaders to supply static image fallbacks on WebGL unsupported devices.

## Asset Optimization
3D elements and heavy assets must be cleaned and compressed using Draco/Meshopt and WebP/KTX2 texture mapping before release.

## Error Handling
Strongly typed system defining domain errors under `src/lib/errors.ts`. Includes standard tracking hooks for CMS, WebGL rendering, and invalid locales.

## Testing
Configuration blocks are ready. Vitest and Playwright tests are planned.

## Performance
- Core Web Vitals target: LCP < 2.5s, CLS < 0.1, INP < 200ms.
- High-level static render paths. Client loading is deferred using Astro visible and media directives.

## Accessibility
Astro builds are validated to match WCAG 2.1 AA checklist parameters, including keyboard tabs, skip navigation anchors, and screen reader labels.

## Environment Variables
- `PUBLIC_LOG_LEVEL`: Mappings for log verbosity filtering (debug, info, warn, error).

## Development
To start the local development environment:
```sh
npm run dev
```

To run a static bundle compile:
```sh
npm run build
```

To preview the local static compile:
```sh
npm run preview
```

## Deployment
Static distribution bundle compile output is targetted to the local `dist/` directory, optimized for rapid edge/CDN distribution.

## Git Workflow
We employ a lightweight feature-branch workflow.
1. `main` branch must always compile successfully and remain stable.
2. Direct development on `main` is disallowed. Developers branch from `main` to short-lived prefixes (`feat/`, `fix/`, `chore/`).
3. Commit messages adhere to Conventional Commits: `<type>(<scope>): <short description>`.

## Technical Debt
See [tech-debt.md](file:///c:/Users/hecto/Documents/Hyper%20Reality%20Company/Proyectos/hyper-reality-website-v2/docs/tech-debt.md).

## Contribution Rules
- Write functional code in technical English.
- Avoid using `any` type annotations.
- Do not add comments within code blocks. All documentation and TODO explanations live in Markdown logs.
- Format files using Prettier before staging.

## Progress Log
- **2026-06-13:** Setup Astro core, Tailwind, React, i18n structure, custom errors, log utility, design system layout, and living logs.

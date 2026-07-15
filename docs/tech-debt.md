# Technical Debt Log

## Item 1: Headless WordPress API Connection

- ID: TD-001
- Area: Features - CMS
- Issue: WordPress REST API / GraphQL integration is not yet connected.
- Cause: The current phase focuses strictly on project bootstrapping and architecture foundation.
- Risk: None for now. It blocks CMS integration testing until details/credentials are provided.
- Impact: High (when CMS integration is required).
- Priority: Medium
- Recommendation: Implement WordPress CMS adapters and schemas when CMS endpoints are ready.
- Status: Planned
- Owner: Architect
- Created: 2026-06-13
- Target: Phase 3 (WordPress integration)

## Item 2: React Three Fiber & GSAP Integration

- ID: TD-002
- Area: Features - Three / Animations
- Issue: GSAP + ScrollTrigger instalados y arquitectura centralizada implementada en `src/shared/motion/`. Pendiente: React Three Fiber, model loaders y pipeline Draco/Meshopt.
- Cause: R3F requiere assets 3D validados antes de integrar. GSAP resuelto en Fase 2.
- Risk: Ninguno por ahora.
- Impact: High (para secciones con interacción 3D real).
- Priority: Medium
- Recommendation: Integrar R3F como island aislada en `src/features/three/` cuando los assets estén listos. Nunca activar en mobile sin validación de rendimiento.
- Status: In Progress (GSAP listo, R3F pendiente)
- Owner: Frontend Lead
- Created: 2026-06-13
- Updated: 2026-06-18
- Target: Phase 4 (3D Canvas implementation)

### Item 3: Fallbacks de reduced motion por sección

- Estado: Pendiente
- Prioridad: Media
- Área afectada: Todas las secciones con animaciones GSAP
- Problema: La detección de `prefers-reduced-motion` está centralizada, pero cada sección futura debe validar que su estado final sea visualmente correcto cuando se salta la animación.
- Impacto: Accesibilidad — usuarios con motion sensibility ven el estado final sin transición.
- Solución recomendada: Al implementar cada sección, verificar explícitamente el estado visual con `prefers-reduced-motion: reduce` activo en DevTools.
- Criterio de cierre: Todas las secciones animadas verificadas con reduced motion activo.

### Item 4: gsap.matchMedia() por sección pendiente de uso

- Estado: Pendiente
- Prioridad: Baja
- Área afectada: Secciones con animaciones diferenciadas por breakpoint
- Problema: `scroll-breakpoints.ts` está centralizado pero no hay secciones que lo consuman aún. Se implementará conforme se agreguen secciones con comportamiento diferenciado mobile/desktop.
- Impacto: Bajo — no bloquea funcionalidad actual.
- Solución recomendada: Usar `gsap.matchMedia()` importando `scrollBreakpoints` de `@motion/scroll-breakpoints` en cada sección que lo requiera.
- Criterio de cierre: Al menos una sección implementa variante responsive via `gsap.matchMedia()`.

### Item 5: React Three Fiber `dispatcher.getOwner is not a function` (solo desarrollo)

- Estado: Documentado / no accionable localmente
- Prioridad: Baja
- Área afectada: `src/features/three/` (montaje del Canvas 3D en desktop)
- Problema: En el servidor de desarrollo aparece en consola `dispatcher.getOwner is not a function`. El call proviene del runtime de desarrollo de React (`react-jsx-dev-runtime.development.js`, `react.development.js`), que lee `ReactSharedInternals.A.getOwner()` al crear elementos durante el render del reconciler propio de `@react-three/fiber` v9, cuyo dispatcher no expone `getOwner` con la forma esperada por React 19.2.
- Evidencia: `react-jsx-runtime.production.js` tiene 0 referencias a `getOwner`. En el build de producción React usa el runtime de producción, por lo que el error no puede ocurrir en producción. Es ruido exclusivo de desarrollo y no es fatal (la estatua 3D renderiza).
- Versiones: `@react-three/fiber@9.6.1`, `@react-three/drei@10.7.7`, `its-fine@2.0.0`, `react@19.2.7` — todas en su última versión publicada. No hay bump que lo resuelva; es deuda upstream.
- Solución recomendada: No parchear los internals de React (frágil). Mantener la entrada `getowner is not a function` en la ignore-list de `tests/e2e/helpers.ts` mientras los tests corran contra el dev server. Revisar en futuras versiones de R3F/React; al desaparecer, quitar la entrada de la ignore-list.
- Criterio de cierre: Nueva versión de R3F/React elimina el warning; se remueve la entrada del ignore-list y el guardián de consola pasa en dev sin excepción.

### Item 6: Chunk 3D > 500 kB en build

- Estado: Aceptado / opcional
- Prioridad: Baja
- Área afectada: Bundle de `three` (`src/features/three/`)
- Problema: `astro build` advierte que un chunk supera 500 kB tras minificar. Corresponde a `three.js`, cuyo peso es inherente.
- Impacto: Bajo. El 3D se carga como island diferida en desktop; no bloquea la carga inicial ni afecta mobile.
- Solución recomendada: No dividir artificialmente (no reduce el total). Si a futuro se requiere silenciar el warning, ajustar `build.chunkSizeWarningLimit` en `astro.config.mjs`; no es necesario hoy.
- Criterio de cierre: Decisión de producto sobre si se silencia el warning o se optimiza el pipeline 3D (Draco/Meshopt) en la fase de assets.

### Item 7: Tooling de calidad (resuelto)

- Estado: Resuelto
- Prioridad: —
- Área afectada: Repo completo
- Resumen: Fase A (typecheck `astro check` + Prettier), testing E2E (Playwright, 3 proyectos), Fase B (ESLint flat config + jsx-a11y), Fase C (Husky + lint-staged en pre-commit) y CI (GitHub Actions con typecheck + lint + format:check + build + e2e) implementados. Imports sin uso eliminados; queda 1 hint falso-positivo por la deprecación de la sobrecarga de `tseslint.config` (API correcta).
- Criterio de cierre: Cumplido.

### Item 8: Activar layout desktop/3D en iPad landscape (1024–1279)

- Estado: Pendiente
- Prioridad: Media
- Área afectada: `StatueScene.tsx`, `HomeIntroScene.astro`, `Products.astro`, `CustomerHighlights.astro`, `config.ts`
- Problema: El breakpoint desktop es 1280px. Un iPad en landscape (1024–1279) recibe la experiencia mobile (sin estatua 3D, carrusel mobile). Se solicitó activar el layout desktop/3D en ese rango.
- Riesgo:
  - Choca con Item 2 (TD-002): "Nunca activar en mobile sin validación de rendimiento". El modelo comprimido (2.37MB, ~67MB GPU, 130k vértices) + scroll pinneado GSAP debe validarse en iPad real.
  - Cambio amplio y coordinado en 5 archivos: el breakpoint 1280 gobierna la estatua, el carrusel infinito con cursor custom de Products y el scroll horizontal pinneado de Portfolio, no solo el 3D.
  - iPads son touch (`hover: none`); Products/Highlights eligen su versión mobile por `hover: none`, no solo por ancho. Bajar solo el ancho produce un híbrido inconsistente (estatua desktop + Products/Portfolio mobile). El cursor "DRAG OR CLICK" de Products está diseñado para mouse, no touch.
- Solución recomendada: Ticket propio con (a) decisión de si el 3D aplica a touch/tablet, (b) adaptación de Products/Highlights al layout desktop en touch, (c) validación de rendimiento y scroll en iPad físico antes de bajar el breakpoint.
- Criterio de cierre: Layout desktop/3D validado en iPad real (perf + touch) o decisión de producto de mantener mobile en ese rango.

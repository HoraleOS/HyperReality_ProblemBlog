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

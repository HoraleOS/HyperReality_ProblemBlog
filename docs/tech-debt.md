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
- Issue: 3D canvas and scroll animations are not yet setup or optimized.
- Cause: Keeping dependencies minimal during initial foundation phase to avoid premature bundle Bloat.
- Risk: None for now.
- Impact: High (for interactive features).
- Priority: Medium
- Recommendation: Setup Canvas3D components, model loaders, Draco/Meshopt pipeline and GSAP ScrollTrigger configuration when assets are ready.
- Status: Planned
- Owner: Frontend Lead
- Created: 2026-06-13
- Target: Phase 4 (3D Canvas implementation)

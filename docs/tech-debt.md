# Technical Debt Log

## Estado actual

No hay deuda técnica abierta en el código fuente al 2026-07-24.

## Estado del despliegue

La configuración de producción está versionada, pero el servicio existente de Render debe
sincronizar el Blueprint y desplegar estos cambios antes de considerar cerrado el estado operativo.
La verificación posterior debe confirmar Node 22.23.1, canonical HTTPS y `model/gltf-binary`.

## Controles vigentes

- El CMS de WordPress está conectado mediante REST API y el formulario usa Contact Form 7.
- React Three Fiber está integrado como una isla diferida, limitada a desktop y usuarios sin reducción de movimiento.
- Las animaciones respetan `prefers-reduced-motion` y las variantes responsive usan `gsap.matchMedia()` donde corresponde.
- La experiencia entre 1024 y 1279 px se mantiene deliberadamente en el layout adaptable sin escena 3D; es una decisión de producto y rendimiento, no una deuda técnica.
- El grafo completo de la escena 3D y su hidratación tienen presupuestos de tamaño verificados automáticamente después de cada build.
- La integridad SHA-256 del GLB fuente y del artefacto publicado en `dist` se valida durante el build.
- El Blueprint de Render versiona el build reproducible, publica `dist` y declara `model/gltf-binary` para los GLB.
- El guardián de consola E2E no ignora errores de React Three Fiber. La escena carga en desarrollo sin `dispatcher.getOwner is not a function`.
- Typecheck, ESLint, Prettier, build y Playwright forman parte del flujo de calidad del repositorio.

## Historial de cierre

| ID     | Asunto                                           | Estado                                                      |
| ------ | ------------------------------------------------ | ----------------------------------------------------------- |
| TD-001 | Conexión con WordPress y Contact Form 7          | Resuelto                                                    |
| TD-002 | Integración de React Three Fiber y carga del GLB | Resuelto                                                    |
| TD-003 | Fallbacks de reducción de movimiento             | Resuelto                                                    |
| TD-004 | Variantes responsive con `gsap.matchMedia()`     | Resuelto                                                    |
| TD-005 | Error de desarrollo `dispatcher.getOwner`        | Resuelto y retirado de la lista de excepciones              |
| TD-006 | Chunk 3D superior a 500 kB                       | Resuelto mediante división real y presupuestos verificables |
| TD-007 | Tooling de calidad y configuración ESLint        | Resuelto                                                    |
| TD-008 | Comportamiento 1024–1279 px                      | Cerrado como decisión explícita de producto                 |

Las nuevas entradas solo deben añadirse con evidencia reproducible, impacto actual y un criterio de cierre verificable.

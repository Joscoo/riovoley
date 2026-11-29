# Matriz de verificaciones para la tesis

Checkpoint 2026-11-28T21:10:40.439Z; base d2c8ee0836069963f6511fc8aa3471e65193f917. Todos los conteos siguientes proceden de unitarias/publicacion-jest-final.json. Se cuentan los casos completos de los archivos relacionados; categorías superpuestas, NO sumables. [Detalle machine-readable](TRAZABILIDAD_AUTOMATIZADA.json).

| Categoría Tabla 4-6 | Archivos relacionados | Casos de archivos ejecutados / aprobados | Tipo y dependencias | Limitaciones y evidencia |
| --- | --- | ---: | --- | --- |
| Pruebas del caso de uso de gamificación | `src/features/gamification/application/useCases/createGamificationUseCases.test.js`<br>`src/features/gamification/application/useCases/gamification.audit.integration.test.js`<br>`src/features/gamification/application/useCases/createGamificationFoundationUseCases.test.js`<br>`src/features/gamification/application/useCases/createGamificationAdminUseCases.test.js` | 33 / 33 | Jest; lógica/componentes; repositorios o servicios simulados, memoria | No demuestra PostgreSQL. [Casos](unitarias/casos-jest.json) |
| Pruebas del servicio público de gamificación | `src/features/gamification/presentation/createGamificationService.test.js` | 11 / 11 | Jest; lógica/componentes; repositorios o servicios simulados, memoria | No demuestra PostgreSQL. [Casos](unitarias/casos-jest.json) |
| Pruebas de identidad del atleta | `src/features/student-dashboard/presentation/components/StudentProfileIdentityCard.test.js`<br>`src/features/gamification/presentation/components/IdentityPortrait.test.js` | 7 / 7 | Jest; lógica/componentes; repositorios o servicios simulados, memoria | No demuestra PostgreSQL. [Casos](unitarias/casos-jest.json) |
| Pruebas de wallet y monedas | `src/features/gamification/application/useCases/createGamificationUseCases.test.js` | 16 / 16 | Jest; lógica/componentes; repositorios o servicios simulados, memoria | No demuestra PostgreSQL. [Casos](unitarias/casos-jest.json) |
| Pruebas de tienda cosmética | `src/features/gamification/application/useCases/createGamificationUseCases.test.js`<br>`src/features/gamification/presentation/components/StudentGamificationPanel.test.js`<br>`src/features/gamification/presentation/components/cosmeticVisuals.test.js` | 25 / 25 | Jest; lógica/componentes; repositorios o servicios simulados, memoria | No demuestra PostgreSQL. [Casos](unitarias/casos-jest.json) |
| Pruebas de asistencia | `src/features/attendance/application/useCases/createAttendanceUseCases.test.js`<br>`src/features/attendance/presentation/createAttendanceService.test.js`<br>`src/features/attendance/infrastructure/repositories/supabaseAttendanceRepository.test.js` | 32 / 32 | Jest; lógica/componentes; repositorios o servicios simulados, memoria | No demuestra PostgreSQL. [Casos](unitarias/casos-jest.json) |
| Pruebas de pagos | `src/features/payments/application/useCases/createPaymentsUseCases.test.js`<br>`src/features/payments/presentation/createPaymentsService.test.js`<br>`src/features/payments/infrastructure/repositories/supabasePaymentsRepository.test.js` | 40 / 40 | Jest; lógica/componentes; repositorios o servicios simulados, memoria | No demuestra PostgreSQL. [Casos](unitarias/casos-jest.json) |
| Compilación del proyecto | Workflow technical-readiness; antecedente Android del 17 | No aplica | Build web/Gradle; no confundir con casos | Build actual pendiente de CI; [APK antecedente](../20261117-164003-dispositivos-local-d2c8ee0/android/apk-local-compilado.json) |

Las categorías wallet/tienda/identidad comparten pruebas de proyección y casos de uso; no todos los casos de cada archivo comprueban esa categoría. Se incluyen los nombres de aserción para una selección académica más estrecha, sin inventar un denominador independiente.

## Complementarias

- Contratos Edge: 35/35, clientes sintéticos; [TAP](integracion/contratos-publicacion.stdout.log).
- Guardas: 33/33, entradas sintéticas, sin respaldo institucional nuevo; [TAP](integracion/guardas-publicacion.stdout.log).
- Playwright por rol del candidato actual: no ejecutado en este checkpoint. El render aislado Navbar mide geometría y aborta red; no es E2E completo.
- Deno/Auth/REST/PG local del 17: 17/17 con persistencia real descartable; [evidencia](../20261117-164003-dispositivos-local-d2c8ee0/integracion/device-green-frozen.json). No FCM ni Cloud; carrera con dos tokens activos.
- Android: APK debug local del 17 compilado y verificado; cambios UI del 28 sin nuevo build/runtime todavía.
- Seguridad: tres npm audit con cero avisos; [catálogo RLS/RPC](seguridad/catalogo-produccion-lectura.json), solo lectura, sin evaluación completa de permisos.
- Respaldo SQL/Storage y API Storage local del 17: [proyección agregada](seguridad/recuperacion-antecedente-20261117.json); no recuperación gestionada ni snapshot global.

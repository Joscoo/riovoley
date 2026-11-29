# Matriz de verificaciones para la tesis

Base 77fc3f850f14220558deeeef51dacd639606e73d, árbol modificado, fechas28–29 de noviembre de 2026. Los conteos Jest corresponden a archivos completos relacionados y se superponen; no todos los casos de wallet/tienda verifican exclusivamente esa categoría. [Detalle de aserciones](unitarias/casos-jest-finales.json).

| Categoría Tabla 4-6 | Archivos relacionados | Casos / aprobados | Tipo y dependencias | Limitaciones y evidencia |
| --- | --- | ---: | --- | --- |
| Caso de uso de gamificación | `src/features/gamification/application/useCases/createGamificationUseCases.test.js`<br>`src/features/gamification/application/useCases/gamification.audit.integration.test.js`<br>`src/features/gamification/application/useCases/createGamificationFoundationUseCases.test.js`<br>`src/features/gamification/application/useCases/createGamificationAdminUseCases.test.js` | 33 / 33 | Jest; mocks o memoria | No prueba PG; [JSON](unitarias/jest-integrado-main.json) |
| Servicio público de gamificación | `src/features/gamification/presentation/createGamificationService.test.js` | 11 / 11 | Jest; mocks o memoria | No prueba PG; [JSON](unitarias/jest-integrado-main.json) |
| Identidad del atleta | `src/features/student-dashboard/presentation/components/StudentProfileIdentityCard.test.js`<br>`src/features/gamification/presentation/components/IdentityPortrait.test.js` | 7 / 7 | Jest; mocks o memoria | No prueba PG; [JSON](unitarias/jest-integrado-main.json) |
| Wallet y monedas | `src/features/gamification/application/useCases/createGamificationUseCases.test.js` | 16 / 16 | Jest; mocks o memoria | No prueba PG; [JSON](unitarias/jest-integrado-main.json) |
| Tienda cosmética | `src/features/gamification/application/useCases/createGamificationUseCases.test.js`<br>`src/features/gamification/presentation/components/StudentGamificationPanel.test.js`<br>`src/features/gamification/presentation/components/cosmeticVisuals.test.js` | 25 / 25 | Jest; mocks o memoria | No prueba PG; [JSON](unitarias/jest-integrado-main.json) |
| Asistencia | `src/features/attendance/application/useCases/createAttendanceUseCases.test.js`<br>`src/features/attendance/presentation/createAttendanceService.test.js`<br>`src/features/attendance/infrastructure/repositories/supabaseAttendanceRepository.test.js` | 32 / 32 | Jest; mocks o memoria | No prueba PG; [JSON](unitarias/jest-integrado-main.json) |
| Pagos | `src/features/payments/application/useCases/createPaymentsUseCases.test.js`<br>`src/features/payments/presentation/createPaymentsService.test.js`<br>`src/features/payments/infrastructure/repositories/supabasePaymentsRepository.test.js` | 40 / 40 | Jest; mocks o memoria | No prueba PG; [JSON](unitarias/jest-integrado-main.json) |
| Compilación del proyecto | build-local-android.cjs; Gradle/Capacitor | No aplica | SPA y APK debug reales | Sin distribución; [APK](android/apk-local-compilado-1795981346572-098060.json) |

Ampliaciones con denominadores separados: compatibilidad diaria30/30, repetida en clon nuevo; consultas por lotes1/1 con PostgreSQL/REST reales y4GET; seis regresiones nuevas Jest con gateway simulado. Playwright público 133/133, roles 126/126; diagnóstico físico3/3repeticiones del mismo caso. Auth de recuperación interceptado; Auth de roles local real; SQL diario en otro clon con JWT sintético. No se suman estos denominadores.

Android:66 assets web iguales, firma y build satisfactorios; JUnit1caso de plantilla; AndroidWebView:13/13 controles aprobados, 0 fallidos y 0 no ejecutados; estado APROBADO. Seguridad: lectura de RLS/RPC y seis grupos de avisos abiertos, sin cambios institucionales. [Resumen automatizado](RESULTADOS_AUTOMATIZADOS.json), [informe y límites](INFORME_VERIFICACION_TECNICA.md).

## Alcance de las quince verificaciones de gamificación solicitadas

Los conteos siguientes se superponen: un mismo caso puede comprobar varios resultados. [Nombres exactos de casos y estados](GAMIFICACION_ALCANCE_15.json). La comprobación SQL diaria y el runtime nativo mantienen denominadores separados.

| Verificación | Casos relacionados / aprobados | Límite de lo comprobado |
| --- | ---: | --- |
| XP acumulada | 2 / 2 | XP positiva y proyección numérica; no prueba todos los umbrales. |
| Niveles y progreso | 2 / 2 | Progreso no negativo y nivel numérico; sin cobertura exhaustiva de límites entre niveles. |
| Historial XP y persistencia lógica | 4 / 4 | Estado en memoria y fuentes sin duplicados; no PostgreSQL. |
| Rachas | 1 / 1 | Una racha semanal esperada en fixture; no todos los calendarios. |
| Logros | 1 / 1 | Primer test, primer pago y logros bloqueados en fixture. |
| Retos y campañas | 2 / 2 | Proyecciones y llamadas a reemplazo simuladas; no persistencia real de campañas. |
| Clasificaciones por categoría | 2 / 2 | Categoría y filas derivadas; repositorio simulado. |
| Identidad, títulos y avatar | 5 / 5 | Identidad y catálogo; servicio y repositorio simulados. |
| Wallet y monedas | 2 / 2 | Saldo en memoria; se complementa con formateo del wallet en Foundation. |
| Compras cosméticas | 2 / 2 | Delegación, bloqueo por prestigio y respuesta; no transacción de compra en PostgreSQL. |
| Equipar y desequipar | 2 / 2 | Delegación y proyección con repositorio simulado. |
| Recompensa diaria | 1 / 1 | Memoria; además 30 controles PostgreSQL/PostgREST en clon separado. |
| Asistencia y gamificación | 2 / 2 | Módulos reales y repositorio en memoria. |
| Pagos y gamificación | 1 / 1 | Crear/modificar y recalcular en memoria; sin pago institucional. |
| Evaluación física y gamificación | 1 / 1 | Crear/modificar y movimiento único en memoria. |

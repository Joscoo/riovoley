# Informe de verificación técnica de RIOVOLEY

## 1. Identificación, fechas y herramientas

Base: 77fc3f850f14220558deeeef51dacd639606e73d; candidato 5bfd27088c6727f2cb08f233fe80ed41f1f2d4ff, con fuentes identificadas por [hashes](FUENTES_EVALUADAS_FINALES.json). Inicio: 2026-11-28T21:31:13.370Z; continuación el 29 de  noviembre; cierre documental: 2026-11-29T20:15:35.743Z. Fechas UTC; Ecuador UTC−5. Windows, Node/npm, Java y SDK usados constan en [herramientas](seguridad/herramientas-entornos.json). El candidato integra main 3091c0977857766ad88646ed3336f5e92d8411c4 y conserva las correcciones de consultas por lotes y títulos de panel. Su build se vinculó a 450 entradas de fuente mediante [comparación de entradas](android/fuentes-compilacion-integridad.json). La integración posterior añadió solo una prueba de repositorio, sin cambiar el código de aplicación empaquetado; [comparación Git](seguridad/integracion-main.json).

## 2. Alcance, metodología y comandos

Se ejecutaron Jest/Testing Library, contratos Node, integración PostgreSQL/PostgREST, Playwright y compilación web/nativa. [COMANDOS.json](COMANDOS.json) conserva comandos, fechas, duraciones y códigos de terminal. La configuración CRA de Jest se mantuvo mediante createJestConfig y runCLI; entorno sintético, dotenv institucional bloqueado e instrumentación Windows acotada al proceso. Los intentos de arranque sin resultados y el error TextEncoder de jsdom se conservan como incidencias de herramientas, sin contarlos como casos funcionales.

La compatibilidad diaria se ensayó en clones NUEVOS del laboratorio sintético, combinando políticas restrictivas V1 con la RPC INVOKER actual. Ese estado híbrido no representa el estado operativo de producción. PostgreSQL y PostgREST 16.5 son reales, pero los JWT son sintéticos y no hubo login Auth en esa suite. HTTP se limitó a loopback dentro del espacio de red local de PostgreSQL, sin publicar puertos nuevos. Se crearon cuatro identidades descartables por clon. La comparación de datos usa conteos de core.users/core.students y conteos+digests de xp_ledger/login_rewards: no acredita igualdad de todas las relaciones o secuencias.

Playwright utilizó el Supabase local principal en 127.0.0.1:55321/55322, con cuentas descartables, Auth/REST/PostgreSQL reales y proxy externo cerrado. Las suites de recuperación interceptan Auth/REST; no cambian contraseñas reales ni demuestran entrega de correo. Los siete perfiles corresponden a tres WebKit y cuatro Chromium, según [configuración observada](e2e/motores-observados.json), no a dispositivos físicos. El SQL del clon no se instaló en el backend de Playwright. Se mantienen ambos entornos separados al interpretar los resultados. .env.e2e corresponde a producción y no fue utilizado.

## 3. Resultados por herramienta

| Código | Verificación | Casos ejecutados | Aprobados | Fallidos | Omitidos | Estado | Evidencia |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- |
| UT-01 | Jest / Testing Library completo | 453 | 453 | 0 | 0 | APROBADO | [Evidencia](unitarias/jest-integrado-main.json) |
| CT-01 | Contratos Edge sintéticos | 35 | 35 | 0 | 0 | APROBADO | [Evidencia](integracion/contratos-edge.stdout.log) |
| DB-RED | Compatibilidad inicial | 18 | 5 | 13 | 0 | FALLIDO; reproducción previa | [Evidencia](integracion/compatibilidad-red.json) |
| DB-REV | Regresiones de revisión previas a corregir | 29 | 27 | 2 | 0 | FALLIDO; dos defectos reproducidos | [Evidencia](integracion/compatibilidad-review.json) |
| DB-FIN | Compatibilidad final, repetición fría | 30 | 30 | 0 | 0 | APROBADO | [Evidencia](integracion/compatibilidad-final-1795902458983-c14000.json) |
| IN-URL | Consulta por lotes contra PG/REST local | 1 | 1 | 0 | 0 | APROBADO | [Evidencia](integracion/url-larga-green-real-1795981450513-c77754.json) |
| PW-RED | Roles antes de corregir | 124 | 104 | 20 | 2 | FALLIDO; corte global de 900 s | [Evidencia](e2e/roles-actuales/resultados.json) |
| PW-PUB | Playwright público corregido | 133 | 133 | 0 | 0 | APROBADO | [Evidencia](e2e/publico-corregido/resultados.json) |
| PW-ROL | Playwright roles corregido | 126 | 126 | 0 | 0 | APROBADO | [Evidencia](e2e/roles-corregidos/resultados.json) |
| PW-DIAG | Interacción física tablet: tres repeticiones | 3 | 3 | 0 | 0 | APROBADO | [Evidencia](e2e/fisicos-corregidos/resultados.json) |
| AN-JU | JUnit nativo de plantilla | 1 | 1 | 0 | 0 | APROBADO; no prueba negocio | [Evidencia](android/integridad-apk-actual-20261129194404.json) |
| GU-AN | Guardas de entorno, build y cobertura | 25 | 25 | 0 | 0 | APROBADO; entradas sintéticas | [Evidencia](android/guardas-herramientas-actuales.stdout.log) |
| AN-RT | AndroidWebView del candidato corregido | 13 | 13 | 0 | — | APROBADO | [Evidencia](android/webview-actual.json) |
| WB-01 | Compilación web | — | — | — | — | APROBADO; salida 0 | [Evidencia](android/local-web-build.meta-1795981163653-14bf87.json) |
| AN-APK | Capacitor, Gradle y firma | — | — | — | — | APROBADO; salidas 0 | [Evidencia](android/apk-local-compilado-1795981346572-098060.json) |

No se suman denominadores entre herramientas, categorías o repeticiones. DB-FIN repite30 casos ya aprobados en otro clon; hubo fases GREEN18/18,26/26,29/29 y30/30, conservadas con sus fechas. PW-DIAG repite el mismo caso tres veces y no representa tres funcionalidades. Un build o una comparación de huella no equivale a un conjunto de casos de negocio. Casos no iniciados por un límite de ejecución no se presentan como aprobados.

## 4. Unitarias, componentes y cobertura

Se aprobaron453 casos en 93 suites. Cobertura: líneas 5427/12099 (44.85%), sentencias 43.36%, funciones 38.02% y ramas 34.53%; [resumen original](unitarias/cobertura-jest-integrado-main/coverage-summary.json). [Archivos y aserciones](unitarias/casos-jest-finales.json) permiten rastrear autenticación, usuarios/permisos, pagos, asistencia, evaluaciones físicas, comunicaciones, reportes, gamificación e interfaz compartida. Las pruebas de repositorios/servicios emplean mocks o memoria, incluso la integración lógica de gamificación; no demuestran persistencia PostgreSQL. El detalle y solapamientos constan en la [matriz](MATRIZ_VERIFICACIONES_TESIS.md).

## 5. Contratos, integración y correcciones

Los35contratos Edge usan clientes sintéticos. La suite diaria real verificó recompensa canónica de 8 XP, reintentos, concurrencia, legado interrumpido, reparación de ledger ausente, historial de ayer, timezone Pacific/Kiritimati confirmado por cabecera, campos manipulados, aislamiento, suspensión, permisos, CRUD de personal y rollback ante un fallo provocado después de insertar XP. No se simuló un reloj atravesando medianoche durante un caso: el día esperado se fija al preparar el clon.

La propuesta coloca una operación canónica sin parámetros en esquema privado con elevación limitada a auth.uid(), rol canónico activo y ficha deportiva. La envoltura pública mantiene SECURITY INVOKER. El adaptador de vista devuelve la fila real ante reintentos de clientes anteriores; el acceso directo al ledger base sigue restringido. La revisión detectó rol NULL que no fallaba de forma cerrada y ausencia de ficha que generaba P0002. Se reprodujeron27/29, se corrigieron y se verificaron30/30, con repetición fría 30/30. El retorno recuperó la huella del clon y los probes descritos; se retiraron las identidades propias y se detuvo el PostgREST creado, sin reiniciar secuencias.

En listas grandes,224 identificadores generaron una URL de 8770 bytes y HTTP 414. Tres regresiones fallaron antes de corregir; se añadieron casos de inbox, claves largas y error en lote posterior. El helper aplica lotes de hasta100 valores y aproximadamente4000 caracteres codificados, conservando filtros/proyección y ordenación final, y descarta resultados parciales ante errores. La lectura real recuperó224 usuarios con 4 peticiones HTTP 200, objetivo máximo 3934 bytes. No valida tamaños arbitrarios de un identificador individual ni convierte este ensayo en prueba de carga.

## 6. Playwright y fallos conservados

El recorrido anterior dejó104 aprobados,20 fallidos y2no completados por el límite global. Incluyó errores414, títulos duplicados y un fallo de interacción del filtro físico. El indicador de sección ahora utiliza texto ordinario solo en usuarios, donde el módulo ya aporta h1, y mantiene h1 en los demás apartados. Las expectativas de Playwright permanecieron iguales. El fallo del filtro físico no se reprodujo en tres repeticiones; no se afirma una causa específica ni una corrección independiente de ese fallo transitorio.

La repetición corregida registra público 133/133 y roles 126/126; fallidos0/0, omitidos0/0, respectivamente. Los reportes JSON/HTML y capturas pertinentes se conservan en e2e/, con revisión de privacidad. No se repitió en esta fase el flujo de mutación controlada de alta/pago/asistencia ni entrega de proveedores. Un filtro o navegación de pagos no demuestra por sí solo la creación persistente de un pago nuevo.

## 7. Compilación web y Android

La compilación web produjo el bundle de producción con configuración loopback sintética, salidas 0 y logs conservados; su duración consta en android/local-web-build.meta-1795981163653-14bf87.json. Se sincronizó Capacitor en una copia privada y Gradle ejecutó assembleDebug y testDebugUnitTest offline, sin publicar. Heap Node/Gradle768MiB, Kotlin en proceso; el comando Gradle real mantiene max-workers2. La configuración de Firebase y firma institucionales no se copió al APK de laboratorio y OTA quedó desactivado.

APK debug:31081923 bytes; SHA-256 b1e3bab0f24350cc83deef837489550dab7f2f296901a2f5a4bfdb962f63fdac; firma verificada. Se compararon66 archivos web con los empaquetados, todos coincidentes. La prueba JUnit es ExampleUnitTest de plantilla, no cobertura de módulos deportivos. El build no modifica los originales de producción; los cambios previos del árbol están identificados por hashes. No hubo distribución o publicación. AndroidWebView:13/13 controles aprobados, 0 fallidos y 0 no ejecutados; estado APROBADO. El recibo de integridad se emitió antes de instalar; la ejecución posterior comprobó la huella del paquete instalado, utilizó un AVD descartable sin conectividad externa y retiró el túnel ADB al terminar. Se detuvo únicamente ese emulador; [salida de detención](android/detener-actual-terminal.meta.json).

Se conservó el rechazo de instalación por firma debug distinta en un AVD anterior. No se eliminaron esa aplicación ni sus datos: se preparó un AVD nuevo. El backend local se detuvo durante una comprobación posterior; se registró el impedimento, se restableció y se limitó a 15 s el sondeo Auth del arnés. Los incidentes de recursos/instalación no se atribuyen automáticamente a defectos funcionales del producto.

## 8. Seguridad y configuración institucional

La [lectura institucional del29](seguridad/produccion-lectura-20261129.json) confirma RLS en xp_ledger/login_rewards, RPC diaria existente e INVOKER, sin permiso anon y con la misma huella observada el 28. Se consultaron exclusivamente metadatos y avisos. Permanecen seis grupos superpuestos de avisos: [function_search_path_mutable](https://supabase.com/docs/guides/database/database-linter?lint=0011_function_search_path_mutable) (19); [extension_in_public](https://supabase.com/docs/guides/database/database-linter?lint=0014_extension_in_public) (1); [anon_security_definer_function_executable](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable) (17); [authenticated_security_definer_function_executable](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable) (19); [auth_leaked_password_protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection) (1); [vulnerable_postgres_version](https://supabase.com/docs/guides/platform/upgrading) (1). No representan seis vulnerabilidades únicas ni se suman indiscriminadamente. No se ejecutaron cambios de permisos, migraciones, funciones, claves, registros o despliegues institucionales. El análisis no constituye una prueba de penetración completa.

Se ejecutó npm audit por separado en los tres árboles de dependencias; los códigos de salida y cantidades por severidad constan en [principal](seguridad/dependencias-principal.json), [functions](seguridad/dependencias-functions.json) y [auxiliar](seguridad/dependencias-auxiliar.json). No se ejecutó audit fix. Vercel identifica riovoley.com en main 3091c0977857766ad88646ed3336f5e92d8411c4; [lectura del despliegue](seguridad/vercel-produccion-20261129.json). Esa versión no es el candidato auditado de esta rama.

## 9. Incidencias, límites y pendientes

Se conservaron los errores del arnés: namespace Docker normalizado de nombre aID; retornoEEXIST antes de ejecutar SQL; limpieza inicial detenida por FK después de borrar Auth sintético, corregida con orden FK y transacción; arranques Jest sin resultados y polyfill de TextEncoder para jsdom; firma debug de AVD anterior y backend local detenido. La reproducción SQL fría pasó tras las correcciones. No se descartaron cambios locales ni se alteraron pruebas protegidas.

La compatibilidad diaria tiene propuesta local revisada, pero falta integrarla en un paquete de transición completo contra el catálogo vigente, tratar otras escrituras derivadas de clientes anteriores, coordinar web/SQL/Edge y controlar escritores. Se necesita respaldo vigente y recuperable al corte. Los cuatro SQL históricos no deben aplicarse cambiando únicamente su huella esperada. Las verificaciones con credenciales de correo/push siguen excluidas. La autorización condicional del titular para producción continúa vigente; los pendientes son técnicos. Esta fase no despliega producción.

[Integridad](INTEGRIDAD.json), [privacidad](PRIVACIDAD.json) y [manifiesto](MANIFIESTO_SHA256.json) identifican los archivos de evidencia. Las pruebas técnicas no acreditan usabilidad, motivación, resultados USE o UES-SF.

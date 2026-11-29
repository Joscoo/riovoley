# Informe de verificación técnica — checkpoint de publicación

RIOVOLEY; rama `fix/seguridad-local-20261029`; base `d2c8ee0836069963f6511fc8aa3471e65193f917`. Árbol con cambios locales, inventariados en [FUENTES_EVALUADAS_FINALES.json](FUENTES_EVALUADAS_FINALES.json). El commit que incorpore este expediente identificará la publicación; no se inventa su SHA antes de crearlo. Ejecución iniciada 2026-11-28T21:10:40.439Z, cierre documental 2026-11-28T21:24:07.179Z; horas UTC (Ecuador UTC−5). Windows 10.0.26300, Node v24.18.0; npm registrado en [herramientas](seguridad/herramientas.json).

## Alcance y método

Se repitieron Jest/Testing Library con cobertura, guardas Node, contratos Edge y npm audit sobre tres árboles. Las entradas de Jest son ficticias y loopback; los preloads del proceso evitan cargar dotenv institucional y corrigen el límite de directorios Windows de la instrumentación. El runner invoca directamente el script CRA de test porque el wrapper histórico crea otro proceso y pierde el preload. Los comandos exactos, fechas, códigos y duraciones están en [COMANDOS.json](COMANDOS.json). No se cambiaron expectativas para ocultar errores; las pruebas protegidas de rutas y de integración lógica no se modificaron. Los cambios de UI/auth/navegación de sesiones concurrentes se conservaron y se incluyeron en la verificación. Revisión de código adicional detectó un solapamiento móvil; su reproducción y corrección están en e2e/.

No se utilizaron las cuentas de .env.e2e: pertenecen a producción. Este checkpoint no inicia sesiones institucionales, no envía mensajes y no despliega SQL, Edge ni web. La autorización del usuario para aplicar el cambio después de cerrar requisitos continúa vigente; los impedimentos que se indican son técnicos. El alcance no constituye una prueba de penetración ni una evaluación de usabilidad o motivación.

## Resultados ejecutados el 28 de noviembre

| Código | Verificación | Casos ejecutados | Aprobados | Fallidos | Omitidos | Estado | Evidencia |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- |
| UT-01 | Jest / Testing Library, 92 suites | 446 | 446 | 0 | 0 | APROBADO | [unitarias/publicacion-jest-final.json](unitarias/publicacion-jest-final.json) |
| CT-01 | Contratos Edge sintéticos | 35 | 35 | 0 | 0 | APROBADO | [TAP](integracion/contratos-publicacion.stdout.log) |
| GD-01 | Guardas de respaldo, restauración y cobertura | 33 | 33 | 0 | 0 | APROBADO | [TAP](integracion/guardas-publicacion.stdout.log) |
| SE-01 | npm audit: app | — | — | — | — | APROBADO: 0 alertas | [JSON original](seguridad/audit-app.stdout.log) |
| SE-02 | npm audit: functions | — | — | — | — | APROBADO: 0 alertas | [JSON original](seguridad/audit-functions.stdout.log) |
| SE-03 | npm audit: auxiliar riovoley | — | — | — | — | APROBADO: 0 alertas | [JSON original](seguridad/audit-auxiliar.stdout.log) |
| SE-04 | Catálogo Supabase, solo lectura | — | — | — | — | EJECUTADO; alcance limitado | [Proyección](seguridad/catalogo-produccion-lectura.json) |
| LY-01 | Render Navbar + Chromium, red abortada | 5 | 5 | 0 | 0 | APROBADO | [Geometría](e2e/navbar-width-green.json) |
| E2-01 | Suites Playwright por rol del candidato actual | 0 | 0 | 0 | 0 | NO EJECUTADO en este checkpoint | Este informe |
| WB-01 | Compilación web actual | — | — | — | — | PENDIENTE de CI del nuevo commit | Workflow technical-readiness |
| AN-01 | Compilación/runtime Android del candidato actual | — | — | — | — | NO EJECUTADO en este checkpoint | Antecedente separado abajo |

Los denominadores no se suman entre herramientas ni entre categorías superpuestas. Un cero de casos no ejecutados no es una aprobación. La comprobación geométrica aislada del Navbar se informa en su JSON separado; no equivale a navegación de la aplicación con backend.

## Unitarias, componentes y gamificación

La ejecución Jest duró 51.577 s como proceso completo. Cobertura: líneas 5357/12081 (44.34 %), sentencias 5718/13342 (42.85 %), funciones 1297/3435 (37.75 %), ramas 4037/11851 (34.06 %). [Resumen original](unitarias/cobertura-publicacion-jest-final/coverage-summary.json). Los intentos anteriores con Unknown 0/0 no representaban cobertura cero ni medición válida.

[Casos y archivos](unitarias/casos-jest.json) y [matriz](MATRIZ_VERIFICACIONES_TESIS.md) permiten rastrear autenticación/sesión, usuarios/permisos, pagos, asistencia, evaluaciones, notificaciones, reportes, componentes y gamificación. Los tests de casos de uso y servicios emplean repositorios/servicios simulados o memoria; incluso gamification.audit.integration.test.js combina lógica en memoria, sin PostgreSQL. Verifican XP/niveles/historial lógico, rachas/logros/retos/campañas/clasificación, identidad/avatar/títulos, monedas/tienda/equipamiento, recompensa diaria y enlaces de asistencia/pagos/evaluación con gamificación según los casos listados. No acreditan persistencia institucional ni entrega de proveedores. La cobertura parcial limita las conclusiones a las aserciones ejecutadas.

## Antecedentes reales conservados — 17 de noviembre

Estos resultados NO se ejecutaron de nuevo el día 28 ni validan automáticamente sus nuevas fuentes UI. [Deno/Auth/REST/PostgreSQL local](../20261117-164003-dispositivos-local-d2c8ee0/integracion/device-green-frozen.json): 17/17 controles finales sobre dispositivos, con JWT local, datos descartables y red de proveedores denegada. Se conservaron el RED de toma de token activo (12/15), el RED de rotación concurrente (16/17), dos intentos fallidos por ReferenceError del arnés y los GREEN posteriores. La corrección impide apropiarse del token activo de otro usuario, permite transferencia después de desactivación y evita terminar sin token activo en la carrera ensayada. Esa carrera dejó dos tokens activos: no demuestra unicidad global. Las 47 tablas/4598 filas conservaron contenido tras limpieza; las secuencias pudieron avanzar. No hubo entrega FCM ni runtime Cloud.

[Compilación Android local](../20261117-164003-dispositivos-local-d2c8ee0/android/apk-local-compilado.json): web, Capacitor y Gradle terminaron con código 0; APK debug de 31.076.564 bytes, SHA-256 9bf23a64866f54f073e7ae1b5a2269fb488aa140a2ed2ac4d0c70b0b8f166e51, firma verificada, sin claves de producción ni distribución. La prueba nativa de plantilla no valida los módulos de negocio. No hubo nuevo emulador en esa fase. Sus fuentes se identifican en [inventario](../20261117-164003-dispositivos-local-d2c8ee0/seguridad/fuentes-compilacion.json). La nueva UI requiere repetir build/runtime antes de distribuir.

[Recuperación de respaldo, proyección sin filas ni nombres Storage](seguridad/recuperacion-antecedente-20261117.json): copia SQL cifrada creada el 17 de noviembre, restaurada y comparada con el archivo sobre 95 tablas TABLE DATA, 28.284 filas y 11 secuencias; 97 tablas totales contando bootstrap. Cuatro SQL originales recorrieron avance/retorno en clon, 4/4, conservando datos y huella final. El operador local SUPERUSER no demuestra equivalencia con permisos Cloud. Storage: 43 objetos, 3.596.269 bytes; 44 GET institucionales de lectura y bytes recuperados coincidentes. Además, un API Storage local recuperó los 43 objetos y verificó descargas antes/después de reiniciar el proceso dentro del mismo contenedor. El primer intento falló antes por SOURCE_PRIVATE_DUMP_FAILED y permanece registrado. No se recreó el contenedor tmpfs ni se demostró persistencia tras destruirlo, recuperación Supabase gestionada o S3. No hay snapshot atómico SQL+Storage. El respaldo tiene once días al checkpoint; no acredita vigencia para un futuro corte. Solo se publican agregados y hashes de recibos privados.

## Seguridad, producción y pendientes

La lectura del catálogo del 28 confirma RLS activo en gamification.xp_ledger y gamification.login_rewards, función pública claim_daily_login_reward existente, SECURITY INVOKER, permiso authenticated y sin permiso anon, e índice único diario presente. La función ya fue aplicada por otra sesión: su ausencia en registros anteriores es histórica. Este checkpoint no repitió llamadas funcionales institucionales. Existencia de RLS no demuestra suficiencia de todas sus políticas; npm audit no cubre vulnerabilidades desconocidas ni garantiza seguridad de las bifurcaciones locales.

El paquete restrictivo SQL anterior no puede aplicarse directamente: su huella cambió y sus políticas de escritura son incompatibles con la RPC INVOKER actual y clientes anteriores. Hace falta preparar y ensayar una transición compatible, coordinar web/Edge/SQL y controlar escritores/clientes existentes. daily-bridge-local.cjs es un prototipo local incompleto, no un release. También faltan regresión E2E del candidato final aislado, nueva compilación/runtime Android si se distribuirá, comprobación del build CI del commit publicado, respaldo vigente al corte y custodia/recuperación apropiada al destino operativo. Las validaciones de correo/push con claves siguen excluidas por el usuario y no se declaran aprobadas. No se requiere resolver esos pendientes de producción para guardar el avance en Git.

Los expedientes parciales del 9 y 17 se conservan sin reinterpretar sus fallos; el [manifiesto](MANIFIESTO_SHA256.json) incluye sus archivos como antecedentes, además del checkpoint actual. [Integridad](INTEGRIDAD.json) y [privacidad](PRIVACIDAD.json) documentan el alcance de la revisión. El push y la ejecución CI posterior se informan con su SHA y enlace; no se atribuyen anticipadamente a este informe.

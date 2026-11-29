'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..'),ctx=JSON.parse(fs.readFileSync(path.join(root,'.e2e-local/daily-compat/current.json'))),e=ctx.evidence;
assert.ok(e.startsWith(path.join(root,'docs/tesis/evidencias/verificacion-tecnica')+path.sep));assert.ok(!fs.existsSync(path.join(e,'MANIFIESTO_SHA256.json')));
const read=f=>JSON.parse(fs.readFileSync(path.join(e,f),'utf8').replace(/^\uFEFF/,'')),sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const latest=(dir,prefix)=>fs.readdirSync(path.join(e,dir)).filter(n=>n.startsWith(prefix)&&n.endsWith('.json')).map(n=>({file:dir+'/'+n,value:read(dir+'/'+n),mtime:fs.statSync(path.join(e,dir,n)).mtimeMs})).sort((a,b)=>{const time=x=>Date.parse(x.value.at||x.value.completedAt||x.value.finishedAt||x.value.end||x.value.startedAt||x.value.start||'')||x.mtime;return time(a)-time(b);}).at(-1);
const narrative=text=>text.split(/(`[^`]*`|\[[^\]]*\]\([^)]*\)|\b[a-f0-9]{32,64}\b)/g).map((part,index)=>index%2?part:part
 .replace(/\b(el|en|con|a|de|líneas|sentencias|funciones|ramas|público|roles|máximo|plantilla|fría|Jest|Base|Tabla|apartado|salida|salidas)(?=\d)/g,'$1 ')
 .replace(/(\d)(?=(?:casos|suites|usuarios|identificadores|registros|archivos|entradas|bytes|caracteres|valores|peticiones|aprobados|fallidos|controles|instancias|assets|minutos)\b)/g,'$1 ')
 .replace(/(\d)y(\d)/g,'$1 y $2').replace(/(\d)de(?=\d| noviembre)/g,'$1 de ')
 .replace(/(\d)([sy])\b/g,'$1 $2').replace(/%de\b/g,'% de').replace(/HTTP(?=\d)/g,'HTTP ')
 .replace(/(\d)XP\b/g,'$1 XP').replace('28–29noviembre2026','28–29 de noviembre de 2026')
 .replace(/PostgREST(?=\d)/g,'PostgREST ').replace(/rolNULL/g,'rol NULL').replace('generabaP0002','generaba P0002')).join('');
const put=(f,data)=>fs.writeFileSync(path.join(e,f),typeof data==='string'?narrative(data):JSON.stringify(data,null,2)+'\n',{flag:'wx'});
const j=read('unitarias/jest-integrado-main.json'),coverage=read('unitarias/cobertura-jest-integrado-main/coverage-summary.json').total;
assert.equal(j.numTotalTests,453);assert.equal(j.numPassedTests,453);assert.equal(j.numFailedTests,0);assert.equal(j.numPendingTests,0);
const tests=j.testResults.map(t=>({file:path.relative(root,t.name).replaceAll('\\','/'),cases:t.assertionResults.map(a=>({name:a.fullName,status:a.status}))}));assert.equal(tests.reduce((n,t)=>n+t.cases.length,0),453);put('unitarias/casos-jest-finales.json',tests);
const daily=latest('integracion','compatibilidad-final'),dailyRed=read('integracion/compatibilidad-red.json'),reviewRed=read('integracion/compatibilidad-review.json'),rollback=latest('integracion','retorno'),cleanup=latest('integracion','limpieza');
assert.equal(daily.value.passed,30);assert.equal(daily.value.failed,0);assert.equal(rollback.value.fingerprintMatches,true);assert.equal(cleanup.value.serverStopped,true);
const bulk=latest('integracion','url-larga-green-real');assert.equal(bulk.value.sourceSha256,sha(path.join(root,'src/shared/infrastructure/http/queryInBatches.js')));
const pw=label=>{const file='e2e/'+label+'/resultados.json',r=read(file);return {file,...r.stats,executed:r.stats.expected+r.stats.unexpected+r.stats.flaky,total:r.stats.expected+r.stats.unexpected+r.stats.flaky+r.stats.skipped};};
const publicPw=pw('publico-corregido'),rolePw=pw('roles-corregidos'),roleRed=pw('roles-actuales'),physical=pw('fisicos-corregidos');
const apk=latest('android','apk-local-compilado'),assets=latest('android','integridad-apk-actual'),web=latest('android','local-web-build.meta'),gradle=latest('android','local-gradle.meta'),inputs=read('android/fuentes-compilacion-integridad.json');
assert.equal(apk.value.sha256,assets.value.apkSha256);assert.equal(apk.value.sha256,inputs.apkSha256);assert.ok(assets.value.apkHashVerified);assert.equal(web.value.exitCode,0);assert.equal(gradle.value.exitCode,0);assert.equal(sha(path.join(root,apk.value.privateApk)),apk.value.sha256);
const runtime=fs.readdirSync(path.join(e,'android')).filter(n=>n.startsWith('webview-actual')&&n.endsWith('.json')).map(n=>({file:'android/'+n,value:read('android/'+n)})).filter(x=>Number.isInteger(x.value.planned)).sort((a,b)=>fs.statSync(path.join(e,a.file)).mtimeMs-fs.statSync(path.join(e,b.file)).mtimeMs).at(-1);
const security=read('seguridad/produccion-lectura-20261129.json'),edgeText=fs.readFileSync(path.join(e,'integracion/contratos-edge.stdout.log'),'utf8');assert.ok(/# tests 35\b/.test(edgeText)&&/# pass 35\b/.test(edgeText));
const runtimeText=runtime?`${runtime.value.passed}/${runtime.value.executed} controles aprobados, ${runtime.value.failed} fallidos y ${runtime.value.notExecuted} no ejecutados; estado ${runtime.value.state}`:'No ejecutado en el APK corregido; comprobar los registros de disponibilidad, instalación y recursos. No se acredita un recorrido Android autenticado nuevo.';
const summary={recordedAt:new Date().toISOString(),baseCommit:read('CONTEXTO.json').commit,candidateCommit:read('seguridad/integracion-main.json').candidateCommit,workingTreeSourceChanges:true,dateSpan:'2026-11-28/2026-11-29 UTC',jest:{tests:453,suites:93,passed:j.numPassedTests,failed:0,skipped:0,coverage},daily,dailyRed:{executed:dailyRed.executed,passed:dailyRed.passed,failed:dailyRed.failed},reviewRed:{executed:reviewRed.executed,passed:reviewRed.passed,failed:reviewRed.failed},rollback,cleanup,bulk,playwright:{public:publicPw,roles:rolePw,rolesRed:roleRed,physicalDiagnostic:physical},edge:{executed:35,passed:35,failed:0},apk,assets,web,gradle,runtime:runtime||null,security,productionChanged:false,productionReady:false};put('RESULTADOS_AUTOMATIZADOS.json',summary);
const row=(id,title,n,p,f,s,state,file)=>`| ${id} | ${title} | ${n} | ${p} | ${f} | ${s} | ${state} | [Evidencia](${file}) |`;
put('INFORME_VERIFICACION_TECNICA.md',`# Informe de verificación técnica de RIOVOLEY

## 1. Identificación, fechas y herramientas

Base: ${summary.baseCommit}; candidato ${summary.candidateCommit}, con fuentes identificadas por [hashes](FUENTES_EVALUADAS_FINALES.json). Inicio: ${read('CONTEXTO.json').at}; continuación el29de noviembre; cierre documental: ${summary.recordedAt}. Fechas UTC; Ecuador UTC−5. Windows, Node/npm, Java y SDK usados constan en [herramientas](seguridad/herramientas-entornos.json). El candidato integra main ${read('seguridad/integracion-main.json').upstreamMain} y conserva las correcciones de consultas por lotes y títulos de panel. Su build se vinculó a450entradas de fuente mediante [comparación de entradas](android/fuentes-compilacion-integridad.json). La integración posterior añadió solo una prueba de repositorio, sin cambiar el código de aplicación empaquetado; [comparación Git](seguridad/integracion-main.json).

## 2. Alcance, metodología y comandos

Se ejecutaron Jest/Testing Library, contratos Node, integración PostgreSQL/PostgREST, Playwright y compilación web/nativa. [COMANDOS.json](COMANDOS.json) conserva comandos, fechas, duraciones y códigos de terminal. La configuración CRA de Jest se mantuvo mediante createJestConfig y runCLI; entorno sintético, dotenv institucional bloqueado e instrumentación Windows acotada al proceso. Los intentos de arranque sin resultados y el error TextEncoder de jsdom se conservan como incidencias de herramientas, sin contarlos como casos funcionales.

La compatibilidad diaria se ensayó en clones NUEVOS del laboratorio sintético, combinando políticas restrictivas V1 con la RPC INVOKER actual. Ese estado híbrido no representa el estado operativo de producción. PostgreSQL y PostgREST16.5 son reales, pero los JWT son sintéticos y no hubo login Auth en esa suite. HTTP se limitó a loopback dentro del espacio de red local de PostgreSQL, sin publicar puertos nuevos. Se crearon cuatro identidades descartables por clon. La comparación de datos usa conteos de core.users/core.students y conteos+digests de xp_ledger/login_rewards: no acredita igualdad de todas las relaciones o secuencias.

Playwright utilizó el Supabase local principal en127.0.0.1:55321/55322, con cuentas descartables, Auth/REST/PostgreSQL reales y proxy externo cerrado. Las suites de recuperación interceptan Auth/REST; no cambian contraseñas reales ni demuestran entrega de correo. Los siete perfiles corresponden a tres WebKit y cuatro Chromium, según [configuración observada](e2e/motores-observados.json), no a dispositivos físicos. El SQL del clon no se instaló en el backend de Playwright. Se mantienen ambos entornos separados al interpretar los resultados. .env.e2e corresponde a producción y no fue utilizado.

## 3. Resultados por herramienta

| Código | Verificación | Casos ejecutados | Aprobados | Fallidos | Omitidos | Estado | Evidencia |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- |
${row('UT-01','Jest / Testing Library completo',453,453,0,0,'APROBADO','unitarias/jest-integrado-main.json')}
${row('CT-01','Contratos Edge sintéticos',35,35,0,0,'APROBADO','integracion/contratos-edge.stdout.log')}
${row('DB-RED','Compatibilidad inicial',18,dailyRed.passed,dailyRed.failed,0,'FALLIDO; reproducción previa','integracion/compatibilidad-red.json')}
${row('DB-REV','Regresiones de revisión previas a corregir',29,reviewRed.passed,reviewRed.failed,0,'FALLIDO; dos defectos reproducidos','integracion/compatibilidad-review.json')}
${row('DB-FIN','Compatibilidad final, repetición fría',30,30,0,0,'APROBADO',daily.file)}
${row('IN-URL','Consulta por lotes contra PG/REST local',1,1,0,0,'APROBADO',bulk.file)}
${row('PW-RED','Roles antes de corregir',roleRed.executed,roleRed.expected,roleRed.unexpected,roleRed.skipped,'FALLIDO; corte global de900s',roleRed.file)}
${row('PW-PUB','Playwright público corregido',publicPw.executed,publicPw.expected,publicPw.unexpected,publicPw.skipped,publicPw.unexpected?'FALLIDO':'APROBADO',publicPw.file)}
${row('PW-ROL','Playwright roles corregido',rolePw.executed,rolePw.expected,rolePw.unexpected,rolePw.skipped,rolePw.unexpected?'FALLIDO':'APROBADO',rolePw.file)}
${row('PW-DIAG','Interacción física tablet: tres repeticiones',physical.executed,physical.expected,physical.unexpected,physical.skipped,physical.unexpected?'FALLIDO':'APROBADO',physical.file)}
${row('AN-JU','JUnit nativo de plantilla',1,1,0,0,'APROBADO; no prueba negocio',assets.file)}
${row('GU-AN','Guardas de entorno, build y cobertura',25,25,0,0,'APROBADO; entradas sintéticas','android/guardas-herramientas-actuales.stdout.log')}
${row('AN-RT','AndroidWebView del candidato corregido',runtime?.value.executed??0,runtime?.value.passed??0,runtime?.value.failed??0,'—',runtime?.value.state||'NO EJECUTADO / BLOQUEADO',runtime?.file||'android/dispositivos-disponibles.json')}
${row('WB-01','Compilación web','—','—','—','—','APROBADO; salida0',web.file)}
${row('AN-APK','Capacitor, Gradle y firma','—','—','—','—','APROBADO; salidas0',apk.file)}

No se suman denominadores entre herramientas, categorías o repeticiones. DB-FIN repite30casos ya aprobados en otro clon; hubo fases GREEN18/18,26/26,29/29 y30/30, conservadas con sus fechas. PW-DIAG repite el mismo caso tres veces y no representa tres funcionalidades. Un build o una comparación de huella no equivale a un conjunto de casos de negocio. Casos no iniciados por un límite de ejecución no se presentan como aprobados.

## 4. Unitarias, componentes y cobertura

Se aprobaron453casos en93suites. Cobertura: líneas${coverage.lines.covered}/${coverage.lines.total} (${coverage.lines.pct}%), sentencias${coverage.statements.pct}%, funciones${coverage.functions.pct}% y ramas${coverage.branches.pct}%; [resumen original](unitarias/cobertura-jest-integrado-main/coverage-summary.json). [Archivos y aserciones](unitarias/casos-jest-finales.json) permiten rastrear autenticación, usuarios/permisos, pagos, asistencia, evaluaciones físicas, comunicaciones, reportes, gamificación e interfaz compartida. Las pruebas de repositorios/servicios emplean mocks o memoria, incluso la integración lógica de gamificación; no demuestran persistencia PostgreSQL. El detalle y solapamientos constan en la [matriz](MATRIZ_VERIFICACIONES_TESIS.md).

## 5. Contratos, integración y correcciones

Los35contratos Edge usan clientes sintéticos. La suite diaria real verificó recompensa canónica de8XP, reintentos, concurrencia, legado interrumpido, reparación de ledger ausente, historial de ayer, timezone Pacific/Kiritimati confirmado por cabecera, campos manipulados, aislamiento, suspensión, permisos, CRUD de personal y rollback ante un fallo provocado después de insertar XP. No se simuló un reloj atravesando medianoche durante un caso: el día esperado se fija al preparar el clon.

La propuesta coloca una operación canónica sin parámetros en esquema privado con elevación limitada a auth.uid(), rol canónico activo y ficha deportiva. La envoltura pública mantiene SECURITY INVOKER. El adaptador de vista devuelve la fila real ante reintentos de clientes anteriores; el acceso directo al ledger base sigue restringido. La revisión detectó rolNULL que no fallaba de forma cerrada y ausencia de ficha que generabaP0002. Se reprodujeron27/29, se corrigieron y se verificaron30/30, con repetición fría30/30. El retorno recuperó la huella del clon y los probes descritos; se retiraron las identidades propias y se detuvo el PostgREST creado, sin reiniciar secuencias.

En listas grandes,224identificadores generaron una URL de8770bytes y HTTP414. Tres regresiones fallaron antes de corregir; se añadieron casos de inbox, claves largas y error en lote posterior. El helper aplica lotes de hasta100valores y aproximadamente4000caracteres codificados, conservando filtros/proyección y ordenación final, y descarta resultados parciales ante errores. La lectura real recuperó${bulk.value.returnedUsers}usuarios con${bulk.value.requests.length}peticiones HTTP200, objetivo máximo${Math.max(...bulk.value.requests.map(r=>r.targetBytes))}bytes. No valida tamaños arbitrarios de un identificador individual ni convierte este ensayo en prueba de carga.

## 6. Playwright y fallos conservados

El recorrido anterior dejó${roleRed.expected}aprobados,${roleRed.unexpected}fallidos y${roleRed.skipped}no completados por el límite global. Incluyó errores414, títulos duplicados y un fallo de interacción del filtro físico. El indicador de sección ahora utiliza texto ordinario solo en usuarios, donde el módulo ya aporta h1, y mantiene h1 en los demás apartados. Las expectativas de Playwright permanecieron iguales. El fallo del filtro físico no se reprodujo en tres repeticiones; no se afirma una causa específica ni una corrección independiente de ese fallo transitorio.

La repetición corregida registra público${publicPw.expected}/${publicPw.total} y roles${rolePw.expected}/${rolePw.total}; fallidos${publicPw.unexpected}/${rolePw.unexpected}, omitidos${publicPw.skipped}/${rolePw.skipped}, respectivamente. Los reportes JSON/HTML y capturas pertinentes se conservan en e2e/, con revisión de privacidad. No se repitió en esta fase el flujo de mutación controlada de alta/pago/asistencia ni entrega de proveedores. Un filtro o navegación de pagos no demuestra por sí solo la creación persistente de un pago nuevo.

## 7. Compilación web y Android

La compilación web produjo el bundle de producción con configuración loopback sintética, salidas0 y logs conservados; su duración consta en ${web.file}. Se sincronizó Capacitor en una copia privada y Gradle ejecutó assembleDebug y testDebugUnitTest offline, sin publicar. Heap Node/Gradle768MiB, Kotlin en proceso; el comando Gradle real mantiene max-workers2. La configuración de Firebase y firma institucionales no se copió al APK de laboratorio y OTA quedó desactivado.

APK debug:${apk.value.bytes}bytes; SHA-256 ${apk.value.sha256}; firma verificada. Se compararon${assets.value.webAssetsCompared}archivos web con los empaquetados, todos coincidentes. La prueba JUnit es ExampleUnitTest de plantilla, no cobertura de módulos deportivos. El build no modifica los originales de producción; los cambios previos del árbol están identificados por hashes. No hubo distribución o publicación. AndroidWebView:${runtimeText}. El recibo de integridad se emitió antes de instalar; la ejecución posterior comprobó la huella del paquete instalado, utilizó un AVD descartable sin conectividad externa y retiró el túnel ADB al terminar. Se detuvo únicamente ese emulador; [salida de detención](android/detener-actual-terminal.meta.json).

Se conservó el rechazo de instalación por firma debug distinta en un AVD anterior. No se eliminaron esa aplicación ni sus datos: se preparó un AVD nuevo. El backend local se detuvo durante una comprobación posterior; se registró el impedimento, se restableció y se limitó a15s el sondeo Auth del arnés. Los incidentes de recursos/instalación no se atribuyen automáticamente a defectos funcionales del producto.

## 8. Seguridad y configuración institucional

La [lectura institucional del29](seguridad/produccion-lectura-20261129.json) confirma RLS en xp_ledger/login_rewards, RPC diaria existente e INVOKER, sin permiso anon y con la misma huella observada el28. Se consultaron exclusivamente metadatos y avisos. Permanecen seis grupos superpuestos de avisos: ${security.groups.map(g=>'['+g.name+']('+g.remediation+') ('+g.count+')').join('; ')}. No representan seis vulnerabilidades únicas ni se suman indiscriminadamente. No se ejecutaron cambios de permisos, migraciones, funciones, claves, registros o despliegues institucionales. El análisis no constituye una prueba de penetración completa.

Se ejecutó npm audit por separado en los tres árboles de dependencias; los códigos de salida y cantidades por severidad constan en [principal](seguridad/dependencias-principal.json), [functions](seguridad/dependencias-functions.json) y [auxiliar](seguridad/dependencias-auxiliar.json). No se ejecutó audit fix. Vercel identifica riovoley.com en main 3091c0977857766ad88646ed3336f5e92d8411c4; [lectura del despliegue](seguridad/vercel-produccion-20261129.json). Esa versión no es el candidato auditado de esta rama.

## 9. Incidencias, límites y pendientes

Se conservaron los errores del arnés: namespace Docker normalizado de nombre aID; retornoEEXIST antes de ejecutar SQL; limpieza inicial detenida por FK después de borrar Auth sintético, corregida con orden FK y transacción; arranques Jest sin resultados y polyfill de TextEncoder para jsdom; firma debug de AVD anterior y backend local detenido. La reproducción SQL fría pasó tras las correcciones. No se descartaron cambios locales ni se alteraron pruebas protegidas.

La compatibilidad diaria tiene propuesta local revisada, pero falta integrarla en un paquete de transición completo contra el catálogo vigente, tratar otras escrituras derivadas de clientes anteriores, coordinar web/SQL/Edge y controlar escritores. Se necesita respaldo vigente y recuperable al corte. Los cuatro SQL históricos no deben aplicarse cambiando únicamente su huella esperada. Las verificaciones con credenciales de correo/push siguen excluidas. La autorización condicional del titular para producción continúa vigente; los pendientes son técnicos. Esta fase no despliega producción.

[Integridad](INTEGRIDAD.json), [privacidad](PRIVACIDAD.json) y [manifiesto](MANIFIESTO_SHA256.json) identifican los archivos de evidencia. Las pruebas técnicas no acreditan usabilidad, motivación, resultados USE o UES-SF.
`);
const categories=[['Caso de uso de gamificación',t=>t.file.includes('/gamification/application/useCases/')],['Servicio público de gamificación',t=>t.file.endsWith('/createGamificationService.test.js')],['Identidad del atleta',t=>/IdentityPortrait\.test|StudentProfileIdentityCard\.test/.test(t.file)],['Wallet y monedas',t=>t.file.endsWith('/createGamificationUseCases.test.js')],['Tienda cosmética',t=>/createGamificationUseCases\.test|cosmeticVisuals\.test|StudentGamificationPanel\.test/.test(t.file)],['Asistencia',t=>t.file.includes('/attendance/')],['Pagos',t=>t.file.includes('/payments/')]];
const trace=categories.map(([category,predicate])=>{const selected=tests.filter(predicate);return {category,files:selected.map(t=>t.file),fileCases:selected.reduce((n,t)=>n+t.cases.length,0),passed:selected.flatMap(t=>t.cases).filter(a=>a.status==='passed').length,overlaps:true};});put('TRAZABILIDAD_AUTOMATIZADA.json',trace);
const useCaseFile='src/features/gamification/application/useCases/createGamificationUseCases.test.js';
const integrationFile='src/features/gamification/application/useCases/gamification.audit.integration.test.js';
const firstProjection=tests.find(t=>t.file===useCaseFile).cases[0];
const scopeDefinitions=[
 ['XP acumulada',useCaseFile,/deriva progreso|persiste perfil/,'XP positiva y proyección numérica; no prueba todos los umbrales.'],
 ['Niveles y progreso',useCaseFile,/deriva progreso|persiste perfil/,'Progreso no negativo y nivel numérico; sin cobertura exhaustiva de límites entre niveles.'],
 ['Historial XP y persistencia lógica',integrationFile,/asistencia|pago|evaluacion/,'Estado en memoria y fuentes sin duplicados; no PostgreSQL.'],
 ['Rachas',useCaseFile,/deriva progreso/,'Una racha semanal esperada en fixture; no todos los calendarios.'],
 ['Logros',useCaseFile,/deriva progreso/,'Primer test, primer pago y logros bloqueados en fixture.'],
 ['Retos y campañas',useCaseFile,/deriva progreso|persiste perfil/,'Proyecciones y llamadas a reemplazo simuladas; no persistencia real de campañas.'],
 ['Clasificaciones por categoría',useCaseFile,/ranking derivado|prioriza la categoria/,'Categoría y filas derivadas; repositorio simulado.'],
 ['Identidad, títulos y avatar',useCaseFile,/Identity|avatar|Avatar|modelSlug|identidad|modelos|variant label/,'Identidad y catálogo; servicio y repositorio simulados.'],
 ['Wallet y monedas',integrationFile,/asistencia/,'Saldo en memoria; se complementa con formateo del wallet en Foundation.'],
 ['Compras cosméticas',useCaseFile,/purchaseCosmetic/,'Delegación, bloqueo por prestigio y respuesta; no transacción de compra en PostgreSQL.'],
 ['Equipar y desequipar',useCaseFile,/equipCosmetic|unequipCosmetic/,'Delegación y proyección con repositorio simulado.'],
 ['Recompensa diaria',integrationFile,/recompensa diaria/,'Memoria; además 30 controles PostgreSQL/PostgREST en clon separado.'],
 ['Asistencia y gamificación',integrationFile,/asistencia/,'Módulos reales y repositorio en memoria.'],
 ['Pagos y gamificación',integrationFile,/pago/,'Crear/modificar y recalcular en memoria; sin pago institucional.'],
 ['Evaluación física y gamificación',integrationFile,/evaluacion/,'Crear/modificar y movimiento único en memoria.'],
];
const detailedScope=scopeDefinitions.map(([item,file,pattern,limit])=>{const cases=tests.find(t=>t.file===file).cases.filter(c=>pattern.test(c.name));assert.ok(cases.length,'MISSING_SCOPE_'+item);return {item,file,cases,executed:cases.length,passed:cases.filter(c=>c.status==='passed').length,dependency:'Mocks or in-memory repository',limitation:limit};});
assert.equal(firstProjection.status,'passed');put('GAMIFICACION_ALCANCE_15.json',detailedScope);
put('MATRIZ_VERIFICACIONES_TESIS.md',`# Matriz de verificaciones para la tesis

Base ${summary.baseCommit}, árbol modificado, fechas28–29noviembre2026. Los conteos Jest corresponden a archivos completos relacionados y se superponen; no todos los casos de wallet/tienda verifican exclusivamente esa categoría. [Detalle de aserciones](unitarias/casos-jest-finales.json).

| Categoría Tabla4-6 | Archivos relacionados | Casos / aprobados | Tipo y dependencias | Limitaciones y evidencia |
| --- | --- | ---: | --- | --- |
${trace.map(t=>'| '+t.category+' | '+t.files.map(f=>'`'+f+'`').join('<br>')+' | '+t.fileCases+' / '+t.passed+' | Jest; mocks o memoria | No prueba PG; [JSON](unitarias/jest-integrado-main.json) |').join('\n')}
| Compilación del proyecto | build-local-android.cjs; Gradle/Capacitor | No aplica | SPA y APK debug reales | Sin distribución; [APK](${apk.file}) |

Ampliaciones con denominadores separados: compatibilidad diaria30/30, repetida en clon nuevo; consultas por lotes1/1 con PostgreSQL/REST reales y${bulk.value.requests.length}GET; seis regresiones nuevas Jest con gateway simulado. Playwright público${publicPw.expected}/${publicPw.total}, roles${rolePw.expected}/${rolePw.total}; diagnóstico físico3/3repeticiones del mismo caso. Auth de recuperación interceptado; Auth de roles local real; SQL diario en otro clon con JWT sintético. No se suman estos denominadores.

Android:${assets.value.webAssetsCompared}assets web iguales, firma y build satisfactorios; JUnit1caso de plantilla; AndroidWebView:${runtimeText}. Seguridad: lectura de RLS/RPC y seis grupos de avisos abiertos, sin cambios institucionales. [Resumen automatizado](RESULTADOS_AUTOMATIZADOS.json), [informe y límites](INFORME_VERIFICACION_TECNICA.md).

## Alcance de las quince verificaciones de gamificación solicitadas

Los conteos siguientes se superponen: un mismo caso puede comprobar varios resultados. [Nombres exactos de casos y estados](GAMIFICACION_ALCANCE_15.json). La comprobación SQL diaria y el runtime nativo mantienen denominadores separados.

| Verificación | Casos relacionados / aprobados | Límite de lo comprobado |
| --- | ---: | --- |
${detailedScope.map(t=>'| '+t.item+' | '+t.executed+' / '+t.passed+' | '+t.limitation+' |').join('\n')}
`);
put('RESULTADOS_PARA_TESIS_4_5.md',`# Propuesta académica para revisión — apartado4.5

La verificación complementaria realizada entre el 28 y el 29 de noviembre de 2026 sobre RIOVOLEY aprobó 453 casos Jest/Testing Library en 93 suites, sin fallos u omisiones, con cobertura de ${coverage.lines.pct}% de líneas, ${coverage.statements.pct}% de sentencias, ${coverage.functions.pct}% de funciones y ${coverage.branches.pct}% de ramas. Estas pruebas utilizaron repositorios simulados o memoria; sus resultados no acreditan por sí solos persistencia en PostgreSQL. Por separado, la suite de compatibilidad diaria aprobó 30 de 30 controles con PostgreSQL y PostgREST reales, repetidos desde un clon nuevo, y los 35 contratos Edge sintéticos resultaron satisfactorios. Se conservaron los fallos previos que sustentaron las correcciones de permisos, rol nulo, ficha deportiva ausente y consultas demasiado largas. La lectura real por lotes recuperó 224 usuarios ficticios con respuestas HTTP 200. [Informe](INFORME_VERIFICACION_TECNICA.md) y [resultados originales](RESULTADOS_AUTOMATIZADOS.json).

Playwright registró ${publicPw.expected} instancias públicas aprobadas de ${publicPw.total} y ${rolePw.expected} instancias aprobadas por rol de ${rolePw.total}, con ${publicPw.unexpected} y ${rolePw.unexpected} fallidas y ${publicPw.skipped} y ${rolePw.skipped} omitidas, respectivamente. La recuperación de contraseña empleó respuestas interceptadas; los recorridos por rol usaron Auth local y datos descartables. La compilación web, sincronización Capacitor y compilación Gradle produjeron un APK debug firmado y verificado, cuyos ${assets.value.webAssetsCompared} archivos web coincidieron con los empaquetados. El caso JUnit nativo corresponde a una plantilla; AndroidWebView: ${runtimeText}. El recorrido anterior por roles, con 104 aprobados, 20 fallidos y 2 no completados por tiempo, permanece identificado por separado en la [matriz](MATRIZ_VERIFICACIONES_TESIS.md) y el informe. Estos resultados no implican preparación integral para producción: faltan la integración del paquete de transición y sus requisitos operativos, y los avisos institucionales siguen abiertos. No se infieren resultados de usabilidad o motivación ni se modifica el documento de tesis.
`);
console.log(JSON.stringify({documentsWritten:3,jest:453,daily:30,public:publicPw.expected,roles:rolePw.expected,apk:apk.value.sha256}));

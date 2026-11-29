'use strict';
// Rebuild the publication checkpoint from original results, without running providers.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process'),assert=require('node:assert/strict');
const h=require('../../e2e/local/harness.cjs');
const root=h.root,e=h.evidence,read=f=>JSON.parse(fs.readFileSync(path.join(e,f),'utf8').replace(/^\uFEFF/,''));
assert.equal(path.basename(e),'20261128-211040-publicacion-d2c8ee0');
assert.ok(!fs.existsSync(path.join(e,'MANIFIESTO_SHA256.json')),'SEALED_CHECKPOINT');
const put=(f,v)=>{const dest=path.join(e,f);fs.mkdirSync(path.dirname(dest),{recursive:true});assert.ok(!fs.existsSync(dest),'OUTPUT_EXISTS: '+f);fs.writeFileSync(dest,typeof v==='string'?v:JSON.stringify(v,null,2)+'\n',{flag:'wx'});};
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const old='../20261117-164003-dispositivos-local-d2c8ee0';
const label=process.argv.find(a=>a.startsWith('--jest='))?.slice(7)||'publicacion-jest';
const j=read('unitarias/'+label+'.json'),jm=read('unitarias/'+label+'.meta.json'),cov=read('unitarias/cobertura-'+label+'/coverage-summary.json').total;
assert.equal(jm.exitCode,0);assert.equal(j.numFailedTests,0);assert.equal(j.numPendingTests,0);
const suites=j.testResults.map(t=>({file:path.relative(root,t.name).replaceAll('\\','/'),cases:t.assertionResults.map(a=>({name:a.fullName,status:a.status}))}));
assert.equal(suites.reduce((n,t)=>n+t.cases.length,0),j.numTotalTests);
put('unitarias/casos-jest.json',suites);
const tap=label=>{const text=fs.readFileSync(path.join(e,label+'.stdout.log'),'utf8'),meta=read(label+'.meta.json');const value=k=>Number(text.match(new RegExp('^# '+k+' (\\d+)','m'))?.[1]);const result={executed:value('tests'),passed:value('pass'),failed:value('fail'),skipped:value('skipped'),exitCode:meta.exitCode,durationSeconds:meta.durationSeconds};assert.ok(Number.isFinite(result.executed));assert.equal(result.exitCode,0);return result;};
const guards=tap('integracion/guardas-publicacion'),contracts=tap('integracion/contratos-publicacion');
const audits=['app','functions','auxiliar'].map(tree=>{const label='seguridad/audit-'+tree;const report=JSON.parse(fs.readFileSync(path.join(e,label+'.stdout.log'),'utf8')),meta=read(label+'.meta.json');return {tree,vulnerabilities:report.metadata.vulnerabilities,dependencies:report.metadata.dependencies.total,exitCode:meta.exitCode,evidence:label+'.stdout.log'};});
assert.ok(audits.every(a=>a.exitCode===0&&a.vulnerabilities.total===0));
const metadata=read('seguridad/catalogo-produccion-lectura.json');
const privateProjection=(file,fields)=>{const from=path.join(root,file),raw=JSON.parse(fs.readFileSync(from));return {privateSource:file,sourceSha256:hash(from),...Object.fromEntries(fields.filter(k=>k in raw).map(k=>[k,raw[k]]))};};
const recovery={
 database:privateProjection('.e2e-local/institutional-backup/artifacts/20261117170358-refresh-be3f6c04/receipt.json',['status','startedAt','finishedAt','bytes','sha256','dumpExitCode','gpgExitCode','decryptExitCode','pgRestoreListExitCode','newIdentityCreated','sourceCountsAndDigestsSameSnapshot','catalogAndDumpSameSnapshot']),
 restore:privateProjection('.e2e-local/backup-refresh-restores/20261117170919-0f55729e/result.json',['status','startedAt','completedAt','restoreExitCode','decryptExitCode','comparedTables','restoredTableCount','archiveRows','restoredRows','comparedSequences','allSequenceStatesMatch','generatedMismatches','allCopiedColumnsMatch','managedSupabaseRecoveryVerified','productionConnectionsPerformed','plaintextFilesOnHost']),
 storage:privateProjection('.e2e-local/storage-refresh/20261117171418-315fc705/receipt.json',['status','startedAt','completedAt','expectedObjects','completedObjects','downloadedBytes','readonlyStorageRequests','storageRequestMethods','allRecoveredObjectHashesMatch','allSourceSizesMatch','allSourceMd5EtagsMatch','newIdentityCreated','sharedSnapshotAcrossDbAndFiles','sourceObjectsChanged']),
 sql:privateProjection('.e2e-local/backup-refresh-rehearsals/20261117172259-95af3c1e/result.json',['status','startedAt','completedAt','executedOriginalSql','passedOriginalSql','finalCloneFingerprint','originalSqlBytesUnchanged','catalogGuardsBypassed','localOperatorSuperuser','cloudOperatorSuperuser','cloudPrivilegeEquivalenceEstablished','sourceUnchangedVerified']),
 storageApi:privateProjection('.e2e-local/storage-api-recovery/20261117174606-ce363666/result.json',['status','startedAt','completedAt','objects','bytes','uploadsSucceeded','downloadsBeforeRestart','downloadsAfterRestart','allRecoveredSha256Match','allSizesMatch','allMimeTypesMatch','apiProcessRestartTested','apiContainerRecreationTested','persistenceAfterTmpfsDestructionTested','managedCloudStorageRecoveryVerified','cloudS3RecoveryVerified','plaintextFilesOnHost','localExistingCredentialsUsed','newKeysCreated','metadataRowsChanged','sourceCatalogUnchanged','sourceNetworkUnchanged']),
 storageApiFirstAttempt:privateProjection('.e2e-local/storage-api-recovery/20261117174507-bfc51409/result.json',['status','stage','toolExitCode','startedAt','completedAt'])
};
assert.equal(recovery.restore.comparedTables,95);assert.equal(recovery.restore.restoredRows,28284);assert.equal(recovery.storage.completedObjects,43);assert.equal(recovery.storageApi.objects,43);assert.equal(recovery.storageApi.allRecoveredSha256Match,true);
put('seguridad/recuperacion-antecedente-20261117.json',recovery);
const prior=read(old+'/integracion/device-green-frozen.json');assert.equal(prior.passed,17);assert.equal(prior.failed,0);
const s={recordedAt:new Date().toISOString(),context:read('CONTEXTO.json'),jest:{tests:j.numTotalTests,passed:j.numPassedTests,failed:j.numFailedTests,skipped:j.numPendingTests,suites:j.numTotalTestSuites,durationSeconds:jm.durationSeconds,evidence:'unitarias/'+label+'.json',coverage:cov},guards,contracts,audits,metadata,productionReady:false,productionDeployedByThisCheckpoint:false,newAndroidBuildExecuted:false,newRoleE2eExecuted:false};
put('RESULTADOS_AUTOMATIZADOS.json',s);
const gam=suites.filter(t=>t.file.includes('/gamification/')),attendance=suites.filter(t=>t.file.includes('/attendance/')),payments=suites.filter(t=>t.file.includes('/payments/'));
const categories=[
 ['Pruebas del caso de uso de gamificación',gam.filter(t=>t.file.includes('/application/useCases/'))],
 ['Pruebas del servicio público de gamificación',gam.filter(t=>t.file.endsWith('/createGamificationService.test.js'))],
 ['Pruebas de identidad del atleta',suites.filter(t=>/IdentityPortrait\.test|StudentProfileIdentityCard\.test/.test(t.file))],
 ['Pruebas de wallet y monedas',gam.filter(t=>t.file.endsWith('/createGamificationUseCases.test.js'))],
 ['Pruebas de tienda cosmética',gam.filter(t=>/createGamificationUseCases\.test|cosmeticVisuals\.test|StudentGamificationPanel\.test/.test(t.file))],
 ['Pruebas de asistencia',attendance],['Pruebas de pagos',payments]
 ];
const count=tests=>tests.reduce((n,t)=>n+t.cases.length,0);
put('TRAZABILIDAD_AUTOMATIZADA.json',categories.map(([category,tests])=>({category,files:tests.map(t=>t.file),fileCases:count(tests),passed:tests.flatMap(t=>t.cases).filter(c=>c.status==='passed').length,overlapsOtherCategories:true,denominator:'Todos los casos de los archivos relacionados; no exclusivamente los de esta categoría.'})));
const evidenceLink=(file,label=file)=>'['+label+']('+file+')';
const layout=read('e2e/navbar-width-green.json');assert.equal(layout.failed,0);assert.equal(layout.passed,5);
const report=`# Informe de verificación técnica — checkpoint de publicación

RIOVOLEY; rama \`${s.context.branch}\`; base \`${s.context.baseCommit}\`. Árbol con cambios locales, inventariados en [FUENTES_EVALUADAS_FINALES.json](FUENTES_EVALUADAS_FINALES.json). El commit que incorpore este expediente identificará la publicación; no se inventa su SHA antes de crearlo. Ejecución iniciada ${s.context.at}, cierre documental ${s.recordedAt}; horas UTC (Ecuador UTC−5). Windows ${s.context.os}, Node ${s.context.node}; npm registrado en [herramientas](seguridad/herramientas.json).

## Alcance y método

Se repitieron Jest/Testing Library con cobertura, guardas Node, contratos Edge y npm audit sobre tres árboles. Las entradas de Jest son ficticias y loopback; los preloads del proceso evitan cargar dotenv institucional y corrigen el límite de directorios Windows de la instrumentación. El runner invoca directamente el script CRA de test porque el wrapper histórico crea otro proceso y pierde el preload. Los comandos exactos, fechas, códigos y duraciones están en [COMANDOS.json](COMANDOS.json). No se cambiaron expectativas para ocultar errores; las pruebas protegidas de rutas y de integración lógica no se modificaron. Los cambios de UI/auth/navegación de sesiones concurrentes se conservaron y se incluyeron en la verificación. Revisión de código adicional detectó un solapamiento móvil; su reproducción y corrección están en e2e/.

No se utilizaron las cuentas de .env.e2e: pertenecen a producción. Este checkpoint no inicia sesiones institucionales, no envía mensajes y no despliega SQL, Edge ni web. La autorización del usuario para aplicar el cambio después de cerrar requisitos continúa vigente; los impedimentos que se indican son técnicos. El alcance no constituye una prueba de penetración ni una evaluación de usabilidad o motivación.

## Resultados ejecutados el 28 de noviembre

| Código | Verificación | Casos ejecutados | Aprobados | Fallidos | Omitidos | Estado | Evidencia |
| --- | --- | ---: | ---: | ---: | ---: | --- | --- |
| UT-01 | Jest / Testing Library, ${j.numTotalTestSuites} suites | ${j.numTotalTests} | ${j.numPassedTests} | ${j.numFailedTests} | ${j.numPendingTests} | APROBADO | ${evidenceLink(s.jest.evidence)} |
| CT-01 | Contratos Edge sintéticos | ${contracts.executed} | ${contracts.passed} | ${contracts.failed} | ${contracts.skipped} | APROBADO | [TAP](integracion/contratos-publicacion.stdout.log) |
| GD-01 | Guardas de respaldo, restauración y cobertura | ${guards.executed} | ${guards.passed} | ${guards.failed} | ${guards.skipped} | APROBADO | [TAP](integracion/guardas-publicacion.stdout.log) |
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

La ejecución Jest duró ${jm.durationSeconds} s como proceso completo. Cobertura: líneas ${cov.lines.covered}/${cov.lines.total} (${cov.lines.pct} %), sentencias ${cov.statements.covered}/${cov.statements.total} (${cov.statements.pct} %), funciones ${cov.functions.covered}/${cov.functions.total} (${cov.functions.pct} %), ramas ${cov.branches.covered}/${cov.branches.total} (${cov.branches.pct} %). [Resumen original](unitarias/cobertura-${label}/coverage-summary.json). Los intentos anteriores con Unknown 0/0 no representaban cobertura cero ni medición válida.

[Casos y archivos](unitarias/casos-jest.json) y [matriz](MATRIZ_VERIFICACIONES_TESIS.md) permiten rastrear autenticación/sesión, usuarios/permisos, pagos, asistencia, evaluaciones, notificaciones, reportes, componentes y gamificación. Los tests de casos de uso y servicios emplean repositorios/servicios simulados o memoria; incluso gamification.audit.integration.test.js combina lógica en memoria, sin PostgreSQL. Verifican XP/niveles/historial lógico, rachas/logros/retos/campañas/clasificación, identidad/avatar/títulos, monedas/tienda/equipamiento, recompensa diaria y enlaces de asistencia/pagos/evaluación con gamificación según los casos listados. No acreditan persistencia institucional ni entrega de proveedores. La cobertura parcial limita las conclusiones a las aserciones ejecutadas.

## Antecedentes reales conservados — 17 de noviembre

Estos resultados NO se ejecutaron de nuevo el día 28 ni validan automáticamente sus nuevas fuentes UI. [Deno/Auth/REST/PostgreSQL local](${old}/integracion/device-green-frozen.json): 17/17 controles finales sobre dispositivos, con JWT local, datos descartables y red de proveedores denegada. Se conservaron el RED de toma de token activo (12/15), el RED de rotación concurrente (16/17), dos intentos fallidos por ReferenceError del arnés y los GREEN posteriores. La corrección impide apropiarse del token activo de otro usuario, permite transferencia después de desactivación y evita terminar sin token activo en la carrera ensayada. Esa carrera dejó dos tokens activos: no demuestra unicidad global. Las 47 tablas/4598 filas conservaron contenido tras limpieza; las secuencias pudieron avanzar. No hubo entrega FCM ni runtime Cloud.

[Compilación Android local](${old}/android/apk-local-compilado.json): web, Capacitor y Gradle terminaron con código 0; APK debug de 31.076.564 bytes, SHA-256 9bf23a64866f54f073e7ae1b5a2269fb488aa140a2ed2ac4d0c70b0b8f166e51, firma verificada, sin claves de producción ni distribución. La prueba nativa de plantilla no valida los módulos de negocio. No hubo nuevo emulador en esa fase. Sus fuentes se identifican en [inventario](${old}/seguridad/fuentes-compilacion.json). La nueva UI requiere repetir build/runtime antes de distribuir.

[Recuperación de respaldo, proyección sin filas ni nombres Storage](seguridad/recuperacion-antecedente-20261117.json): copia SQL cifrada creada el 17 de noviembre, restaurada y comparada con el archivo sobre 95 tablas TABLE DATA, 28.284 filas y 11 secuencias; 97 tablas totales contando bootstrap. Cuatro SQL originales recorrieron avance/retorno en clon, 4/4, conservando datos y huella final. El operador local SUPERUSER no demuestra equivalencia con permisos Cloud. Storage: 43 objetos, 3.596.269 bytes; 44 GET institucionales de lectura y bytes recuperados coincidentes. Además, un API Storage local recuperó los 43 objetos y verificó descargas antes/después de reiniciar el proceso dentro del mismo contenedor. El primer intento falló antes por SOURCE_PRIVATE_DUMP_FAILED y permanece registrado. No se recreó el contenedor tmpfs ni se demostró persistencia tras destruirlo, recuperación Supabase gestionada o S3. No hay snapshot atómico SQL+Storage. El respaldo tiene once días al checkpoint; no acredita vigencia para un futuro corte. Solo se publican agregados y hashes de recibos privados.

## Seguridad, producción y pendientes

La lectura del catálogo del 28 confirma RLS activo en gamification.xp_ledger y gamification.login_rewards, función pública claim_daily_login_reward existente, SECURITY INVOKER, permiso authenticated y sin permiso anon, e índice único diario presente. La función ya fue aplicada por otra sesión: su ausencia en registros anteriores es histórica. Este checkpoint no repitió llamadas funcionales institucionales. Existencia de RLS no demuestra suficiencia de todas sus políticas; npm audit no cubre vulnerabilidades desconocidas ni garantiza seguridad de las bifurcaciones locales.

El paquete restrictivo SQL anterior no puede aplicarse directamente: su huella cambió y sus políticas de escritura son incompatibles con la RPC INVOKER actual y clientes anteriores. Hace falta preparar y ensayar una transición compatible, coordinar web/Edge/SQL y controlar escritores/clientes existentes. daily-bridge-local.cjs es un prototipo local incompleto, no un release. También faltan regresión E2E del candidato final aislado, nueva compilación/runtime Android si se distribuirá, comprobación del build CI del commit publicado, respaldo vigente al corte y custodia/recuperación apropiada al destino operativo. Las validaciones de correo/push con claves siguen excluidas por el usuario y no se declaran aprobadas. No se requiere resolver esos pendientes de producción para guardar el avance en Git.

Los expedientes parciales del 9 y 17 se conservan sin reinterpretar sus fallos; el [manifiesto](MANIFIESTO_SHA256.json) incluye sus archivos como antecedentes, además del checkpoint actual. [Integridad](INTEGRIDAD.json) y [privacidad](PRIVACIDAD.json) documentan el alcance de la revisión. El push y la ejecución CI posterior se informan con su SHA y enlace; no se atribuyen anticipadamente a este informe.
`;
put('INFORME_VERIFICACION_TECNICA.md',report);
const matrix=`# Matriz de verificaciones para la tesis

Checkpoint ${s.context.at}; base ${s.context.baseCommit}. Todos los conteos siguientes proceden de ${s.jest.evidence}. Se cuentan los casos completos de los archivos relacionados; categorías superpuestas, NO sumables. [Detalle machine-readable](TRAZABILIDAD_AUTOMATIZADA.json).

| Categoría Tabla 4-6 | Archivos relacionados | Casos de archivos ejecutados / aprobados | Tipo y dependencias | Limitaciones y evidencia |
| --- | --- | ---: | --- | --- |
${categories.map(([name,tests])=>'| '+name+' | '+tests.map(t=>'`'+t.file+'`').join('<br>')+' | '+count(tests)+' / '+count(tests)+' | Jest; lógica/componentes; repositorios o servicios simulados, memoria | No demuestra PostgreSQL. [Casos](unitarias/casos-jest.json) |').join('\n')}
| Compilación del proyecto | Workflow technical-readiness; antecedente Android del 17 | No aplica | Build web/Gradle; no confundir con casos | Build actual pendiente de CI; [APK antecedente](${old}/android/apk-local-compilado.json) |

Las categorías wallet/tienda/identidad comparten pruebas de proyección y casos de uso; no todos los casos de cada archivo comprueban esa categoría. Se incluyen los nombres de aserción para una selección académica más estrecha, sin inventar un denominador independiente.

## Complementarias

- Contratos Edge: ${contracts.passed}/${contracts.executed}, clientes sintéticos; [TAP](integracion/contratos-publicacion.stdout.log).
- Guardas: ${guards.passed}/${guards.executed}, entradas sintéticas, sin respaldo institucional nuevo; [TAP](integracion/guardas-publicacion.stdout.log).
- Playwright por rol del candidato actual: no ejecutado en este checkpoint. El render aislado Navbar mide geometría y aborta red; no es E2E completo.
- Deno/Auth/REST/PG local del 17: 17/17 con persistencia real descartable; [evidencia](${old}/integracion/device-green-frozen.json). No FCM ni Cloud; carrera con dos tokens activos.
- Android: APK debug local del 17 compilado y verificado; cambios UI del 28 sin nuevo build/runtime todavía.
- Seguridad: tres npm audit con cero avisos; [catálogo RLS/RPC](seguridad/catalogo-produccion-lectura.json), solo lectura, sin evaluación completa de permisos.
- Respaldo SQL/Storage y API Storage local del 17: [proyección agregada](seguridad/recuperacion-antecedente-20261117.json); no recuperación gestionada ni snapshot global.
`;
put('MATRIZ_VERIFICACIONES_TESIS.md',matrix);
put('RESULTADOS_PARA_TESIS_4_5.md',`# Propuesta académica para revisión — apartado 4.5

En la verificación técnica realizada el 28 de noviembre de 2026 sobre RIOVOLEY, con base en el commit ${s.context.baseCommit} y los cambios identificados en el inventario del expediente, se aprobaron ${j.numPassedTests} casos Jest/Testing Library distribuidos en ${j.numTotalTestSuites} suites, sin casos fallidos u omitidos. La cobertura medida fue de ${cov.lines.pct} % de líneas, ${cov.statements.pct} % de sentencias, ${cov.functions.pct} % de funciones y ${cov.branches.pct} % de ramas. Estas pruebas verificaron lógica y componentes mediante repositorios simulados o memoria, por lo que sus resultados no acreditan por sí solos persistencia en PostgreSQL. Por separado, se aprobaron ${contracts.passed}/${contracts.executed} contratos Edge y ${guards.passed}/${guards.executed} guardas automatizadas; los tres árboles de dependencias analizados no presentaron avisos conocidos de npm audit. Los denominadores y la cobertura se sustentan en el [informe](INFORME_VERIFICACION_TECNICA.md), los [casos originales](unitarias/casos-jest.json) y los [resultados automatizados](RESULTADOS_AUTOMATIZADOS.json).

Como antecedente fechado el 17 de noviembre, se conservaron 17/17 controles de integración con Auth, REST y PostgreSQL locales reales, así como una compilación Android debug con sincronización Capacitor y verificación de firma satisfactorias. Estas ejecuciones corresponden a sus fuentes registradas y no sustituyen la regresión de la interfaz modificada posteriormente. La comprobación de catálogo del 28 confirmó RLS en las tablas de movimientos XP y recompensas de inicio de sesión, y la existencia de la RPC diaria, sin evaluar exhaustivamente todos los permisos. No se repitieron las suites E2E por rol ni la compilación/runtime Android del candidato actual; el build web del nuevo commit queda sujeto a su ejecución CI. La compatibilidad del paquete SQL restrictivo con la RPC y los clientes actuales permanece pendiente, al igual que las validaciones de proveedores excluidas por el usuario. Por ello, los resultados respaldan únicamente el alcance técnico ejecutado y no permiten concluir preparación integral para producción ni efectos sobre usabilidad o motivación. Véanse la [matriz](MATRIZ_VERIFICACIONES_TESIS.md) y las evidencias fechadas enlazadas en el informe. Esta propuesta no modifica el documento de tesis.
`);
put('ESTADO_PUBLICACION_Y_PENDIENTES.md',`# Estado del avance

Las pruebas locales documentadas permiten versionar este checkpoint. Después del sello: commit, push a la rama existente y CI sobre su SHA. No se fusiona a main ni se despliega producción en esta publicación.

Pendientes para la transición completa: (1) compatibilidad SQL/RPC/clientes y paquete actualizado; (2) regresión E2E aislada del candidato final; (3) nuevo build/runtime Android si se distribuirá; (4) respaldo vigente, recuperación y custodia al corte; (5) coordinación y comprobaciones posteriores del release. Correo/push con credenciales permanecen fuera del alcance solicitado. No se asigna un porcentaje de funcionamiento a estos requisitos heterogéneos.

El respaldo y los ensayos del 17 son antecedentes satisfactorios con límites; la RPC diaria ya existe en producción el 28. La autorización condicional del titular está registrada; no falta repetirla, sí cumplir requisitos técnicos. [Informe y cifras](INFORME_VERIFICACION_TECNICA.md).
`);
console.log(JSON.stringify({written:true,jest:j.numPassedTests,suites:j.numTotalTestSuites,guards,contracts,audits:audits.map(a=>({tree:a.tree,alerts:a.vulnerabilities.total}))}));

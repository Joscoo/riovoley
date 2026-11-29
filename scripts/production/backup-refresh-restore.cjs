'use strict';
// Local-only restore of the refreshed archive. No Cloud URLs, credentials, or CLI calls.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const b=require('./backup.cjs'),previous=require('./restore-isolated.cjs'),guards=require('./restore-guards.cjs'),safety=require('../e2e/local/safety.cjs');
const {parseCopies,rowDigest}=require('../audit/production/compare-restored-data.cjs');
const root=safety.root,image='sha256:c141fd17ac6a76c4323e90b3aee8ff1a23d2e89e547c2b963cfadc309c079cc2',recipient=require('./backup-refresh.cjs').EXISTING_RECIPIENT;
const archiveFolder=path.join(root,'.e2e-local/institutional-backup/artifacts/20261117170358-refresh-be3f6c04');
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function quoteIdentifier(name){assert.match(name||'',/^[a-z_][a-z0-9_]*$/,'UNSAFE_SQL_IDENTIFIER');return '"'+name+'"';}
function compareRows(expected,actual){const archiveDigest=rowDigest(expected),restoredDigest=rowDigest(actual);return {archiveRows:expected.length,restoredRows:actual.length,archiveDigest,restoredDigest,matches:expected.length===actual.length&&archiveDigest===restoredDigest};}
function eligibleHome(created,hasPrivateKeys,started){return Number.isFinite(created)&&created>=started&&hasPrivateKeys===true;}
function restoreArguments(name){assert.match(name,/^riovoley-restore-[a-z0-9-]+$/);return ['exec','--user','postgres',name,'pg_restore','--exit-on-error','--use-list=/restore/archive.list','-h','/tmp','--username=postgres','--dbname=postgres','/restore/database.dump'];}
function captureCachedArchive(receipt){
 const base=path.join(root,'.e2e-local/gpg'),started=Date.parse(receipt.startedAt);
 const candidates=fs.readdirSync(base,{withFileTypes:true}).filter(entry=>entry.isDirectory()).map(entry=>{const home=path.join(base,entry.name);return {home,created:fs.statSync(home).birthtimeMs,secret:fs.existsSync(path.join(home,'private-keys-v1.d'))};}).filter(entry=>eligibleHome(entry.created,entry.secret,started)).sort((a,b)=>b.created-a.created);
 for(const entry of candidates){
  const args=['--no-options','--homedir',b.gpgPath(entry.home),'--batch','--no-tty'];
  const listed=cp.spawnSync(b.tools().gpg,[...args,'--with-colons','--list-keys'],{env:b.baseEnvironment(),windowsHide:true,timeout:10000,maxBuffer:1024*1024});
  if(listed.status!==0)continue;try{require('./backup-refresh.cjs').assertPublicRecipient(listed.stdout.toString('utf8'),recipient);}catch{continue;}
  const decrypted=cp.spawnSync(b.tools().gpg,[...args,'--pinentry-mode','error','--decrypt',b.gpgPath(receipt.archive)],{env:b.baseEnvironment(),windowsHide:true,timeout:60000,maxBuffer:64*1024*1024});
  if(decrypted.status===0){assert.ok(decrypted.stdout.subarray(0,5).equals(Buffer.from('PGDMP')),'CUSTOM_ARCHIVE_REQUIRED');return {home:entry.home,bytes:decrypted.stdout,candidates:candidates.length,decryptExitCode:0};}
 }
 throw new b.BackupError('LOCAL_RECOVERY_CACHE_UNAVAILABLE');
}
async function restore(){
 const receipt=JSON.parse(fs.readFileSync(path.join(archiveFolder,'receipt.json'),'utf8'));
 assert.equal(receipt.status,'ENCRYPTED_LOGICAL_ARCHIVE_VERIFIED');assert.equal(receipt.projectRef,'mayvvlkvheagkojunzzb');assert.equal(receipt.recipientFingerprint,recipient);assert.equal(path.resolve(receipt.archive),path.join(archiveFolder,'database.pgp'));assert.equal(hash(fs.readFileSync(receipt.archive)),receipt.sha256);assert.equal(receipt.sourceFingerprint,'15b9d9e869fb5113263c485714009878');
 const captured=captureCachedArchive(receipt);
 const stamp=new Date().toISOString().replace(/[-:T]/g,'').slice(0,14)+'-'+crypto.randomBytes(4).toString('hex'),name='riovoley-restore-refresh-'+stamp.toLowerCase(),runFolder=path.join(root,'.e2e-local/backup-refresh-restores',stamp);fs.mkdirSync(runFolder,{recursive:true});
 const metadata=[],resultFile=path.join(runFolder,'result.json');
 const encryptDiagnostic=(stage,bytes)=>{if(!bytes?.length)return;const encrypted=cp.spawnSync(b.tools().gpg,['--no-options','--homedir',b.gpgPath(captured.home),'--batch','--no-tty','--trust-model','always','--recipient',recipient,'--encrypt'],{env:b.baseEnvironment(),windowsHide:true,input:bytes,maxBuffer:64*1024*1024,timeout:60000});if(encrypted.status===0)fs.writeFileSync(path.join(runFolder,stage+'.stderr.pgp'),encrypted.stdout,{flag:'wx'});};
 const run=(stage,command,args,input)=>{
  const started=Date.now(),r=cp.spawnSync(command,args,{env:command==='docker'?safety.localDockerEnv(b.baseEnvironment()):b.baseEnvironment(),windowsHide:true,input,maxBuffer:64*1024*1024,timeout:120000});
  metadata.push({stage,startedAt:new Date(started).toISOString(),durationMilliseconds:Date.now()-started,exitCode:r.status,signal:r.signal,stdoutBytes:r.stdout?.length||0,stderrBytes:r.stderr?.length||0,inputRecorded:false,rawDiagnosticsPublished:false});
  fs.writeFileSync(path.join(runFolder,'steps.json'),JSON.stringify(metadata,null,2)+'\n');
  if(r.status!==0){encryptDiagnostic(stage,r.stderr);throw new b.BackupError(stage+'_'+guards.diagnosticCategory(r.stderr?.toString('utf8')||''),r.status??r.error?.code);}return r.stdout;
 };
 const docker=(stage,args,input)=>run(stage,'docker',safety.dockerArgs(args),input);
 const pg=(stage,args,input)=>run(stage,b.tools().restore,args,input);
 let result={startedAt:new Date().toISOString(),status:'IN_PROGRESS',container:name,imageDigest:image,archiveSha256:receipt.sha256,recipientFingerprint:recipient,productionConnectionsPerformed:false,plaintextFilesOnHost:false,sourceCountsAndDigestsSameSnapshot:false,managedSupabaseRecoveryVerified:false,storageFileObjectsRestored:false,archiveDecryptedFromExistingCache:true,newIdentityCreated:false};
 fs.writeFileSync(resultFile,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
 try{
  assert.equal(JSON.parse(docker('IMAGE_PRESENT',['image','inspect',image]))[0].Id,image,'PINNED_IMAGE_REQUIRED');
  const toc=pg('ARCHIVE_TOC',['--list'],captured.bytes).toString('utf8'),schema=pg('ARCHIVE_SCHEMA',['--schema-only','--file=-'],captured.bytes).toString('utf8');
  assert.equal(hash(Buffer.from(toc)),receipt.tocSha256,'ARCHIVE_TOC_CHANGED');
  const adaptation=previous.compatibleToc(toc),age=previous.ageDefinition(schema),roles=previous.requiredRoles(schema);
  const sourceRoles=JSON.parse(fs.readFileSync(path.join(root,'.e2e-local/backup-refresh-preparation/source-roles-current.json'),'utf8'));assert.ok(Array.isArray(sourceRoles),'CURRENT_ROLE_SNAPSHOT_REQUIRED');assert.deepEqual(sourceRoles.filter(role=>role.rolsuper).map(role=>role.rolname),['supabase_admin'],'SOURCE_SUPERUSER_CHANGED');
  const bootstrap=roles.map(name=>{quoteIdentifier(name);const role=sourceRoles.find(role=>role.rolname===name);assert.ok(role,'CURRENT_SOURCE_ROLE_MISSING');const flags=[['rolsuper','SUPERUSER','NOSUPERUSER'],['rolinherit','INHERIT','NOINHERIT'],['rolcreaterole','CREATEROLE','NOCREATEROLE'],['rolcreatedb','CREATEDB','NOCREATEDB'],['rolreplication','REPLICATION','NOREPLICATION'],['rolbypassrls','BYPASSRLS','NOBYPASSRLS']].map(([key,yes,no])=>role[key]?yes:no);return 'CREATE ROLE '+quoteIdentifier(name)+' NOLOGIN '+flags.join(' ')+';';}).join('\n');
  docker('TARGET_CREATE',['run','-d','--name',name,'--network','none','--log-driver','none','--label','riovoley.audit.scope=institutional-restore','--tmpfs','/restore:rw,noexec,nosuid,size=1g,mode=1777','--entrypoint','/usr/bin/tail',image,'-f','/dev/null']);
  const info=JSON.parse(docker('TARGET_ISOLATION',['inspect',name]))[0];previous.assertIsolated(info,name);
  docker('CLUSTER_INIT',['exec','--user','postgres',name,'initdb','-D','/restore/pgdata','-A','trust','--locale=C.UTF-8','--encoding=UTF8']);
  docker('CLUSTER_START',['exec','-d','--user','postgres',name,'postgres','-D','/restore/pgdata','-c','listen_addresses=','-c','unix_socket_directories=/tmp','-c','shared_preload_libraries=pg_cron,pg_net','-c','cron.launch_active_jobs=off','-c','max_worker_processes=0','-c','log_min_messages=panic','-c','log_min_error_statement=panic']);
  let ready=false;for(let attempt=0;attempt<40;attempt++){const r=cp.spawnSync('docker',safety.dockerArgs(['exec','--user','postgres',name,'pg_isready','-h','/tmp','-d','postgres']),{env:safety.localDockerEnv(b.baseEnvironment()),windowsHide:true,timeout:10000});if(r.status===0){ready=true;break;}await new Promise(resolve=>setTimeout(resolve,200));}assert.ok(ready,'LOCAL_DATABASE_NOT_READY');
  const sql=(stage,text)=>docker(stage,['exec','-i','--user','postgres',name,'psql','-X','-q','-A','-t','-v','ON_ERROR_STOP=1','-h','/tmp','-d','postgres'],Buffer.from(text)).toString('utf8');
  sql('TARGET_ROLES',bootstrap);assert.ok(!/\bIMMUTABLE\b/.test(age),'UNEXPECTED_AGE_VOLATILITY');sql('AGE_COMPATIBILITY',age.replace('LANGUAGE sql','LANGUAGE sql IMMUTABLE'));
  docker('ARCHIVE_TMPFS',['exec','-i','--user','postgres',name,'tee','/restore/database.dump'],captured.bytes);
  docker('TOC_TMPFS',['exec','-i','--user','postgres',name,'tee','/restore/archive.list'],Buffer.from(adaptation.text));
  docker('ARCHIVE_RESTORE',restoreArguments(name));
  sql('AGE_ORIGINAL_DEFINITION',age.replace('CREATE FUNCTION','CREATE OR REPLACE FUNCTION'));
  const fingerprint=sql('CATALOG_CHECK',"BEGIN READ ONLY;SET LOCAL search_path=public,extensions;"+fs.readFileSync(path.join(root,'scripts/audit/production/catalog-fingerprint.sql'),'utf8')+'ROLLBACK;').trim();guards.assertCatalog(receipt.sourceFingerprint,fingerprint);
  const dataText=pg('ARCHIVE_DATA',['--data-only','--file=-'],captured.bytes).toString('utf8'),blocks=parseCopies(dataText),expectedTables=toc.split(/\r?\n/).filter(line=>/^\d+;.* TABLE DATA /.test(line)).length;assert.equal(blocks.length,expectedTables,'COPY_SCOPE_INCOMPLETE');assert.ok(blocks.length>0);
  const tableResults=[];
  for(let index=0;index<blocks.length;index++){
   const block=blocks[index],table=block.table.split('.').map(part=>quoteIdentifier(part)).join('.'),columns=block.columns.map(quoteIdentifier).join(',');
   let output=sql('ROWS_'+index,'BEGIN READ ONLY;SET LOCAL DateStyle=ISO;SET LOCAL TimeZone=UTC;COPY '+table+' ('+columns+') TO STDOUT WITH (FORMAT text);ROLLBACK;').replaceAll('\r\n','\n');if(output.endsWith('\n'))output=output.slice(0,-1);
   const compared=compareRows(block.rows,output?output.split('\n'):[]);tableResults.push({table:block.table,...compared});assert.equal(compared.matches,true,'RESTORED_DATA_MISMATCH');
  }
  const sequences=[];for(const match of dataText.matchAll(/^SELECT pg_catalog\.setval\('([a-z_][a-z0-9_]*\.[a-z_][a-z0-9_]*)', (\d+), (true|false)\);\r?$/gm)){
   const table=match[1].split('.').map(quoteIdentifier).join('.'),state=JSON.parse(sql('SEQUENCE_'+sequences.length,"BEGIN READ ONLY;SELECT json_build_object('value',last_value::text,'called',is_called) FROM "+table+';ROLLBACK;').trim()),matches=state.value===match[2]&&state.called===(match[3]==='true');sequences.push({sequence:match[1],archiveValue:match[2],restoredValue:state.value,called:state.called,matches});assert.equal(matches,true,'SEQUENCE_STATE_MISMATCH');
  }
  const expectedSequences=toc.split(/\r?\n/).filter(line=>/^\d+;.* SEQUENCE SET /.test(line)).length;assert.equal(sequences.length,expectedSequences,'SEQUENCE_SCOPE_INCOMPLETE');
  const health=JSON.parse(sql('TARGET_HEALTH',"BEGIN READ ONLY;SELECT json_build_object('version',current_setting('server_version'),'listen',current_setting('listen_addresses'),'workers',current_setting('max_worker_processes'),'cronActive',current_setting('cron.launch_active_jobs'),'tables',(SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relkind='r' AND n.nspname NOT IN ('pg_catalog','information_schema')));ROLLBACK;").trim());
  assert.equal(health.listen,'');assert.equal(health.workers,'0');assert.equal(health.cronActive,'off');
  const generated=JSON.parse(sql('GENERATED_EXPRESSION',"BEGIN READ ONLY;SELECT json_build_object('expression',pg_get_expr(d.adbin,d.adrelid)) FROM pg_attribute a JOIN pg_attrdef d ON d.adrelid=a.attrelid AND d.adnum=a.attnum WHERE a.attrelid='core.students'::regclass AND a.attname='edad';ROLLBACK;").trim()).expression;assert.match(generated,/^(?:public\.)?calculate_age\([a-z_][a-z0-9_]*\)$/);
  const generatedMismatches=Number(sql('GENERATED_VALUES','BEGIN READ ONLY;SET LOCAL search_path=public,extensions;SELECT count(*) FROM core.students WHERE edad IS DISTINCT FROM '+generated+';ROLLBACK;').trim());assert.equal(generatedMismatches,0,'GENERATED_EXPRESSION_MISMATCH');
  result={...result,status:'ISOLATED_RESTORE_AND_ARCHIVE_DATA_VERIFIED',completedAt:new Date().toISOString(),restoreExitCode:0,decryptExitCode:captured.decryptExitCode,restoredFingerprint:fingerprint,catalogMatchesSourcePreflight:true,restoredTableCount:health.tables,comparedTables:tableResults.length,archiveRows:tableResults.reduce((sum,row)=>sum+row.archiveRows,0),restoredRows:tableResults.reduce((sum,row)=>sum+row.restoredRows,0),allCopiedColumnsMatch:true,tableResults,sequenceStates:sequences,comparedSequences:sequences.length,allSequenceStatesMatch:true,generatedMismatches,health,bootstrapRoles:roles.length,sourceRoleSnapshotSha256:hash(fs.readFileSync(path.join(root,'.e2e-local/backup-refresh-preparation/source-roles-current.json'))),compatibility:{omittedCalculateAgeEntries:adaptation.omitted.length,originalFunctionDefinitionRestored:true,generatedValuesRecomputed:true},isolation:{networkMode:'none',logDriver:'none',publishedPorts:0,hostBindMounts:0,pgdata:'tmpfs:/restore/pgdata'},comparisonSource:'rows and sequence states from this encrypted custom archive; no live source-data comparison',sourceFingerprintAndArchiveSameSnapshot:false};
  console.log(JSON.stringify({status:result.status,result:resultFile,container:name,comparedTables:result.comparedTables,restoredRows:result.restoredRows,comparedSequences:sequences.length,catalogMatches:true,sourceSameSnapshotComparison:false,storageStillPending:true}));return result;
 }catch(error){result={...result,status:'FAILED',completedAt:new Date().toISOString(),stage:error.stage||(/^[A-Z_]+$/.test(error.message||'')?error.message:'ISOLATED_RESTORE_FAILED'),toolExitCode:error.exitCode??null};throw error;
 }finally{captured.bytes.fill(0);fs.writeFileSync(resultFile,JSON.stringify(result,null,2)+'\n');}
}
if(require.main===module)restore().catch(error=>{console.error(JSON.stringify({status:'NOT_COMPLETED',stage:error.stage||(/^[A-Z_]+$/.test(error.message||'')?error.message:'ISOLATED_RESTORE_FAILED'),toolExitCode:error.exitCode??null,rawDiagnosticsPublished:false}));process.exitCode=1;});
module.exports={quoteIdentifier,compareRows,eligibleHome,restoreArguments,captureCachedArchive,restore};

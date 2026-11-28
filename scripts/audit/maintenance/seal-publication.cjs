'use strict';
// Seal the checkpoint and its two unpublished antecedent directories; never rewrites old seals.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process'),assert=require('node:assert/strict');
const h=require('../../e2e/local/harness.cjs'),root=h.root,e=h.evidence;
assert.equal(path.basename(e),'20261128-211040-publicacion-d2c8ee0');
assert.ok(!fs.existsSync(path.join(e,'MANIFIESTO_SHA256.json')),'ALREADY_SEALED');
const git=args=>cp.execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:20*1024*1024});
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(d,x.name)):[path.join(d,x.name)]);
const relative=f=>path.relative(root,f).replaceAll('\\','/'),sha=b=>crypto.createHash('sha256').update(b).digest('hex'),json=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const put=(file,data)=>{const dest=path.join(e,file);assert.ok(!fs.existsSync(dest),'OUTPUT_EXISTS: '+file);fs.writeFileSync(dest,JSON.stringify(data,null,2)+'\n',{flag:'wx'});};
async function main(){
 const changed=[...new Set([...git(['diff','--name-only','-z']).split('\0'),...git(['ls-files','--others','--exclude-standard','-z']).split('\0')].filter(Boolean))];
 assert.ok(changed.every(f=>!f.startsWith('.e2e-local/')&&!/^\.env(?:\.|$)/.test(f)||f==='.env.example'),'PRIVATE_FILE_IN_SCOPE');
 const sourceFiles=changed.filter(f=>!f.startsWith('docs/tesis/evidencias/'));
 const sourceEntries=sourceFiles.map(file=>({file,sha256:sha(fs.readFileSync(path.join(root,file)))}));
 put('FUENTES_EVALUADAS_FINALES.json',{at:new Date().toISOString(),baseCommit:git(['rev-parse','HEAD']).trim(),workingTreeChangesPresent:true,hashesAreWorkingTreeBytes:true,files:sourceEntries});
 const commands=walk(e).filter(f=>f.endsWith('.meta.json')).map(f=>({file:path.relative(e,f).replaceAll('\\','/'),...json(f)}));
 put('COMANDOS.json',{terminal:commands,additionalRecordedRuns:json(path.join(e,'e2e/navbar-width-runs.json')),readonlyMcp:json(path.join(e,'seguridad/catalogo-produccion-lectura.json'))});
 const protectedFiles=['tests/e2e/audit.protected-routes.spec.js','src/features/gamification/application/useCases/gamification.audit.integration.test.js'];
 for(const f of protectedFiles)assert.equal(git(['diff','HEAD','--',f]),'','PROTECTED_TEST_MODIFIED');
 const known=new Set(),collect=(v,k='')=>{if(v&&typeof v==='object')for(const [name,value]of Object.entries(v))collect(value,name);else if(typeof v==='string'&&v.length>=12&&/password|secret|token|key/i.test(k))known.add(v);};
 const credentials=path.join(root,'.e2e-local/credentials.json');if(fs.existsSync(credentials))collect(json(credentials));
 for(const file of fs.readdirSync(root).filter(n=>/^\.env(?:\.|$)/.test(n)&&!n.includes('example'))){if(!fs.statSync(path.join(root,file)).isFile())continue;for(const [name,value]of Object.entries(require('dotenv').parse(fs.readFileSync(path.join(root,file)))))if(/PASSWORD|TOKEN|SECRET|PRIVATE_KEY|PII_ENCRYPTION_KEY|PHONE|EMAIL/.test(name)&&value.length>=8)known.add(value);}
 const scope=[...new Set([...changed.map(f=>path.join(root,f)),...walk(e)])],issues=[],exceptions=[];
 // These files contain deliberately synthetic/loopback connection strings, reviewed in full.
 const syntheticOnly=new Set(['scripts/audit/maintenance/daily-bridge-local.cjs','tests/unit/storage-refresh-restore.test.cjs']);
 for(const f of scope){const body=fs.readFileSync(f,'utf8'),file=relative(f);if([...known].some(v=>body.includes(v)))issues.push({file,type:'KNOWN_PRIVATE_VALUE'});
  if(/-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY|eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}|sb_secret_[A-Za-z0-9_-]{20,}/.test(body))issues.push({file,type:'SECRET_PATTERN'});
  if(/postgres(?:ql)?:\/\/[^\s:]+:[^\s@]+@/.test(body)){if(syntheticOnly.has(file))exceptions.push({file,reason:'Reviewed synthetic test inputs or loopback-only disposable database, no institutional password literal.'});else issues.push({file,type:'DATABASE_URI_PATTERN'});}
  if(/dashboard\/cli\/login\?session_id=[a-f0-9-]{36}/.test(body))issues.push({file,type:'CLI_LOGIN_LINK'});
 }
 assert.equal(issues.length,0,JSON.stringify(issues));
 put('PRIVACIDAD.json',{at:new Date().toISOString(),filesChecked:scope.length,knownPrivateValuesCompared:known.size,issues,reviewedSyntheticExceptions:exceptions,scope:'Changed/untracked files plus current evidence; known local private values and credential patterns. Raw backup data, Storage names and credentials are not in this checkpoint. Not a universal PII detector.'});
 // Compare prior versioned artifacts with their manifests, separating mutable historical source references.
 const manifests=git(['ls-files','-z','docs/tesis/evidencias/**/MANIFIESTO_SHA256.json']).split('\0').filter(Boolean);
 const checks=[];for(const name of manifests){const m=json(path.join(root,name));for(const entry of m.entries||[...m.evidenceFiles||[],...m.additionalTestSources||[]])checks.push({file:path.resolve(root,path.dirname(name),entry.file),sha256:entry.sha256});}
 const mismatches=[];let index=0;await Promise.all(Array.from({length:12},async()=>{while(index<checks.length){const c=checks[index++];assert.ok(c.file.startsWith(root+path.sep),'OUTSIDE_WORKSPACE_MANIFEST');try{if(sha(await fs.promises.readFile(c.file))!==c.sha256)mismatches.push({file:relative(c.file),historicalSource:!relative(c.file).startsWith('docs/tesis/evidencias/')});}catch{mismatches.push({file:relative(c.file),missing:true});}}}));
 assert.ok(!mismatches.some(m=>!m.historicalSource),'SEALED_EVIDENCE_CHANGED: '+JSON.stringify(mismatches));
 const deferred=new Set(['INTEGRIDAD.json','MANIFIESTO_SHA256.json']);let links=0;
 for(const file of walk(e).filter(f=>f.endsWith('.md'))){const body=fs.readFileSync(file,'utf8');assert.ok(!body.includes('\uFFFD'),'INVALID_UNICODE');for(const m of body.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)){if(/^(https?:|#)/.test(m[1]))continue;const target=path.resolve(path.dirname(file),m[1].split('#')[0]);if(!deferred.has(path.basename(target)))assert.ok(fs.existsSync(target),'BROKEN_LINK: '+m[1]);links++;}}
 const s=json(path.join(e,'RESULTADOS_AUTOMATIZADOS.json'));assert.equal(s.jest.tests,446);assert.equal(s.jest.passed,446);assert.equal(s.guards.passed,33);assert.equal(s.contracts.passed,35);
 put('INTEGRIDAD.json',{at:new Date().toISOString(),priorManifests:manifests.length,priorEntries:checks.length,priorEvidenceMatches:true,historicalSourceMismatches:mismatches,protectedTestsUnchanged:protectedFiles,linksChecked:links,brokenLinks:0,denominators:{jest:446,suites:92,guards:33,contracts:35,navbarWidths:5},privacyIssues:0,newProductionDeploymentPerformed:false});
 const antecedents=['20261109-161634-dispositivos-local-0bc835b','20261117-164003-dispositivos-local-d2c8ee0'].flatMap(d=>walk(path.join(path.dirname(e),d)));
 const entries=[...walk(e),...antecedents].map(f=>({file:path.relative(e,f).replaceAll('\\','/'),bytes:fs.statSync(f).size,sha256:sha(fs.readFileSync(f))})).sort((a,b)=>a.file.localeCompare(b.file));
 put('MANIFIESTO_SHA256.json',{at:new Date().toISOString(),algorithm:'SHA-256',note:'Current checkpoint plus explicitly dated unpublished Nov9/17 antecedents. Excludes private artifacts and the manifest itself.',entries});
 for(const x of entries)assert.equal(sha(fs.readFileSync(path.join(e,x.file))),x.sha256);
 console.log(JSON.stringify({sealed:true,entries:entries.length,priorManifests:manifests.length,priorEntries:checks.length,historicalSourceMismatches:mismatches.length,links,privacyIssues:0}));
}
main().catch(err=>{console.error(err.message);process.exitCode=1;});

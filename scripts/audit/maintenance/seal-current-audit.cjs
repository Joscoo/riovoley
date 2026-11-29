'use strict';
// Seal only the active, unpublished compatibility audit. Never rewrites earlier evidence.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const h=require('../../e2e/local/harness.cjs'),root=h.root,e=h.evidence;
assert.equal(e,JSON.parse(fs.readFileSync(path.join(h.runtime,'daily-compat/current.json'))).evidence);
assert.ok(!fs.existsSync(path.join(e,'MANIFIESTO_SHA256.json')),'ALREADY_SEALED');
const git=args=>cp.execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024});
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(d,x.name)):[path.join(d,x.name)]);
const rel=f=>path.relative(root,f).replaceAll('\\','/'),hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'),json=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const put=(f,v)=>fs.writeFileSync(path.join(e,f),JSON.stringify(v,null,2)+'\n',{flag:'wx'});
async function main(){
 const base=json(path.join(e,'CONTEXTO.json')).commit;
 const changed=[...new Set([...git(['diff','--name-only','-z',base]).split('\0'),...git(['ls-files','--others','--exclude-standard','-z']).split('\0')].filter(Boolean))];
 assert.ok(changed.every(f=>!f.startsWith('.e2e-local/')&&!/^\.env(?:\.|$)/.test(f)),'PRIVATE_FILE_IN_SCOPE');
 const source=changed.filter(f=>!f.startsWith('docs/tesis/evidencias/'));
 const finalSources=source.map(file=>({file,sha256:hash(path.join(root,file))}));
 if(!fs.existsSync(path.join(e,'FUENTES_EVALUADAS_FINALES.json')))put('FUENTES_EVALUADAS_FINALES.json',{at:new Date().toISOString(),baseCommit:base,candidateCommit:git(['rev-parse','HEAD']).trim(),hashesAreWorkingTreeBytes:true,files:finalSources});
 else assert.deepEqual(json(path.join(e,'FUENTES_EVALUADAS_FINALES.json')).files,finalSources,'SOURCE_CHANGED_AFTER_REPORT');
 const protectedFiles=['tests/e2e/audit.protected-routes.spec.js','src/features/gamification/application/useCases/gamification.audit.integration.test.js'];
 for(const f of protectedFiles)assert.equal(git(['diff',base,'--',f]),'','PROTECTED_TEST_MODIFIED');
 const s=json(path.join(e,'RESULTADOS_AUTOMATIZADOS.json')),j=json(path.join(e,'unitarias/jest-integrado-main.json'));
 assert.equal(j.numTotalTests,453);assert.equal(j.numPassedTests,453);assert.equal(j.numTotalTestSuites,93);assert.equal(j.numFailedTests,0);assert.equal(j.numPendingTests,0);
 assert.equal(s.jest.tests,j.numTotalTests);assert.equal(s.daily.value.passed,30);assert.equal(s.edge.passed,35);
 assert.equal(s.playwright.public.expected,133);assert.equal(s.playwright.roles.expected,126);
 assert.equal(s.playwright.public.unexpected+s.playwright.roles.unexpected+s.playwright.public.skipped+s.playwright.roles.skipped,0);
 assert.equal(s.apk.value.sha256,s.assets.value.apkSha256);assert.ok(s.assets.value.apkHashVerified);
 const privacy=json(path.join(e,'PRIVACIDAD.json'));assert.equal(privacy.unresolved.length+privacy.unresolvedArchiveEntries.length,0);
 const known=new Set(),collect=(v,k='')=>{if(v&&typeof v==='object')for(const [name,value]of Object.entries(v))collect(value,name);else if(typeof v==='string'&&v.length>=12&&/password|secret|token|key/i.test(k))known.add(v);};
 collect(json(path.join(h.runtime,'credentials.json')));
 for(const file of fs.readdirSync(root).filter(n=>/^\.env(?:\.|$)/.test(n)&&!n.includes('example'))){const f=path.join(root,file);if(!fs.statSync(f).isFile())continue;for(const [name,value]of Object.entries(require('dotenv').parse(fs.readFileSync(f))))if(/PASSWORD|TOKEN|SECRET|PRIVATE_KEY|PII_ENCRYPTION_KEY|PHONE|EMAIL/.test(name)&&value.length>=8)known.add(value);}
 const issues=[],exceptions=[],synthetic=new Set(['scripts/audit/maintenance/daily-compat-lab.cjs']);
 for(const f of [...source.map(f=>path.join(root,f)),...walk(e)]){
  if(/\.(png|jpe?g|woff2?|ico)$/i.test(f))continue;
  const body=fs.readFileSync(f,'utf8'),file=rel(f);
  if([...known].some(v=>body.includes(v)))issues.push({file,type:'KNOWN_PRIVATE_VALUE'});
  if(/-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY|eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}|sb_secret_[A-Za-z0-9_-]{20,}/.test(body))issues.push({file,type:'SECRET_PATTERN'});
  if(/postgres(?:ql)?:\/\/[^\s:]+:[^\s@]+@/.test(body)){if(synthetic.has(file))exceptions.push({file,reason:'Reviewed dynamically composed loopback-only URI for synthetic clone; no institutional credential literal.'});else issues.push({file,type:'DATABASE_URI_PATTERN'});}
  if(/dashboard\/cli\/login\?session_id=[a-f0-9-]{36}/.test(body))issues.push({file,type:'CLI_LOGIN_LINK'});
 }
 assert.equal(issues.length,0,JSON.stringify(issues));
 const manifests=git(['ls-files','-z','docs/tesis/evidencias/**/MANIFIESTO_SHA256.json']).split('\0').filter(Boolean),checks=[];
 for(const name of manifests){const m=json(path.join(root,name));for(const entry of m.entries||[...m.evidenceFiles||[],...m.additionalTestSources||[]])checks.push({file:path.resolve(root,path.dirname(name),entry.file),sha256:entry.sha256});}
 let index=0;const historical=[];await Promise.all(Array.from({length:12},async()=>{while(index<checks.length){const x=checks[index++];assert.ok(x.file.startsWith(root+path.sep));let matches=false;try{const data=await fs.promises.readFile(x.file);matches=crypto.createHash('sha256').update(data).digest('hex')===x.sha256;}catch{}if(!matches)historical.push({file:rel(x.file),historicalSource:!rel(x.file).startsWith('docs/tesis/evidencias/')});}}));
 assert.ok(!historical.some(x=>!x.historicalSource),'SEALED_EVIDENCE_CHANGED: '+JSON.stringify(historical));
 const deferred=new Set(['INTEGRIDAD.json','MANIFIESTO_SHA256.json']);let links=0;
 for(const f of walk(e).filter(f=>f.endsWith('.md'))){const body=fs.readFileSync(f,'utf8');assert.ok(!body.includes('\uFFFD'));for(const m of body.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)){if(/^(https?:|#)/.test(m[1]))continue;const target=path.resolve(path.dirname(f),m[1].split('#')[0]);if(!deferred.has(path.basename(target)))assert.ok(fs.existsSync(target),'BROKEN_LINK: '+m[1]);links++;}}
 put('INTEGRIDAD.json',{at:new Date().toISOString(),priorManifests:manifests.length,priorEntries:checks.length,priorEvidenceMatches:true,historicalSourceMismatches:historical,protectedTestsUnchanged:protectedFiles,linksChecked:links,brokenLinks:0,denominators:{jest:453,suites:93,daily:30,contracts:35,publicPlaywright:133,rolePlaywright:126,physicalRepeats:3,nativeTemplate:1,nativeRuntime:s.runtime?.value||null},sourcePrivacyIssues:issues,reviewedSyntheticExceptions:exceptions,newProductionDeploymentPerformed:false});
 const entries=walk(e).map(f=>({file:path.relative(e,f).replaceAll('\\','/'),bytes:fs.statSync(f).size,sha256:hash(f)})).sort((a,b)=>a.file.localeCompare(b.file));
 put('MANIFIESTO_SHA256.json',{at:new Date().toISOString(),algorithm:'SHA-256',note:'Current evidence after privacy redaction; original unpublished copies preserved privately. Excludes private APK, data archives and this manifest.',entries});
 for(const x of entries)assert.equal(hash(path.join(e,x.file)),x.sha256);
 console.log(JSON.stringify({sealed:true,entries:entries.length,priorManifests:manifests.length,priorEntries:checks.length,historicalSourceMismatches:historical.length,links,privacyIssues:0}));
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});

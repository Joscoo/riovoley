'use strict';
// Activate a byte-identical copy of this checkpoint's local native web build for Playwright.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),h=require('../../e2e/local/harness.cjs');
const native=path.join(h.runtime,'native-local'),work=path.join(native,fs.readdirSync(native).filter(n=>/^\d{14}$/.test(n)).sort().at(-1));
const config=JSON.parse(fs.readFileSync(path.join(work,'project/capacitor.config.json')));assert.match(config.webDir,/^[a-z-]+$/);
const from=path.join(work,'project',config.webDir);
const metas=fs.readdirSync(path.join(h.evidence,'android')).filter(n=>n.startsWith('local-web-build.meta')&&n.endsWith('.json')).map(n=>({file:n,value:JSON.parse(fs.readFileSync(path.join(h.evidence,'android',n)))})).sort((a,b)=>a.value.startedAt.localeCompare(b.value.startedAt));
const meta=metas.at(-1).value;
assert.equal(meta.exitCode,0);assert.ok(fs.existsSync(path.join(from,'asset-manifest.json')));
const dest=path.join(h.runtime,'web-build-'+Date.now());fs.cpSync(from,dest,{recursive:true});
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'),walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(d,x.name)):[path.join(d,x.name)]);
const files=walk(from).map(f=>{const file=path.relative(from,f);assert.equal(hash(f),hash(path.join(dest,file)));return {file:file.replaceAll('\\','/'),sha256:hash(f)};});
const cfile=path.join(h.runtime,'credentials.json'),before=JSON.parse(fs.readFileSync(cfile)),after={...before,activeBuild:path.basename(dest)};
fs.writeFileSync(path.join(h.runtime,'active-build-before-daily-compat-'+Date.now()+'.json'),JSON.stringify({previous:before.activeBuild,next:after.activeBuild,at:new Date().toISOString()}),{flag:'wx'});
fs.writeFileSync(cfile,JSON.stringify(after,null,2));
h.write('compilacion-web/build-actual-para-e2e.json',{at:new Date().toISOString(),buildMeta:'android/'+metas.at(-1).file,source:path.relative(h.root,from).replaceAll('\\','/'),activeCopy:path.relative(h.root,dest).replaceAll('\\','/'),webDir:config.webDir,files,copyHashesVerified:true,buildExitCode:meta.exitCode,scope:'Same local loopback web bytes used by native build; no provider credentials or production destination.'});
console.log(JSON.stringify({currentBuildActivated:true,files:files.length}));

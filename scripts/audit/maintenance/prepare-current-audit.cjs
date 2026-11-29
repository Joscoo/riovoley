'use strict';
// Index existing command receipts and evaluated sources, without manufacturing test results.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const h=require('../../e2e/local/harness.cjs'),e=h.evidence,root=h.root;
assert.equal(e,JSON.parse(fs.readFileSync(path.join(h.runtime,'daily-compat/current.json'))).evidence);
assert.ok(!fs.existsSync(path.join(e,'MANIFIESTO_SHA256.json')));
const git=args=>cp.execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024});
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(x=>x.isDirectory()?walk(path.join(d,x.name)):[path.join(d,x.name)]);
const read=f=>JSON.parse(fs.readFileSync(f,'utf8').replace(/^\uFEFF/,''));
const put=(f,data)=>fs.writeFileSync(path.join(e,f),JSON.stringify(data,null,2)+'\n',{flag:'wx'});
const base=read(path.join(e,'CONTEXTO.json')).commit;
const changed=[...new Set([...git(['diff','--name-only','-z',base]).split('\0'),...git(['ls-files','--others','--exclude-standard','-z']).split('\0')].filter(Boolean))];
const source=changed.filter(f=>!f.startsWith('docs/tesis/evidencias/'));
assert.ok(source.every(f=>!f.startsWith('.e2e-local/')&&!/^\.env(?:\.|$)/.test(f)));
put('FUENTES_EVALUADAS_FINALES.json',{at:new Date().toISOString(),baseCommit:base,candidateCommit:git(['rev-parse','HEAD']).trim(),hashesAreWorkingTreeBytes:true,files:source.map(file=>({file,sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')}))});
const commands=walk(e).filter(f=>/\.meta(?:-[^.]+)?\.json$|-api\.json$/.test(f)).map(f=>({file:path.relative(e,f).replaceAll('\\','/'),...read(f)}));
put('COMANDOS.json',{at:new Date().toISOString(),terminal:commands,readonlyMcp:['seguridad/produccion-lectura-20261129.json','seguridad/vercel-produccion-20261129.json'],scope:'Existing receipts only. Alternate API runs are explicitly identified; repeated terminal/inner command receipts are not independent test denominators.'});
console.log(JSON.stringify({sourceFiles:source.length,commandReceipts:commands.length}));

'use strict';
// Read-only loopback probe using existing dummy local service credentials, never Cloud.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const h=require('../../e2e/local/harness.cjs'),s=require('../../e2e/local/safety.cjs'),local=s.readLocal();
const source=fs.readFileSync(path.join(h.root,'src/shared/infrastructure/http/queryInBatches.js'),'utf8');
const compiled=require('@babel/core').transformSync(source,{babelrc:false,configFile:false,plugins:['@babel/plugin-transform-modules-commonjs']}).code;
const moduleFixture={exports:{}};new Function('module','exports',compiled)(moduleFixture,moduleFixture.exports);
const requests=[],client=require('@supabase/supabase-js').createClient(local.apiUrl,local.serviceRoleKey,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:async(input,init)=>{
 const u=new URL(typeof input==='string'?input:input.url||String(input));assert.equal(u.origin,local.apiUrl);assert.ok(!init?.method||['GET','HEAD'].includes(init.method));
 const r=await fetch(input,{...init,redirect:'error'});requests.push({path:u.pathname,targetBytes:Buffer.byteLength(u.pathname+u.search),status:r.status});return r;
}}});
(async()=>{const students=await client.from('students').select('user_id');assert.equal(students.error,null);const ids=[...new Set(students.data.map(s=>s.user_id).filter(Boolean))];
 const result=await moduleFixture.exports.queryInBatches(ids,chunk=>client.from('users').select('id').in('id',chunk));assert.equal(result.error,null);assert.equal(new Set(result.data.map(x=>x.id)).size,ids.length);assert.ok(requests.every(r=>r.status===200&&r.targetBytes<8192));
 h.write('integracion/url-larga-green-real.json',{at:new Date().toISOString(),executed:1,passed:1,failed:0,requestedUserIds:ids.length,returnedUsers:result.data.length,requests,realPostgreSQLAndPostgREST:true,mockedRepository:false,existingLocalDummyServiceKeyUsed:true,readOnly:true,productionChanged:false,sourceSha256:crypto.createHash('sha256').update(source).digest('hex')});
 console.log(JSON.stringify({requested:ids.length,returned:result.data.length,httpRequests:requests.length,maxTargetBytes:Math.max(...requests.map(r=>r.targetBytes))}));
})().catch(err=>{console.error(s.redact(err.message));process.exitCode=1;});

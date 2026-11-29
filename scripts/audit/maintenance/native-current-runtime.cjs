'use strict';
// Reuse the existing owned-AVD/WebView checks with the current private APK.
// Evidence destination is explicit because desktop Playwright can be writing in e2e/.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),cp=require('node:child_process');
const h=require('../../e2e/local/harness.cjs'),s=require('../../e2e/local/safety.cjs'),c=require('../android/context.cjs');
const expected=JSON.parse(fs.readFileSync(path.join(h.runtime,'daily-compat/current.json'))).evidence;
assert.equal(c.base,expected);assert.ok(!fs.existsSync(path.join(expected,'MANIFIESTO_SHA256.json')));
const local=s.readLocal(),secrets=[local.anonKey,local.serviceRoleKey,local.piiEncryptionKey,...Object.values(local.accounts).map(a=>a.password)];
h.evidence=expected;h.write=(name,data)=>require('../../e2e/local/evidence.cjs').writeNew(expected,name,s.redact(typeof data==='string'?data:JSON.stringify(data,null,2),secrets)+'\n');
h.run=c.run;
const {env,sdk}=require('../android/environment.cjs').environment(),adb=path.join(sdk,'platform-tools/adb.exe');
const profile=JSON.parse(fs.readFileSync(path.join(h.runtime,'emulator-audit.json')));assert.equal(profile.avdName,'riovoley-audit');assert.equal(profile.port,5580);assert.ok(path.resolve(profile.avdPath).startsWith(path.join(h.runtime,'native-validation')+path.sep));
function owned(){const r=cp.spawnSync(adb,['-s','emulator-5580','emu','avd','name'],{env,windowsHide:true,encoding:'utf8',timeout:10000});assert.equal(r.status,0);assert.equal(r.stdout.trim().split(/[\r\n]+/)[0].trim(),profile.avdName);}
async function main(){
 const action=process.argv[2];
 if(action==='launch'){
  const online=cp.execFileSync(adb,['devices'],{env,windowsHide:true,encoding:'utf8'});assert.ok(!online.includes('emulator-5580'),'PORT_ALREADY_OWNED');
  require('../closure/launch-emulator.cjs');
 }else if(action==='install'){
  owned();const native=JSON.parse(fs.readFileSync(path.join(h.runtime,'native-local-current.json'))),receipts=fs.readdirSync(path.join(expected,'android')).filter(n=>n.startsWith('apk-local-compilado')&&n.endsWith('.json')).map(n=>JSON.parse(fs.readFileSync(path.join(expected,'android',n)))).sort((a,b)=>a.completedAt.localeCompare(b.completedAt)),receipt=receipts.at(-1);assert.equal(c.hash(native.apk),receipt.sha256);
  await c.run('android/runtime-instalar-actual',adb,['-s','emulator-5580','install','-r',native.apk],{env});
 }else if(action==='auth'){
  owned();process.argv.push('--label=webview-actual');require('../android/authenticated-webview.cjs');
 }else if(action==='stop'){
  owned();await c.run('android/runtime-emulador-detener',adb,['-s','emulator-5580','emu','kill'],{env});
 }else throw Error('ACTION_REQUIRED');
}
main().catch(err=>{h.write('android/runtime-'+process.argv[2]+'-error.json',{at:new Date().toISOString(),stage:err.code||'NATIVE_RUNTIME_FAILED',message:s.redact(err.message,secrets),productionChanged:false});process.exitCode=1;});

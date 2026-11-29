'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), { pathToFileURL } = require('node:url');
const c = require('./device-context.cjs').read(), h = require('../../e2e/local/harness.cjs'), { readLocal } = require('../../e2e/local/safety.cjs');
const phase = process.argv[2]; assert.ok(['red', 'green', 'review-red', 'green-frozen'].includes(phase));
(async () => {
  const local = readLocal(), dir = path.join(c.privateDir, phase + '-' + Date.now()); fs.mkdirSync(dir);
  const shim = path.join(dir, 'serve.ts'), entry = path.join(dir, 'entry.ts'), map = path.join(dir, 'imports.json');
  fs.writeFileSync(shim, 'export const serve=(h:unknown)=>{(globalThis as any).__deviceHandler=h};\n');
  fs.writeFileSync(map, JSON.stringify({ imports: { 'https://deno.land/std@0.168.0/http/server.ts': pathToFileURL(shim).href } }));
  const frozen = phase === 'green-frozen';
  const candidate = frozen ? JSON.parse(fs.readFileSync(path.join(h.evidence, 'seguridad/candidato-fuentes.json'))) : null;
  const source = path.join(h.root, candidate?.privateDirectory || '', 'supabase/functions/sync-mobile-device/index.ts');
  if (frozen) assert.deepEqual(fs.readFileSync(source), fs.readFileSync(path.join(h.root, 'supabase/functions/sync-mobile-device/index.ts')));
  fs.writeFileSync(entry, 'await import(' + JSON.stringify(pathToFileURL(path.join(__dirname, 'device-entry.ts')).href) + ');\nawait import(' + JSON.stringify(pathToFileURL(source).href) + ');\nawait (globalThis as any).__deviceStart();\n');
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !/SUPABASE|RESEND|FCM|TOKEN|SECRET|PASSWORD|GOOGLE_APPLICATION_CREDENTIALS|FROM_EMAIL/.test(key)));
  Object.assign(env, { SUPABASE_URL: local.apiUrl, SUPABASE_SERVICE_ROLE_KEY: local.serviceRoleKey,
    RIO_DEVICE_USERS: JSON.stringify(['admin', 'student'].map(r => local.accounts[r].userId)), RIO_DEVICE_PREFIX: c.prefix,
    DENO_DIR: path.join(h.runtime, 'deno-cache'), DENO_NO_PROMPT: '1' });
  const args = ['run', ...(frozen ? ['--config=' + path.join(h.root, candidate.privateDirectory, 'supabase/functions/sync-mobile-device/deno.json'), '--frozen'] : ['--no-config']), '--cached-only', '--no-prompt', '--import-map=' + map,
    '--allow-net=127.0.0.1:55321,127.0.0.1:6164', '--deny-net=api.resend.com,fcm.googleapis.com,oauth2.googleapis.com,accounts.google.com',
    '--allow-env', '--allow-read=' + path.join(h.runtime, 'deno-cache'), entry];
  const server = h.run('integracion/device-server-' + phase, path.join(h.runtime, 'deno-tool/node_modules/@deno/win32-x64/deno.exe'), args, { env, timeoutMs: 120000, allowFailure: true });
  let ready = false;
  try {
    for (let i = 0; i < 40 && !ready; i++) { try { ready = (await (await fetch('http://127.0.0.1:6164/__health', { signal: AbortSignal.timeout(300) })).json()).ready; } catch {} if (!ready) await new Promise(r => setTimeout(r, 250)); }
    assert.ok(ready, 'DEVICE_SERVER_NOT_READY');
    const result = await h.run('integracion/device-cases-' + phase, process.execPath, ['scripts/audit/maintenance/device-cases.cjs', phase], { allowFailure: true });
    process.exitCode = result.exitCode;
  } finally {
    if (ready) await fetch('http://127.0.0.1:6164/__stop', { method: 'POST' }).catch(() => {});
    if ((await server).exitCode !== 0) process.exitCode = 1;
  }
})().catch(e => { console.error(e.code || e.message); process.exitCode = 1; });

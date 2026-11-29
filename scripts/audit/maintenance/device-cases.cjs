'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), crypto = require('node:crypto');
const { createClient } = require('@supabase/supabase-js'), { readLocal } = require('../../e2e/local/safety.cjs');
const c = require('./device-context.cjs').read(), h = require('../../e2e/local/harness.cjs'), catalog = require('./packet-context.cjs');
const phase = process.argv[2], local = readLocal(), checks = [], responses = [], observations = [], clients = [], tokens = {}, users = {};
let db, baseline, after, stats, cleanupPassed = false, setupCode = null;
async function check(name, action) { const start = Date.now(); try { await action(); checks.push({ name, state: 'APROBADO', durationMs: Date.now() - start }); } catch (e) { checks.push({ name, state: 'FALLIDO', durationMs: Date.now() - start, code: e.code || 'ASSERTION', expected: typeof e.expected === 'number' ? e.expected : null, actual: typeof e.actual === 'number' ? e.actual : null }); } }
const t = name => c.prefix + name;
async function request(role, body) {
  const r = await fetch('http://127.0.0.1:6164/sync-mobile-device', { method: 'POST', redirect: 'error', headers: { 'Content-Type': 'application/json', ...(role ? { Authorization: 'Bearer ' + (tokens[role] || 'invalid') } : {}) }, body: JSON.stringify(body), signal: AbortSignal.timeout(10000) });
  const data = await r.json(); responses.push({ role: role || 'anonymous', status: r.status, code: data.code }); return { status: r.status, code: data.code };
}
async function row(token) { return (await db.query('SELECT user_id,device_name,app_version,notifications_enabled FROM profiles.mobile_device_registrations WHERE device_token=$1', [t(token)])).rows[0]; }
const upsert = (token, device = 'athlete-device', extra = {}) => ({ action: 'upsert', device_token: t(token), device_id: t(device), platform: 'android', device_name: 'Synthetic audit device', app_version: 'audit-local', ...extra });
async function run() {
  db = await require('../security/local-db.cjs').connect();
  assert.equal((await db.query('SELECT count(*)::int AS n FROM profiles.mobile_device_registrations WHERE device_token LIKE $1', [c.prefix + '%'])).rows[0].n, 0);
  for (const role of ['admin', 'student']) {
    const client = createClient(local.apiUrl, local.anonKey, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => { const url = new URL(typeof input === 'string' ? input : input.url); assert.equal(url.origin, 'http://127.0.0.1:55321'); return fetch(input, { ...init, redirect: 'error' }); } } });
    const r = await client.auth.signInWithPassword(local.accounts[role]); assert.ok(!r.error && r.data.session); assert.equal(r.data.user.id, local.accounts[role].userId);
    users[role] = r.data.user.id; tokens[role] = r.data.session.access_token; clients.push(client);
  }
  const schemas = new Set(['audit', 'billing', 'core', 'gamification', 'profiles', 'public', 'public_content', 'reporting', 'security', 'training']);
  const tables = (await catalog.inventory(db)).filter(r => schemas.has(r.schema)); baseline = await catalog.contents(db, tables);
  await check('anonymous rejected', async () => { assert.equal((await request(null, upsert('a'))).status, 401); });
  await check('invalid JWT rejected', async () => { assert.equal((await request('invalid', upsert('a'))).status, 401); });
  await check('athlete creates persistent device', async () => { const r = await request('student', upsert('a')); assert.equal(r.status, 200); assert.equal(r.code, 'DEVICE_SYNCED'); assert.equal((await row('a'))?.user_id, users.student); });
  await check('same owner updates persistent device', async () => { assert.equal((await request('student', upsert('a', 'athlete-device', { device_name: 'Updated synthetic device', notifications_enabled: false }))).status, 200); const r = await row('a'); assert.equal(r?.device_name, 'Updated synthetic device'); assert.equal(r?.notifications_enabled, false); });
  await check('token rotation disables previous token', async () => { assert.equal((await request('student', upsert('b'))).status, 200); assert.equal((await row('a'))?.notifications_enabled, false); assert.equal((await row('b'))?.notifications_enabled, true); });
  await check('other user cannot deactivate device', async () => { assert.equal((await request('admin', { action: 'remove', device_token: t('b') })).status, 200); assert.equal((await row('b'))?.user_id, users.student); assert.equal((await row('b'))?.notifications_enabled, true); });
  await check('admin can register own device', async () => { assert.equal((await request('admin', upsert('c', 'admin-device'))).status, 200); assert.equal((await row('c'))?.user_id, users.admin); });
  await check('another owner cannot claim token or disable own valid device', async () => { const r = await request('admin', upsert('b', 'admin-device')); observations.push({ operation: 'active-token-conflict', status: r.status, originalOwnerRetained: (await row('b'))?.user_id === users.student, otherValidDeviceStillEnabled: (await row('c'))?.notifications_enabled === true }); assert.equal(r.status, 409); assert.equal(r.code, 'DEVICE_OWNERSHIP_CONFLICT'); assert.equal((await row('b'))?.user_id, users.student); assert.equal((await row('c'))?.notifications_enabled, true); });
  await check('owner deactivates persistent device', async () => { assert.equal((await request('student', { action: 'remove', device_token: t('b') })).status, 200); assert.equal((await row('b'))?.notifications_enabled, false); });
  await check('inactive token can transfer after owner signout', async () => { assert.equal((await request('admin', upsert('b', 'admin-device'))).status, 200); assert.equal((await row('b'))?.user_id, users.admin); assert.equal((await row('b'))?.notifications_enabled, true); });
  await check('concurrent different owners have exactly one winner', async () => { const result = await Promise.all(['admin', 'student'].map(r => request(r, upsert('race', '', { device_id: null })))); assert.deepEqual(result.map(r => r.status).sort(), [200, 409]); const winner = result[0].status === 200 ? 'admin' : 'student'; assert.equal((await row('race'))?.user_id, users[winner]); const loser = winner === 'admin' ? 'student' : 'admin'; assert.equal((await request(loser, upsert('race', '', { device_id: null }))).status, 409); assert.equal((await row('race'))?.user_id, users[winner]); });
  await check('inactive transfer race has exactly one active owner', async () => { assert.equal((await request('student', upsert('inactive-race'))).status, 200); assert.equal((await request('student', { action: 'remove', device_token: t('inactive-race') })).status, 200); const result = await Promise.all(['admin', 'student'].map(role => request(role, upsert('inactive-race', '', { device_id: null })))); assert.deepEqual(result.map(r => r.status).sort(), [200, 409]); assert.equal((await row('inactive-race'))?.user_id, users[result[0].status === 200 ? 'admin' : 'student']); assert.equal((await row('inactive-race'))?.notifications_enabled, true); });
  await check('concurrent token rotations retain an active target', async () => { await fetch('http://127.0.0.1:6164/__rotation/start'); const r = await Promise.all(['rotation-x', 'rotation-y'].map(token => request('student', upsert(token, 'rotation-race')))); assert.ok(r.every(x => x.status === 200)); const x = await row('rotation-x'), y = await row('rotation-y'); observations.push({ operation: 'controlled-rotation-race', activeTargets: Number(x?.notifications_enabled) + Number(y?.notifications_enabled) }); assert.ok(x?.notifications_enabled || y?.notifications_enabled); });
  await check('provider native network denied', async () => { const r = await (await fetch('http://127.0.0.1:6164/__probe/provider')).json(); assert.equal(r.length, 2); assert.ok(r.every(p => p.denied)); });
  await check('unrelated local table write denied', async () => { assert.equal((await (await fetch('http://127.0.0.1:6164/__probe/write')).json()).denied, true); });
  stats = await (await fetch('http://127.0.0.1:6164/__stats')).json();
  await check('real REST device writes observed', async () => { assert.ok(stats.calls.some(r => r.method === 'POST' && r.path === '/rest/v1/mobile_device_registrations')); assert.ok(stats.calls.some(r => r.method === 'PATCH' && r.path === '/rest/v1/mobile_device_registrations')); assert.equal(stats.blocked.length, 1); });
  return tables;
}
(async () => {
  let tables;
  try { tables = await run(); } catch (e) { setupCode = e.code || e.name; }
  finally {
    if (db) {
      try {
        await db.query('DELETE FROM profiles.mobile_device_registrations WHERE device_token LIKE $1 AND user_id=ANY($2::uuid[])', [c.prefix + '%', Object.values(users)]);
        assert.equal((await db.query('SELECT count(*)::int AS n FROM profiles.mobile_device_registrations WHERE device_token LIKE $1', [c.prefix + '%'])).rows[0].n, 0);
        if (tables && baseline) { after = await catalog.contents(db, tables); await check('cleanup restores business contents', async () => { assert.equal(after.contentsSha256, baseline.contentsSha256); assert.equal(after.rows, baseline.rows); }); }
        cleanupPassed = true;
      } catch (e) { setupCode ||= e.code || 'CLEANUP_FAILED'; }
      await db.end();
    }
    for (const client of clients) { try { const r = await client.auth.signOut({ scope: 'local' }); if (r.error) cleanupPassed = false; } catch { cleanupPassed = false; } }
    const source = fs.readFileSync(path.join(h.root, 'supabase/functions/sync-mobile-device/index.ts'));
    const result = { at: new Date().toISOString(), phase, executed: checks.length, passed: checks.filter(t => t.state === 'APROBADO').length, failed: checks.filter(t => t.state === 'FALLIDO').length,
      checks, responses, observations, stats, baseline, after, cleanupPassed, setupCode, sourceSha256: crypto.createHash('sha256').update(source).digest('hex'),
      realAuthRestPostgres: true, providerCredentialsUsed: false, cloudRuntimeUsed: false, productionApplied: false,
      sequenceNote: 'Identity sequence may advance through local inserts/unique conflicts; never reset. Business content equality does not imply unchanged sequence state.' };
    h.write('integracion/device-' + phase + '.json', result); console.log(JSON.stringify({ phase, executed: result.executed, passed: result.passed, failed: result.failed, cleanupPassed, setupCode }));
    if (setupCode || result.failed || !cleanupPassed) process.exitCode = 1;
  }
})();

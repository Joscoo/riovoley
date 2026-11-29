'use strict';
const fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process'), crypto = require('node:crypto'), assert = require('node:assert/strict');
const { root, runtime, readLocal } = require('../../e2e/local/safety.cjs');
const pointer = path.join(runtime, 'device-audit-current.json');
function read() {
  const c = JSON.parse(fs.readFileSync(pointer));
  assert.ok(c.evidence.startsWith(path.join(root, 'docs/tesis/evidencias/verificacion-tecnica') + path.sep));
  assert.ok(c.privateDir.startsWith(runtime + path.sep)); assert.match(c.prefix, /^rv-device-[0-9]+-[a-f0-9]+:/);
  assert.ok(!fs.existsSync(path.join(c.evidence, 'MANIFIESTO_SHA256.json')), 'SEALED_PACKET'); return c;
}
async function init() {
  const db = await require('../security/local-db.cjs').connect(); let version;
  try {
    version = (await db.query('SHOW server_version')).rows[0].server_version;
    const r = await db.query("SELECT c.relkind FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname='mobile_device_registrations'");
    assert.equal(r.rows[0].relkind, 'v');
  } finally { await db.end(); }
  const baseCommit = cp.execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', cwd: root }).trim();
  const at = new Date().toISOString(), stamp = at.replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
  const c = { at, baseCommit, node: process.version, os: require('node:os').release(), postgres: version,
    prefix: 'rv-device-' + Date.now() + '-' + crypto.randomBytes(4).toString('hex') + ':',
    evidence: path.join(root, 'docs/tesis/evidencias/verificacion-tecnica', stamp + '-dispositivos-local-' + baseCommit.slice(0, 7)),
    privateDir: path.join(runtime, 'device-audit', stamp), port: 6164 };
  assert.ok(!fs.existsSync(c.evidence));
  for (const dir of ['unitarias', 'integracion', 'e2e', 'compilacion-web', 'android', 'seguridad']) fs.mkdirSync(path.join(c.evidence, dir), { recursive: true });
  fs.mkdirSync(c.privateDir, { recursive: true }); fs.writeFileSync(pointer, JSON.stringify(c));
  fs.writeFileSync(path.join(runtime, 'evidence-dir.txt'), c.evidence + '\n');
  const h = require('../../e2e/local/harness.cjs');
  h.write('CONTEXTO.json', { ...c, evidence: path.relative(root, c.evidence).replaceAll('\\', '/'), privateDir: path.relative(root, c.privateDir).replaceAll('\\', '/'),
    api: readLocal().apiUrl, institutionalRowsUsed: false, providerCredentialsUsed: false });
  h.write('AUTORIZACION_Y_GATE.json', { recordedAt: new Date().toISOString(), productionApplicationAuthorizedAfterPrerequisites: true,
    instruction: 'dale sigue con lo pendiente y cuando termines aplicalo a produccion',
    credentialTasksRemainExcluded: true, freshCutoffRecoveryEstablished: false, managedWriteControlEstablished: false,
    productionReady: false, productionApplied: false, authorizationIsNotTechnicalEvidence: true });
  console.log(path.relative(root, c.evidence));
}
if (require.main === module) init().catch(e => { console.error(e.code || e.message); process.exitCode = 1; });
module.exports = { read };

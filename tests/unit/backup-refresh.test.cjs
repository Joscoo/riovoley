'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const refresh=require('../../scripts/production/backup-refresh.cjs');
const {BackupError}=require('../../scripts/production/backup.cjs');
const {Readable}=require('node:stream');
const source=require('../../scripts/production/backup-source.json');
const hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function fixture(t){
 const base=path.resolve(__dirname,'../../.e2e-local/backup-refresh-preparation/fixtures');fs.mkdirSync(base,{recursive:true});const dir=fs.mkdtempSync(path.join(base,'synthetic-'));
 const prior=path.join(dir,'prior');fs.mkdirSync(prior);
 fs.writeFileSync(path.join(prior,'database.pgp'),'synthetic encrypted archive');fs.writeFileSync(path.join(prior,'recovery-key.asc'),'synthetic protected recovery');fs.writeFileSync(path.join(prior,'recipient.asc'),'synthetic public key');
 const receipt={status:'ENCRYPTED_LOGICAL_ARCHIVE_VERIFIED',projectRef:source.projectRef,sourceFingerprint:source.expectedFingerprint,recipientFingerprint:refresh.EXISTING_RECIPIENT,archive:path.join(prior,'database.pgp'),sha256:hash('synthetic encrypted archive'),recoveryKey:path.join(prior,'recovery-key.asc'),recoveryKeySha256:hash('synthetic protected recovery')};
 fs.writeFileSync(path.join(prior,'receipt.json'),JSON.stringify(receipt));return {dir,prior,receipt};
}
test('requires the current inputs without imposing a new recovery phrase',()=>{
 assert.deepEqual(refresh.validateInputs({password:'current-db',passphrase:'current phrase'}),{password:'current-db',passphrase:'current phrase'});
 for(const input of [{},{password:'x'},{password:'x',passphrase:'phrase\nextra'},{password:'x\0',passphrase:'phrase'},{password:'x',passphrase:'phrase',newKey:true}])assert.throws(()=>refresh.validateInputs(input));
});
test('validates pinned existing identity and ciphertext hashes without modifying old files',async t=>{
 const {prior,receipt}=fixture(t),before=fs.readFileSync(path.join(prior,'receipt.json'));
 const existing=await refresh.readExisting(prior);assert.equal(existing.recipientFingerprint,receipt.recipientFingerprint);assert.deepEqual(fs.readFileSync(path.join(prior,'receipt.json')),before);
 fs.appendFileSync(receipt.archive,'tampered');await assert.rejects(refresh.readExisting(prior),/EXISTING_ARCHIVE_HASH_MISMATCH/);
});
test('rejects replacement identities and recovery paths outside the original artifact',async t=>{
 const {dir,prior,receipt}=fixture(t);
 for(const patch of [{recipientFingerprint:'A'.repeat(40)},{recoveryKey:path.join(dir,'elsewhere.asc')},{archive:path.join(dir,'elsewhere.pgp')}]){
  fs.writeFileSync(path.join(prior,'receipt.json'),JSON.stringify({...receipt,...patch}));await assert.rejects(refresh.readExisting(prior));
 }
});
test('rejects changed recovery material before any source connection',async t=>{
 const {prior,receipt}=fixture(t);fs.appendFileSync(receipt.recoveryKey,'tampered');await assert.rejects(refresh.readExisting(prior),/EXISTING_RECOVERY_HASH_MISMATCH/);
});
test('accepts exactly the existing primary public fingerprint',()=>{
 const expected=refresh.EXISTING_RECIPIENT,listing='pub:-:3072:1:key:0:0::::::e:\nfpr:::::::::'+expected+':\nsub:-:3072:1:sub:0:0::::::e:\nfpr:::::::::'+'B'.repeat(40)+':\n';
 assert.equal(refresh.assertPublicRecipient(listing,expected),true);
 assert.throws(()=>refresh.assertPublicRecipient(listing+'pub:-:3072:1:other:0:0::::::e:\nfpr:::::::::'+'C'.repeat(40)+':\n',expected));assert.throws(()=>refresh.assertPublicRecipient(listing,'A'.repeat(40)));
});
function fakeOperations(events,fail){return {
 importRecovery(_folder,identity){events.push('import');assert.equal(identity.fingerprint,refresh.EXISTING_RECIPIENT);return '/synthetic/key-home-'+events.length;},
 async verifyArchive(file){events.push(path.basename(file)==='database.pgp'?'verify-previous-or-final':'verify-new');if(fail==='recovery')throw new Error('synthetic sensitive native diagnostic');return {decryptExitCode:0,pgRestoreListExitCode:0,tocSha256:'a'.repeat(64),tocEntries:2};},
 checkFingerprint(){events.push('source-readonly');if(fail==='source')throw new BackupError('CATALOG_DRIFT');return source.expectedFingerprint;},
 async encryptDatabase(folder){events.push('dump-encrypt');const file=path.join(folder,'database.incomplete.pgp');fs.writeFileSync(file,'synthetic new ciphertext',{flag:'wx'});if(fail==='dump')throw new BackupError('DUMP_FAILED',1);return {file,bytes:fs.statSync(file).size,dumpExitCode:0,gpgExitCode:0};}
};}
test('synthetic refresh verifies old recovery first, reuses identity twice, and declares remaining gates',async t=>{
 const {dir,prior}=fixture(t),events=[],previous=await refresh.readExisting(prior),folder=path.join(dir,'new');
 const receipt=await refresh.runRefresh({previous,source,folder,toolset:{ca:'synthetic-ca'},inputs:{password:'current-secret-db',passphrase:'current-secret-recovery'}},fakeOperations(events));
 assert.deepEqual(events,['import','verify-previous-or-final','source-readonly','dump-encrypt','verify-new','import','verify-new']);
 assert.equal(receipt.recipientFingerprint,previous.recipientFingerprint);assert.equal(receipt.independentRecoveryKeyVerified,true);assert.equal(receipt.isolatedDatabaseRestorePerformed,false);assert.equal(receipt.storageObjectsIncluded,false);assert.equal(receipt.sourceCountsAndDigestsSameSnapshot,false);assert.equal(receipt.catalogAndDumpSameSnapshot,false);assert.equal(receipt.newIdentityCreated,false);
 assert.equal(receipt.sha256,hash(fs.readFileSync(path.join(folder,'database.pgp'))));assert.equal(fs.existsSync(path.join(folder,'recovery-key.asc')),false);
 const saved=fs.readFileSync(path.join(folder,'receipt.json'),'utf8');assert.equal(saved.includes('current-secret'),false);assert.equal(receipt.status,'ENCRYPTED_LOGICAL_ARCHIVE_VERIFIED');
});
test('wrong recovery fails locally without connecting to source and records no native diagnostic',async t=>{
 const {dir,prior}=fixture(t),events=[],folder=path.join(dir,'failed');
 await assert.rejects(refresh.runRefresh({previous:await refresh.readExisting(prior),source,folder,toolset:{ca:'synthetic-ca'},inputs:{password:'current-secret-db',passphrase:'current-secret-recovery'}},fakeOperations(events,'recovery')));
 assert.deepEqual(events,['import','verify-previous-or-final']);const text=fs.readFileSync(path.join(folder,'receipt.json'),'utf8');assert.equal(text.includes('sensitive'),false);assert.equal(JSON.parse(text).failureStage,'BACKUP_REFRESH_FAILED');
});
test('an existing run directory is never overwritten or connected to source',async t=>{
 const {dir,prior}=fixture(t),folder=path.join(dir,'new'),events=[];fs.mkdirSync(folder);fs.writeFileSync(path.join(folder,'receipt.json'),'sealed');
 await assert.rejects(refresh.runRefresh({previous:await refresh.readExisting(prior),source,folder,toolset:{ca:'synthetic-ca'},inputs:{password:'current-db',passphrase:'current recovery'}},fakeOperations(events)));
 assert.equal(fs.readFileSync(path.join(folder,'receipt.json'),'utf8'),'sealed');assert.deepEqual(events,[]);
});
test('failed dump retains only incomplete ciphertext and truthful failure receipt',async t=>{
 const {dir,prior}=fixture(t),folder=path.join(dir,'failed-dump'),events=[];
 await assert.rejects(refresh.runRefresh({previous:await refresh.readExisting(prior),source,folder,toolset:{ca:'synthetic-ca'},inputs:{password:'current-db',passphrase:'current recovery'}},fakeOperations(events,'dump')));
 const receipt=JSON.parse(fs.readFileSync(path.join(folder,'receipt.json')));assert.equal(receipt.failureStage,'DUMP_FAILED');assert.equal(receipt.status,'FAILED_INCOMPLETE_ARTIFACT_PRESERVED');assert.equal(fs.existsSync(path.join(folder,'database.pgp')),false);assert.equal(fs.existsSync(path.join(folder,'database.incomplete.pgp')),true);
});
test('private stdin accepts current credentials and rejects oversized or malformed input',async()=>{
 const inputs={password:'synthetic-db',passphrase:'existing synthetic phrase'},bytes=Buffer.from(JSON.stringify(inputs));assert.deepEqual(await refresh.readPrivateInputs(Readable.from([bytes])),inputs);assert.equal(bytes.every(n=>n===0),true);
 await assert.rejects(refresh.readPrivateInputs(Readable.from([Buffer.from('{invalid-json')])));
 await assert.rejects(refresh.readPrivateInputs(Readable.from([Buffer.alloc(32769,1)])));
});
test('catalog drift stops the dump and leaves a failed receipt',async t=>{
 const {dir,prior}=fixture(t),folder=path.join(dir,'drift'),events=[];
 await assert.rejects(refresh.runRefresh({previous:await refresh.readExisting(prior),source,folder,toolset:{ca:'synthetic-ca'},inputs:{password:'current-db',passphrase:'current recovery'}},fakeOperations(events,'source')));
 assert.deepEqual(events,['import','verify-previous-or-final','source-readonly']);assert.equal(fs.existsSync(path.join(folder,'database.pgp')),false);assert.equal(JSON.parse(fs.readFileSync(path.join(folder,'receipt.json'))).failureStage,'CATALOG_DRIFT');
});
test('failed independent recovery leaves the new archive incomplete and cannot claim success',async t=>{
 const {dir,prior}=fixture(t),folder=path.join(dir,'independent-failure'),events=[],operations=fakeOperations(events);let verifications=0;
 const original=operations.verifyArchive;operations.verifyArchive=async(...args)=>{if(++verifications===3)throw new Error('synthetic independent recovery failure');return original(...args);};
 await assert.rejects(refresh.runRefresh({previous:await refresh.readExisting(prior),source,folder,toolset:{ca:'synthetic-ca'},inputs:{password:'current-db',passphrase:'current recovery'}},operations));
 const receipt=JSON.parse(fs.readFileSync(path.join(folder,'receipt.json')));assert.equal(receipt.status,'FAILED_INCOMPLETE_ARTIFACT_PRESERVED');assert.equal(receipt.independentRecoveryKeyVerified,undefined);assert.equal(fs.existsSync(path.join(folder,'database.pgp')),false);assert.equal(fs.existsSync(path.join(folder,'database.incomplete.pgp')),true);
});
test('unapproved production endpoint is rejected before creating a run',async t=>{
 const {dir,prior}=fixture(t),folder=path.join(dir,'unsafe'),events=[];
 await assert.rejects(refresh.runRefresh({previous:await refresh.readExisting(prior),source:{...source,host:'unsafe.invalid'},folder,toolset:{ca:'synthetic-ca'},inputs:{password:'current-db',passphrase:'current recovery'}},fakeOperations(events)));
 assert.deepEqual(events,[]);assert.equal(fs.existsSync(folder),false);
});

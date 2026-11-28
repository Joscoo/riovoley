'use strict';
// Reuse the existing protected identity. This helper never creates keys or uses the Supabase CLI.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),cp=require('node:child_process');
const b=require('./backup.cjs');
const root=path.resolve(__dirname,'../..'),EXISTING_RECIPIENT='3D55DEBF85C4E5C976ADC09C3F9C1274D9C822D3';
const previousFolder=path.join(root,'.e2e-local/institutional-backup/artifacts/20261101-025806-728619b0');
const fail=stage=>{throw new b.BackupError(stage);};
async function shaFile(file){const digest=crypto.createHash('sha256');for await(const bytes of fs.createReadStream(file))digest.update(bytes);return digest.digest('hex');}
function validateInputs(inputs){
 if(!inputs||Object.keys(inputs).some(k=>!['password','passphrase'].includes(k)))fail('CURRENT_CREDENTIALS_REQUIRED');
 for(const key of ['password','passphrase'])if(typeof inputs[key]!=='string'||!inputs[key]||inputs[key].length>8192||/[\r\n\0]/.test(inputs[key]))fail('CURRENT_CREDENTIALS_REQUIRED');
 return inputs;
}
function regularFile(file){const stat=fs.lstatSync(file);if(!stat.isFile()||stat.isSymbolicLink())fail('LOCAL_FILE_REQUIRED');}
async function readExisting(folder=previousFolder){
 const receiptFile=path.join(folder,'receipt.json');regularFile(receiptFile);const r=JSON.parse(fs.readFileSync(receiptFile,'utf8'));
 if(r.status!=='ENCRYPTED_LOGICAL_ARCHIVE_VERIFIED'||r.projectRef!=='mayvvlkvheagkojunzzb'||r.recipientFingerprint!==EXISTING_RECIPIENT||!/^[a-f0-9]{32}$/.test(r.sourceFingerprint||''))fail('PREVIOUS_RECEIPT_INVALID');
 for(const [key,name]of [['archive','database.pgp'],['recoveryKey','recovery-key.asc']])if(typeof r[key]!=='string'||path.resolve(r[key])!==path.join(path.resolve(folder),name))fail('PREVIOUS_PATH_INVALID');
 const publicFile=path.join(folder,'recipient.asc');for(const file of [r.archive,r.recoveryKey,publicFile])regularFile(file);
 if(await shaFile(r.archive)!==r.sha256)fail('EXISTING_ARCHIVE_HASH_MISMATCH');
 if(await shaFile(r.recoveryKey)!==r.recoveryKeySha256)fail('EXISTING_RECOVERY_HASH_MISMATCH');
 return {...r,receiptFile,publicFile};
}
function assertPublicRecipient(listing,expected=EXISTING_RECIPIENT){
 const primary=[];let awaiting=false;
 for(const line of listing.split(/\r?\n/)){const parts=line.split(':');if(parts[0]==='pub')awaiting=true;else if(parts[0]==='sub')awaiting=false;else if(parts[0]==='fpr'&&awaiting){primary.push(parts[9]);awaiting=false;}}
 if(expected!==EXISTING_RECIPIENT||primary.length!==1||primary[0]!==expected)fail('PUBLIC_RECIPIENT_MISMATCH');return true;
}
function checkPublicRecipient(previous,toolset){
 // show-only reads the public packet; it does not import or generate an identity.
 // An explicit empty home avoids implicit writes to the user's global GPG directory.
 const home=b.keyHome();
 const result=cp.spawnSync(toolset.gpg,['--no-options','--homedir',b.gpgPath(home),'--batch','--no-tty','--with-colons','--show-keys',b.gpgPath(previous.publicFile)],{env:b.baseEnvironment(),windowsHide:true,timeout:60000,maxBuffer:1024*1024});
 if(result.status!==0)throw new b.BackupError('PUBLIC_RECIPIENT_CHECK_FAILED',result.status??result.error?.code);
 assertPublicRecipient(result.stdout.toString('utf8'),previous.recipientFingerprint);
}
function safeFailure(error){return error instanceof b.BackupError&&/^[A-Z_]+$/.test(error.stage||'')?error.stage:'BACKUP_REFRESH_FAILED';}
async function runRefresh({previous,source,folder,toolset,inputs},operations=b){
 validateInputs(inputs);b.validateSource(source);if(previous.recipientFingerprint!==EXISTING_RECIPIENT)fail('PUBLIC_RECIPIENT_MISMATCH');
 // Exclusive allocation: no existing artifacts, receipts, or evidence pointers are overwritten.
 fs.mkdirSync(folder,{recursive:false});const receiptFile=path.join(folder,'receipt.json');
 let receipt={startedAt:new Date().toISOString(),status:'IN_PROGRESS',projectRef:source.projectRef,mode:'institutional-refresh-existing-identity',previousReceipt:previous.receiptFile,previousArchiveSha256:previous.sha256,recipientFingerprint:previous.recipientFingerprint,recoveryKey:previous.recoveryKey,recoveryKeySha256:previous.recoveryKeySha256,secretsRecorded:false,newIdentityCreated:false,plaintextFilesOnHost:false,isolatedDatabaseRestorePerformed:false,storageObjectsIncluded:false,globalRolesIncluded:false,sourceCountsAndDigestsSameSnapshot:false,catalogAndDumpSameSnapshot:false};
 fs.writeFileSync(receiptFile,JSON.stringify(receipt,null,2)+'\n',{flag:'wx'});
 let env;
 try{
  const identity={fingerprint:previous.recipientFingerprint,recoveryFile:previous.recoveryKey};
  identity.home=operations.importRecovery(folder,identity,inputs.passphrase,toolset);
  // Prove that the CURRENT recovery material works locally before any production connection.
  await operations.verifyArchive(previous.archive,identity,inputs.passphrase,toolset,identity.home);
  env=b.pgEnvironment(source,inputs.password,toolset.ca);
  const fingerprint=operations.checkFingerprint(source,env,toolset);
  if(fingerprint!==source.expectedFingerprint)fail('CATALOG_DRIFT');
  const archive=await operations.encryptDatabase(folder,env,identity,toolset);
  const verification=await operations.verifyArchive(archive.file,identity,inputs.passphrase,toolset,identity.home);
  const recoveryHome=operations.importRecovery(folder,identity,inputs.passphrase,toolset);
  await operations.verifyArchive(archive.file,identity,inputs.passphrase,toolset,recoveryHome);
  const finalFile=path.join(folder,'database.pgp');if(fs.existsSync(finalFile))fail('NEW_ARCHIVE_REQUIRED');fs.renameSync(archive.file,finalFile);
  receipt={...receipt,...verification,finishedAt:new Date().toISOString(),status:'ENCRYPTED_LOGICAL_ARCHIVE_VERIFIED',sourceFingerprint:fingerprint,archive:finalFile,bytes:archive.bytes,sha256:await shaFile(finalFile),dumpExitCode:archive.dumpExitCode,gpgExitCode:archive.gpgExitCode,independentRecoveryKeyVerified:true,previousRecoveryVerifiedBeforeSource:true,databaseSnapshot:'pg_dump native consistent snapshot; no external counts or digests captured'};
  return receipt;
 }catch(error){receipt={...receipt,finishedAt:new Date().toISOString(),status:'FAILED_INCOMPLETE_ARTIFACT_PRESERVED',failureStage:safeFailure(error),toolExitCode:error instanceof b.BackupError?error.exitCode??null:null};throw error;
 }finally{if(env)delete env.PGPASSWORD;fs.writeFileSync(receiptFile,JSON.stringify(receipt,null,2)+'\n');}
}
async function prepareLocal(){
 const source=b.validateSource(JSON.parse(fs.readFileSync(path.join(__dirname,'backup-source.json'),'utf8'))),previous=await readExisting(),toolset=b.tools();
 for(const file of [toolset.dump,toolset.restore,toolset.psql,toolset.gpg,toolset.ca])regularFile(file);
 checkPublicRecipient(previous,toolset);return {source,previous,toolset};
}
async function readPrivateInputs(stream){
 if(stream.isTTY)fail('PRIVATE_STDIN_REQUIRED');const buffers=[];let length=0;for await(const chunk of stream){length+=chunk.length;if(length>32768)fail('PRIVATE_INPUT_TOO_LARGE');buffers.push(chunk);}
 let inputs;const bytes=Buffer.concat(buffers);try{inputs=JSON.parse(bytes.toString('utf8'));}catch{fail('PRIVATE_INPUT_INVALID');}finally{bytes.fill(0);for(const chunk of buffers)chunk.fill(0);}return validateInputs(inputs);
}
async function main(args=process.argv.slice(2)){
 if(args.length!==1||!['--check-inputs','--create'].includes(args[0]))fail('USE_BACKUP_REFRESH_ASSISTANT');
 const prepared=await prepareLocal();
 if(args[0]==='--check-inputs'){console.log(JSON.stringify({status:'LOCAL_INPUT_FILES_VERIFIED',productionConnectionsPerformed:false,newIdentityCreated:false,requiredLocalInputs:['current PostgreSQL password','current recovery passphrase'],storageAndIsolatedRestorePending:true}));return;}
 const inputs=await readPrivateInputs(process.stdin);try{
  const stamp=new Date().toISOString().replace(/[-:T]/g,'').slice(0,14)+'-refresh-'+crypto.randomBytes(4).toString('hex'),folder=path.join(root,'.e2e-local/institutional-backup/artifacts',stamp);
  const receipt=await runRefresh({...prepared,folder,inputs});console.log(JSON.stringify({status:receipt.status,receipt:path.join(folder,'receipt.json'),isolatedRestorePending:true,storageBackupPending:true}));
 }finally{inputs.password=null;inputs.passphrase=null;}
}
if(require.main===module)main().catch(error=>{console.error(JSON.stringify({status:'NOT_COMPLETED',stage:safeFailure(error),toolExitCode:error instanceof b.BackupError?error.exitCode??null:null,rawDiagnosticsPublished:false}));process.exitCode=1;});
module.exports={EXISTING_RECIPIENT,validateInputs,readExisting,assertPublicRecipient,checkPublicRecipient,runRefresh,prepareLocal,readPrivateInputs,main};

'use strict';
// Existing credentials and decrypted bytes stay in this process; only GET reaches Storage.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const b=require('./backup.cjs'),storage=require('./storage-backup.cjs'),safety=require('../e2e/local/safety.cjs'),restore=require('./backup-refresh-restore.cjs');
const root=safety.root,project='mayvvlkvheagkojunzzb',origin='https://'+project+'.supabase.co',sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function selectExistingServerKey(text){let keys;try{keys=JSON.parse(text);}catch{throw new b.BackupError('CLI_API_KEYS_RESPONSE_INVALID');}assert.ok(Array.isArray(keys),'CLI_API_KEYS_ARRAY_REQUIRED');const matches=keys.filter(key=>key.name==='service_role'&&typeof key.api_key==='string');assert.equal(matches.length,1,'EXISTING_SERVICE_ROLE_KEY_REQUIRED');storage.validateServerKey(matches[0].api_key);return matches[0].api_key;}
function assertObjectBytes(bytes,metadata){assert.equal(bytes.length,Number(metadata.size),'OBJECT_SIZE_CHANGED');const etag=String(metadata.eTag||metadata.etag||'').replaceAll('"','');assert.match(etag,/^[a-f0-9]{32}$/i,'OBJECT_ETAG_NOT_COMPARABLE');assert.equal(crypto.createHash('md5').update(bytes).digest('hex'),etag.toLowerCase(),'OBJECT_ETAG_CHANGED');return true;}
function assertArchiveLink(restored,receipt){assert.equal(restored.status,'ISOLATED_RESTORE_AND_ARCHIVE_DATA_VERIFIED','NEW_VERIFIED_RESTORE_REQUIRED');assert.equal(restored.archiveSha256,receipt.sha256,'RESTORED_ARCHIVE_MISMATCH');return true;}
const stageOf=error=>error instanceof b.BackupError&&/^[A-Z_]+$/.test(error.stage||'')?error.stage:/^[A-Z_]+$/.test(error.message||'')?error.message:'STORAGE_REFRESH_FAILED';
async function backup(){
 const receiptFile=path.join(root,'.e2e-local/institutional-backup/artifacts/20261117170358-refresh-be3f6c04/receipt.json'),restoreFile=path.join(root,'.e2e-local/backup-refresh-restores/20261117170919-0f55729e/result.json');
 const receipt=JSON.parse(fs.readFileSync(receiptFile)),restored=JSON.parse(fs.readFileSync(restoreFile));assertArchiveLink(restored,receipt);assert.equal(sha(fs.readFileSync(receipt.archive)),receipt.sha256,'DATABASE_ARCHIVE_HASH_CHANGED');assert.equal(receipt.recipientFingerprint,require('./backup-refresh.cjs').EXISTING_RECIPIENT);
 const cached=restore.captureCachedArchive(receipt);cached.bytes.fill(0);const identity={home:cached.home,fingerprint:receipt.recipientFingerprint};
 const stamp=new Date().toISOString().replace(/[-:T]/g,'').slice(0,14)+'-'+crypto.randomBytes(4).toString('hex'),folder=path.join(root,'.e2e-local/storage-refresh',stamp);fs.mkdirSync(folder,{recursive:true});
 const steps=[],resultFile=path.join(folder,'receipt.json');let serverKey=null,requestCount=0;
 let result={startedAt:new Date().toISOString(),status:'IN_PROGRESS',expectedObjects:null,completedObjects:0,downloadedBytes:0,sourceProject:project,sourceDatabaseArchiveSha256:receipt.sha256,sourceDatabaseRestoreResultSha256:sha(fs.readFileSync(restoreFile)),isolatedContainer:restored.container,recipientFingerprint:identity.fingerprint,newIdentityCreated:false,serverKeyRecorded:false,plaintextFilesOnHost:false,sourceObjectsChanged:false,sharedSnapshotAcrossDbAndFiles:false,isolatedSupabaseStorageApiRestored:false,managedSupabaseRecoveryVerified:false,objectNamesPublished:false,bucketNamesPublished:false};
 fs.writeFileSync(resultFile,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
 const encryptDiagnostic=(stage,bytes)=>{if(!bytes?.length)return;try{fs.writeFileSync(path.join(folder,stage+'.stderr.pgp'),storage.encryptBytes(bytes,identity),{flag:'wx'});}catch{}};
 const run=(stage,command,args,input)=>{
  const started=Date.now(),r=cp.spawnSync(command,args,{env:command==='docker'?safety.localDockerEnv(b.baseEnvironment()):b.baseEnvironment(),input,windowsHide:true,maxBuffer:70*1024*1024,timeout:60000});
  steps.push({stage,startedAt:new Date(started).toISOString(),durationMilliseconds:Date.now()-started,exitCode:r.status,stdoutBytes:r.stdout?.length||0,stderrBytes:r.stderr?.length||0,rawOutputPublished:false,inputRecorded:false});fs.writeFileSync(path.join(folder,'steps.json'),JSON.stringify(steps,null,2)+'\n');
  if(r.status!==0){encryptDiagnostic(stage,r.stderr);throw new b.BackupError(stage+'_FAILED',r.status??r.error?.code);}return r.stdout;
 };
 const docker=(stage,args,input)=>run(stage,'docker',safety.dockerArgs(args),input);
 const decryptFile=(stage,file)=>run(stage,b.tools().gpg,['--no-options','--homedir',b.gpgPath(identity.home),'--batch','--no-tty','--pinentry-mode','error','--decrypt',b.gpgPath(file)]);
 try{
  require('./restore-isolated.cjs').assertIsolated(JSON.parse(docker('TARGET_ISOLATION',['inspect',restored.container]))[0],restored.container);
  const snapshotSQL="BEGIN READ ONLY;SELECT json_build_object('buckets',(SELECT coalesce(json_agg(json_build_object('id',id,'public',public)),'[]'::json) FROM storage.buckets),'objects',(SELECT coalesce(json_agg(json_build_object('id',id,'bucket_id',bucket_id,'name',name,'metadata',metadata)),'[]'::json) FROM storage.objects));ROLLBACK;";
  const snapshot=JSON.parse(docker('RESTORED_STORAGE_SNAPSHOT',['exec','-i','--user','postgres',restored.container,'psql','-X','-q','-A','-t','-h','/tmp','-d','postgres','-v','ON_ERROR_STOP=1'],Buffer.from(snapshotSQL)).toString('utf8').trim());
  for(const object of snapshot.objects)storage.validateObject(object);result.expectedObjects=snapshot.objects.length;
  const cli=path.join(root,'.e2e-local/tools/node_modules/@supabase/cli-windows-x64/bin/supabase.exe');
  // Read existing service_role once using stored CLI authentication. Never log its response.
  const apiKeys=run('EXISTING_API_KEYS_READ',cli,['projects','api-keys','--project-ref',project,'--reveal','--output','json']);try{serverKey=selectExistingServerKey(apiKeys.toString('utf8'));}finally{apiKeys.fill(0);}
  const {createClient}=require('@supabase/supabase-js'),readonly=storage.readonlyFetch(async(input,init)=>{requestCount++;return fetch(input,init);}),client=createClient(origin,serverKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:readonly}});
  const buckets=await client.storage.listBuckets();if(buckets.error)throw new b.BackupError('STORAGE_READ_AUTH_FAILED',Number(buckets.error.status)||null);assert.deepEqual(buckets.data.map(bucket=>bucket.id).sort(),snapshot.buckets.map(bucket=>bucket.id).sort(),'STORAGE_BUCKETS_CHANGED');
  const target='/restore/storage-refresh-'+stamp;docker('OBJECT_TMPFS_DIRECTORY',['exec','--user','postgres',restored.container,'mkdir',target]);
  const objects=[];
  for(let index=0;index<snapshot.objects.length;index++){
   const object=snapshot.objects[index],tag=String(index+1).padStart(6,'0'),download=await client.storage.from(object.bucket_id).download(object.name);if(download.error)throw new b.BackupError('OBJECT_DOWNLOAD_FAILED',Number(download.error.status)||null);
   const bytes=Buffer.from(await download.data.arrayBuffer());assertObjectBytes(bytes,object.metadata);const plaintextSha256=sha(bytes),encrypted=storage.encryptBytes(bytes,identity),file=path.join(folder,tag+'.pgp');fs.writeFileSync(file,encrypted,{flag:'wx'});
   const recovered=decryptFile('OBJECT_'+tag+'_DECRYPT',file);assert.equal(sha(recovered),plaintextSha256,'OBJECT_RECOVERY_HASH_MISMATCH');assert.equal(recovered.length,bytes.length,'OBJECT_RECOVERY_SIZE_MISMATCH');
   const targetFile=target+'/'+tag;docker('OBJECT_'+tag+'_TMPFS',['exec','-i','--user','postgres',restored.container,'tee',targetFile],recovered);const targetHash=docker('OBJECT_'+tag+'_HASH',['exec','--user','postgres',restored.container,'sha256sum',targetFile]).toString('utf8').split(/\s/)[0];assert.equal(targetHash,plaintextSha256,'ISOLATED_OBJECT_HASH_MISMATCH');
   objects.push({id:object.id,bucket:object.bucket_id,name:object.name,metadata:object.metadata,file:tag+'.pgp',bytes:bytes.length,plaintextSha256,cipherSha256:sha(encrypted),sourceSizeMatches:true,sourceMd5EtagMatches:true,isolatedRecoverySha256Matches:true});result.completedObjects++;result.downloadedBytes+=bytes.length;bytes.fill(0);recovered.fill(0);fs.writeFileSync(resultFile,JSON.stringify(result,null,2)+'\n');
  }
  const manifest={createdAt:new Date().toISOString(),sourceProject:project,sourceDatabaseArchiveSha256:receipt.sha256,sourceDatabaseRestoreResultSha256:result.sourceDatabaseRestoreResultSha256,snapshotMetadataSource:'this isolated restore of the refreshed encrypted archive',buckets:snapshot.buckets,objects,sharedSnapshotAcrossDbAndFiles:false};
  const manifestBytes=Buffer.from(JSON.stringify(manifest)),encryptedManifest=storage.encryptBytes(manifestBytes,identity),manifestFile=path.join(folder,'manifest.pgp');fs.writeFileSync(manifestFile,encryptedManifest,{flag:'wx'});const manifestRecovered=decryptFile('MANIFEST_DECRYPT',manifestFile);assert.equal(sha(manifestRecovered),sha(manifestBytes),'MANIFEST_RECOVERY_HASH_MISMATCH');manifestBytes.fill(0);manifestRecovered.fill(0);
  result={...result,status:'ENCRYPTED_STORAGE_BACKUP_AND_ISOLATED_BYTES_VERIFIED',completedAt:new Date().toISOString(),manifestSha256:sha(encryptedManifest),allRecoveredObjectHashesMatch:true,allSourceSizesMatch:true,allSourceMd5EtagsMatch:true,encryptedManifestVerified:true,readonlyStorageRequests:requestCount,storageRequestMethods:['GET'],sourceServerKey:'existing service_role read via authenticated CLI; never persisted',isolatedObjectTarget:target,storageServiceApiRestorePending:true};
  console.log(JSON.stringify({status:result.status,receipt:resultFile,objects:result.completedObjects,bytes:result.downloadedBytes,readonlyStorageRequests:requestCount,allHashesMatch:true,managedStorageApiRestorePending:true,sharedGlobalSnapshot:false}));return result;
 }catch(error){result={...result,status:'FAILED_PARTIAL_ENCRYPTED_FILES_PRESERVED',completedAt:new Date().toISOString(),stage:stageOf(error),toolExitCode:error instanceof b.BackupError?error.exitCode??null:null,readonlyStorageRequests:requestCount};throw error;
 }finally{serverKey=null;fs.writeFileSync(resultFile,JSON.stringify(result,null,2)+'\n');}
}
if(require.main===module)backup().catch(error=>{console.error(JSON.stringify({status:'NOT_COMPLETED',stage:stageOf(error),toolExitCode:error instanceof b.BackupError?error.exitCode??null:null,rawDiagnosticsPublished:false}));process.exitCode=1;});
module.exports={selectExistingServerKey,assertObjectBytes,assertArchiveLink,backup};

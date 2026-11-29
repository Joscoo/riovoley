'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const restore=require('../../scripts/production/backup-refresh-restore.cjs');
test('accepts only safe SQL identifiers for isolated bootstrap',()=>{assert.equal(restore.quoteIdentifier('supabase_admin'),'"supabase_admin"');for(const name of ['bad;SQL','other.role','"bad"',''])assert.throws(()=>restore.quoteIdentifier(name));});
test('archive comparison retains row multiplicity and detects missing rows',()=>{assert.equal(restore.compareRows(['1','2'],['2','1']).matches,true);assert.equal(restore.compareRows(['1','1'],['1']).matches,false);});
test('fresh cache search rejects old homes and directories without secret keys',()=>{const start=Date.parse('2026-11-17T17:03:58Z');assert.equal(restore.eligibleHome(start+1,true,start),true);assert.equal(restore.eligibleHome(start-1,true,start),false);assert.equal(restore.eligibleHome(start+1,false,start),false);});
test('restore uses the local PostgreSQL socket without changing the Docker endpoint',()=>{const safety=require('../../scripts/e2e/local/safety.cjs'),args=restore.restoreArguments('riovoley-restore-refresh-synthetic');assert.doesNotThrow(()=>safety.dockerArgs(args));assert.ok(args.includes('/tmp'));assert.equal(args.includes('--host=/tmp'),false);});

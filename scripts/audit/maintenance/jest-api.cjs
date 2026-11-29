'use strict';
// Run the installed Jest with the unchanged CRA configuration, through an alternate audit API entry point.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
process.env.NODE_ENV='test';process.env.BABEL_ENV='test';process.env.CI='true';
require('../../production/cra-release-preload.cjs');require('./coverage-preload.cjs');
const h=require('../../e2e/local/harness.cjs'),args=process.argv.slice(2),label=args.find(a=>a.startsWith('--label='))?.slice(8);
const evidence=args.find(a=>a.startsWith('--evidence='))?.slice(11)||h.evidence;
assert.ok(path.resolve(evidence).startsWith(path.join(h.root,'docs/tesis/evidencias')+path.sep));
assert.match(label||'',/^[a-z0-9-]+$/);assert.ok(!fs.existsSync(path.join(evidence,'MANIFIESTO_SHA256.json')));
const config=require('react-scripts/scripts/utils/createJestConfig')(x=>require.resolve('react-scripts/'+x),h.root,false);
const files=args.filter(a=>!a.startsWith('--'));assert.ok(files.every(f=>/^src\/.+\.test\.js$/.test(f)));
const output=path.join(evidence,'unitarias',label+'.json');assert.ok(!fs.existsSync(output));
const start=new Date();
require('jest').runCLI({config:JSON.stringify(config),runInBand:true,watch:false,watchAll:false,watchman:false,cache:false,
 ...(files.length?{runTestsByPath:true,_:files}:{}),collectCoverage:files.length===0,coverageReporters:['json-summary'],coverageDirectory:path.join(evidence,'unitarias','cobertura-'+label)},[h.root]).then(({results})=>{
 fs.writeFileSync(output,JSON.stringify(require('@jest/test-result').formatTestResults(results),null,2)+'\n',{flag:'wx'});
 fs.writeFileSync(path.join(evidence,'unitarias',label+'-api.json'),JSON.stringify({at:new Date().toISOString(),startedAt:start.toISOString(),command:[process.execPath,__filename,...args],exitCode:results.success?0:1,durationSeconds:(Date.now()-start)/1000,configuration:'Installed react-scripts createJestConfig, unchanged; Jest runCLI API audit entry point',tests:results.numTotalTests,passed:results.numPassedTests,failed:results.numFailedTests,suites:results.numTotalTestSuites},null,2)+'\n',{flag:'wx'});
 process.exitCode=results.success?0:1;
}).catch(err=>{console.error(err.stack);process.exitCode=1;});

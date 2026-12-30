import { readFileSync,writeFileSync,mkdtempSync,rmSync,mkdirSync,createReadStream,statSync,realpathSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { resolve,join,relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { classify,hash } from './result.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const [engine,sourcePath,binaryPath,outDir]=process.argv.slice(2);
if(!engine||!sourcePath||!binaryPath||!outDir)throw Error('Usage: node runtime/run.mjs <engine> <pinned-source-checkout> <built-binary> <result-directory>');
const targets=JSON.parse(readFileSync(join(root,'runtime/targets.json'),'utf8'));
const target=targets.engines.find(e=>e.id===engine);
if(!target)throw Error('Unknown engine');
const manifest=JSON.parse(readFileSync(join(root,'runtime/corpus.json'),'utf8'));
const source=realpathSync(sourcePath), binary=realpathSync(binaryPath), out=resolve(outDir);
const sha=spawnSync('git',['-C',source,'rev-parse','HEAD'],{encoding:'utf8',timeout:5000,env:{PATH:process.env.PATH??'/usr/bin:/bin',HOME:process.env.HOME??tmpdir()}});
if(sha.status!==0||sha.stdout.trim()!==target.revision)throw Error('Pinned source HEAD mismatch');
const binaryHash=createHash('sha256');for await(const chunk of createReadStream(binary))binaryHash.update(chunk);
const binarySha256=binaryHash.digest('hex');
const rows=[];
mkdirSync(out,{recursive:true});
for(const c of manifest.cases){
  if(!/^[a-z0-9-]+$/.test(c.id))throw Error('invalid case id');
  const program=realpathSync(resolve(root,c.file));
  if(!relative(root,program).startsWith('runtime/programs/'))throw Error('program outside corpus');
  if(statSync(program).size>16384)throw Error('program exceeds size bound');
  const dir=mkdtempSync(join(tmpdir(),'rv-run-'));
  try{
    const args=target.args.map(x=>x.replaceAll('{program}',program).replaceAll('{data}',dir));
    const env={PATH:process.env.PATH??'/usr/bin:/bin',HOME:dir,TMPDIR:dir,LANG:'C',LC_ALL:'C',RUST_BACKTRACE:'0',VERITY_PROGRAM:program};
    const p=spawnSync(binary,args,{cwd:dir,env,encoding:'utf8',timeout:30000,maxBuffer:512*1024,killSignal:'SIGKILL'});
    const stdout=p.stdout??'',stderr=p.stderr??'';
    const result=classify({stdout,stderr,status:p.status,error:p.error?.code??null},c.expected.markers,target);
    // Exact output files are retained as artifacts; result stores content digests.
    writeFileSync(join(out,c.id+'.stdout.txt'),stdout);
    writeFileSync(join(out,c.id+'.stderr.txt'),stderr);
    const row={id:c.id,programSha256:hash(readFileSync(program)),expectedMarkers:c.expected.markers,
      processExit:p.status??null,processSignal:p.signal??null,processError:p.error?.code??null,
      stdoutSha256:hash(stdout),stderrSha256:hash(stderr),result};
    rows.push(row);
    console.log(JSON.stringify({engine,id:c.id,...result}));
  }finally{rmSync(dir,{recursive:true,force:true});}
}
const report={schema:'rho-verity/runtime-receipt/v1',engine,targetRepository:target.repository,sourceRevision:target.revision,
  binarySha256,sourceHeadVerified:true,scope:manifest.scope,corpusSha256:hash(readFileSync(join(root,'runtime/corpus.json'))),
  observationBoundary:'local stdout marker and process completion only; not state root, cost equivalence, or consensus',
  rows};
writeFileSync(join(out,'receipt.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({engine,counts:Object.fromEntries(['observed-pass','observed-negative','inconclusive'].map(k=>[k,rows.filter(r=>r.result.kind===k).length])),receipt:out+'/receipt.json'}));

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync,mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { RUNTIME_COMPARISON,RUNTIME_RUN } from '../src/runtime-evidence.mjs';
import { inspectRecord } from '../src/runtime-ui.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const dir=join(root,'evidence/runtime-baseline');
test('published runtime comparison replays from exact durable receipts and output bytes',()=>{
  const tmp=mkdtempSync(join(tmpdir(),'verity-compare-'));
  try{
    const out=join(tmp,'comparison.json');
    const child=spawnSync(process.execPath,[join(root,'runtime/compare.mjs'),join(dir,'rholo'),join(dir,'f1r3fly'),out],{cwd:root,encoding:'utf8'});
    assert.equal(child.status,0,child.stderr);
    const replay=JSON.parse(readFileSync(out,'utf8'));
    assert.deepEqual(replay,JSON.parse(readFileSync(join(dir,'comparison.json'),'utf8')));
    assert.deepEqual(replay,RUNTIME_COMPARISON);
    assert.deepEqual(RUNTIME_RUN,JSON.parse(readFileSync(join(dir,'run.json'),'utf8')));
    assert.equal(inspectRecord(replay,RUNTIME_RUN).state,'recorded');
    assert.equal(replay.rows.length,12);
  }finally{rmSync(tmp,{recursive:true,force:true});}
});

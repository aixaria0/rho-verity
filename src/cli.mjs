import { readFileSync,writeFileSync } from 'node:fs';
import { generateReceipt,verifyReceipt } from './ledger.mjs';
const [cmd,...args]=process.argv.slice(2);
try {
  if (cmd==='audit' && (args.length===0 || (args.length===2 && args[0]==='--out'))) {
    const receipt=generateReceipt();
    const json=JSON.stringify(receipt,null,2)+'\n';
    if(args.length) {writeFileSync(args[1],json);console.log(JSON.stringify({file:args[1],...receipt.summary,receiptSha256:receipt.receiptSha256},null,2));}
    else process.stdout.write(json);
    if(receipt.summary.referenceFailed) process.exitCode=1;
  } else if(cmd==='verify' && args.length===1) {
    const result=verifyReceipt(JSON.parse(readFileSync(args[0],'utf8')));
    console.log(JSON.stringify(result,null,2));
    if(!result.ok) process.exitCode=1;
  } else {
    console.error('Usage: node src/cli.mjs audit [--out path] | verify path');
    process.exitCode=2;
  }
} catch(e) {console.error(e.message??e);process.exitCode=1;}

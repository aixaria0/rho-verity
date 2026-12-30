import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
const allowed=new Map([
  ['/','index.html'],['/index.html','index.html'],
  ['/assets/verity.css','assets/verity.css'],['/assets/verity-mark.svg','assets/verity-mark.svg'],
  ['/src/ui.mjs','src/ui.mjs'],['/src/core.mjs','src/core.mjs'],['/src/cases.mjs','src/cases.mjs'],
  ['/src/runtime-ui.mjs','src/runtime-ui.mjs'],['/src/runtime-evidence.mjs','src/runtime-evidence.mjs']
]);
const mime={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml',mjs:'text/javascript; charset=utf-8'};
export function createPreviewServer() {
  return createServer((req,res)=>{
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
    if(req.method!=='GET' && req.method!=='HEAD') {res.writeHead(405,{'Allow':'GET, HEAD'}).end();return;}
    const file=allowed.get((req.url??'').split('?')[0]);
    if(!file){res.writeHead(404).end('Not found');return;}
    try {const bytes=readFileSync(resolve(root,file));res.writeHead(200,{'Content-Type':mime[file.split('.').at(-1)],'Content-Length':bytes.length});res.end(req.method==='HEAD'?undefined:bytes);}
    catch {res.writeHead(503).end('Preview not ready');}
  });
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const port=Number(process.env.PORT??8889);
  if(!Number.isInteger(port)||port<1||port>65535) throw Error('Invalid PORT');
  const server=createPreviewServer();
  server.listen(port,'127.0.0.1',()=>console.log('Rho Verity local preview: http://127.0.0.1:'+port+'/'));
}

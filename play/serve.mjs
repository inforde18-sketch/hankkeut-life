import {createServer} from 'node:http';
import {Readable} from 'node:stream';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {onRequest} from '../functions/_middleware.js';
import {previewDatabase} from './preview-d1.mjs';
const previewEnv={COMMENTS_DB:previewDatabase()}; // Disposable RAM only; never connects to production D1.
const dist=resolve('dist'),port=4188;
const types={'.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg'};
createServer(async(req,res)=>{
 try{const request=new Request('http://127.0.0.1:'+port+req.url,{method:req.method,headers:req.headers,...(!['GET','HEAD'].includes(req.method)?{body:Readable.toWeb(req),duplex:'half'}:{})});const response=await onRequest({request,env:previewEnv,next:async()=>{const path=resolve(dist,'.'+new URL(request.url).pathname);if(!path.startsWith(dist+sep))return new Response(null,{status:403});try{return new Response(await readFile(path),{headers:{'Content-Type':types[extname(path)]||'application/octet-stream'}});}catch{return new Response(null,{status:404});}}});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));}catch{res.writeHead(500);res.end('Preview failed');}
}).listen(port,'127.0.0.1',()=>console.log('Playground preview: http://127.0.0.1:'+port));

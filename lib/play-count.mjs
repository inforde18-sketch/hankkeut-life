import {games} from '../play/content.mjs';
const valid=new Set(games.filter(g=>g.kind!=='test').map(g=>g.id));
const origin='https://piconori.pages.dev';
const receipts=new WeakMap();
const schema=[
 'CREATE TABLE IF NOT EXISTS pico_start_receipt (nonce TEXT PRIMARY KEY, day TEXT NOT NULL) WITHOUT ROWID',
 'CREATE INDEX IF NOT EXISTS pico_receipt_day ON pico_start_receipt(day)',
 'CREATE TABLE IF NOT EXISTS pico_starts (day TEXT NOT NULL, game TEXT NOT NULL, source TEXT NOT NULL, starts INTEGER NOT NULL, PRIMARY KEY(day,game,source)) WITHOUT ROWID'
];
const response=status=>new Response(null,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
async function prepare(db){
  if(!receipts.has(db))receipts.set(db,db.batch(schema.map(q=>db.prepare(q))).catch(e=>{receipts.delete(db);throw e;}));
  await receipts.get(db);
}
export async function playStart({request,env},now=Date.now()){
 const url=new URL(request.url);
 if(url.origin!==origin||url.search)return response(404);
 // Test the production binding without counting a synthetic play or returning private stats.
 if(request.method==='HEAD'){
  const db=env?.COMMENTS_DB;
  if(!db)return response(503);
  try{
   await prepare(db);
   await db.prepare('SELECT day, game, source, starts FROM pico_starts LIMIT 0').all();
   return response(204);
  }catch{return response(503);}
 }
 if(request.method!=='POST')return response(405);
 if(request.headers.get('Origin')!==origin||!['same-origin',null].includes(request.headers.get('Sec-Fetch-Site')))return response(403);
 if(request.headers.get('Content-Type')!=='application/json'||!/^\d{1,3}$/.test(request.headers.get('Content-Length')||'')||Number(request.headers.get('Content-Length'))>160)return response(400);
 let data;
 try{data=await request.json();}catch{return response(400);}
 if(!data||Object.keys(data).length!==3||!valid.has(data.game)||!['ig','fb','sns','other'].includes(data.source)||typeof data.nonce!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(data.nonce))return response(400);
 const db=env?.COMMENTS_DB;
 if(!db)return response(503);
 const day=offset=>new Date(now+32400000-offset*86400000).toISOString().slice(0,10);
 try{
  await prepare(db);
  // D1 batch is atomic. Insert the count only while the nonce is absent.
  await db.batch([
   db.prepare('DELETE FROM pico_start_receipt WHERE day < ?').bind(day(1)),
   db.prepare('INSERT INTO pico_starts(day,game,source,starts) SELECT ?,?,?,1 WHERE NOT EXISTS(SELECT 1 FROM pico_start_receipt WHERE nonce=?) ON CONFLICT(day,game,source) DO UPDATE SET starts=starts+1').bind(day(0),data.game,data.source,data.nonce),
   db.prepare('INSERT OR IGNORE INTO pico_start_receipt(nonce,day) VALUES (?,?)').bind(data.nonce,day(0))
  ]);
  return response(204);
 }catch{return response(503);}
}

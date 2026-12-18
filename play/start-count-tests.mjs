import {strict as assert} from 'node:assert';
import {DatabaseSync} from 'node:sqlite';
import {games} from './content.mjs';
import {playStart} from '../lib/play-count.mjs';
import {channel,countRun,playingInput} from './play-count.mjs';
const store=new Map(), tab={setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)};
const origin='https://piconori.pages.dev', game=new URL('/games/tower-hanoi/',origin);
assert.equal(channel('https://l.instagram.com/',new URL('/sns/',origin),tab,0),'ig');
assert.equal(channel(origin+'/sns/',game,tab,1),'ig');
assert.equal(channel(origin+'/',game,tab,1850000),'other');
assert.equal(channel('https://m.facebook.com/',game,tab),'fb');
assert.equal(channel('https://notfacebook.com/',game,tab),'other');
assert.equal(channel(origin+'/sns/',game,tab),'sns');
let total=0;
const fake=textContent=>({isTrusted:true,type:'click',target:{closest:q=>q.startsWith('button,')?{textContent}:null}});
for(const label of ['새 판','난이도 바꾸기','한 칸 힌트','정답 보기','대결 중단','다시 시작','PNG 이미지 저장']){
 assert.equal(playingInput(fake(label)),false,label);
}
assert.equal(playingInput({...fake('게임'),isTrusted:false}),false);
for(let j=0;j<2;j++){
 const begin=countRun('tower-hanoi',()=>total++);
 for(const label of ['길 힌트 보기','1','2','3'])if(playingInput(fake(label)))begin();
 assert.equal(total,j+1);
}
const db=new DatabaseSync(':memory:');
const env={COMMENTS_DB:{prepare(q){return {q,async all(){return db.prepare(q).all()},bind(...args){return {q,args}}}},async batch(stmts){return stmts.map(({q,args=[]})=>db.prepare(q).run(...args))}}};
const t=Date.parse('2026-12-18T14:59:59Z');
const data={game:'tower-hanoi',nonce:crypto.randomUUID(),source:'sns'};
async function test(payload=data,now=t,from=origin){
 const body=JSON.stringify(payload);
 const request=new Request(origin+'/api/play-start',{method:'POST',headers:{Origin:from,'Content-Type':'application/json','Content-Length':String(body.length)},body});
 return (await playStart({request,env},now)).status;
}
const probe=new Request(origin+'/api/play-start',{method:'HEAD'});
assert.equal((await playStart({request:probe,env:{}})).status,503);
assert.equal((await playStart({request:probe,env})).status,204);
assert.equal(db.prepare('SELECT COUNT(*) n FROM pico_starts').get().n,0);
assert.equal(await test(data,t,'https://not.example'),403);
assert.equal(await test({...data,name:'test'}),400);
assert.equal(await test({...data,source:'instagram.com'}),400);
for(const g of games){
 const p={...data,game:g.id,nonce:crypto.randomUUID()};
 assert.equal(await test(p),g.kind==='test'?400:204,g.id);
 await test(p);
}
const sum=()=>db.prepare('SELECT SUM(starts) AS n FROM pico_starts').get().n;
assert.equal(sum(),48);
await test();await test(data,t+2000);
assert.equal(sum(),49);
await test({...data,nonce:crypto.randomUUID()},t+2000);
assert.equal(db.prepare("SELECT SUM(starts) AS n FROM pico_starts WHERE day='2026-12-19'").get().n,1);
await test({...data,nonce:crypto.randomUUID()},t+86402000);
assert.equal(db.prepare('SELECT COUNT(*) AS n FROM pico_start_receipt').get().n,2);
assert.equal(sum(),51);
db.close();
console.log('Start checks passed: 48 game IDs, 20 tests excluded, replay, duplicate requests, KST rollover, receipt cleanup and referrer groups.');

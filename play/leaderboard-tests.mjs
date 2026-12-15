import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {handleLeaderboard,cleanNickname,verifyProof,periodStart} from '../lib/leaderboard.mjs';
import {colorRound,memoryRound} from './core.mjs';
const sql=new DatabaseSync(':memory:');
const db={prepare(query){let args=[];return{bind(...v){args=v;return this;},async run(){const r=sql.prepare(query).run(...args);return{meta:{changes:Number(r.changes)}};},async all(){return{results:sql.prepare(query).all(...args)};},async first(){return sql.prepare(query).get(...args)||null;}};},async batch(stmts){sql.exec('BEGIN');try{const out=[];for(const s of stmts)out.push(await s.run());sql.exec('COMMIT');return out;}catch(e){sql.exec('ROLLBACK');throw e;}}};
const base='https://play.example',startTime=Date.parse('2026-12-13T03:00:00Z');let cookie='';
async function call(path='',data=null,now=startTime,options={}){const headers={'CF-Connecting-IP':options.ip||'203.0.113.8',...(data?{'Content-Type':'application/json',Origin:options.origin||base}:{}),...(cookie?{Cookie:cookie}:{})};const r=await handleLeaderboard({request:new Request(base+'/api/leaderboard'+path,{method:data?'POST':'GET',headers,body:data?JSON.stringify(data):undefined}),env:{COMMENTS_DB:db}},{now});const value=await r.json();return{r,value};}
assert.equal(periodStart('day',Date.parse('2026-12-13T03:00Z')),Date.parse('2026-12-12T15:00Z'));
assert.equal(periodStart('week',Date.parse('2026-12-13T03:00Z')),Date.parse('2026-12-06T15:00Z'));
assert.equal(periodStart('month',Date.parse('2026-12-13T03:00Z')),Date.parse('2026-11-30T15:00Z'));
for(const name of ['피코노리공식','piconori_admin','관리자','놀다감공식','씨_발','ㅅㅂ','a@b.com','01012345678','좋은\u200b이름','<img>','a','abcdefghijklmnop'])assert.equal(cleanNickname(name),null,name);
assert.equal(cleanNickname('  달빛_산책  '),'달빛_산책');assert.equal(cleanNickname('Alice 7'),'Alice 7');
let a=await call('?game=color-spot&period=day');assert.equal(a.r.status,200);assert.deepEqual(a.value.entries,[]);assert(!a.r.headers.has('set-cookie'));
assert.equal((await call('?game=unknown')).r.status,400);assert.equal((await call('?game=constructor')).r.status,400);assert.equal((await call('/start',{game:'__proto__',consent:true})).r.status,400);assert.equal((await call('?period=garbage')).r.status,400);
assert.equal((await call('/start',{game:'color-spot',consent:true},startTime,{origin:'https://evil.example'})).r.status,403);
assert.equal((await call('/start',{game:'color-spot',consent:false})).r.status,400);
a=await call('/start',{game:'color-spot',consent:true});assert.equal(a.r.status,201);assert(a.r.headers.get('set-cookie').includes('HttpOnly'));assert(a.r.headers.get('set-cookie').includes('Secure'));cookie=a.r.headers.get('set-cookie').split(';')[0];const run=a.value;
let proof={guesses:Array.from({length:5},(_,i)=>colorRound(run.seed,i).target)};
a=await call('/start',{game:'color-spot',consent:true},startTime+1000);const second=a.value;assert.equal(a.r.status,201);
assert.equal((await call('/finish',{runId:run.runId,proof},startTime+100)).r.status,400);
assert.equal((await call('/finish',{runId:run.runId,proof:{guesses:[99,0,0,0,0]}},startTime+1000)).r.status,400);
a=await call('/finish',{runId:run.runId,proof,score:999999},startTime+60050);assert.equal(a.r.status,200);assert.equal(a.value.score,5);assert.equal(a.value.elapsed,60050);
assert.equal((await call('/publish',{runId:run.runId,nickname:'관리자',consent:true},startTime+60100)).r.status,400);
a=await call('/publish',{runId:run.runId,nickname:'달빛산책',consent:true},startTime+60200);assert.equal(a.r.status,201);assert.equal(a.value.entry.score,5);const entry=a.value.entry;
a=await call('/publish',{runId:run.runId,nickname:'달빛산책',consent:true},startTime+60300);assert.equal(a.r.status,200);assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM play_rank_entries').get().n,1);
a=await call('/finish',{runId:run.runId,proof:{guesses:[0,0,0,0,0]}},startTime+60400);assert.equal(a.value.score,5);assert.equal(a.value.elapsed,60050);
await call('/finish',{runId:second.runId,proof:{guesses:Array(5).fill(0)}},startTime+61050);assert.equal((await call('/publish',{runId:second.runId,nickname:'달빛산책',consent:true},startTime+61200)).r.status,429);
assert.equal((await call('/publish',{runId:second.runId,nickname:'달빛산책',consent:true},startTime+123000)).r.status,201);
a=await call('?game=color-spot&period=day',null,startTime+130000);assert.equal(a.value.entries.length,1);assert.equal(a.value.entries[0].score,5);assert.equal(a.value.entries[0].isMine,true);assert(!JSON.stringify(a.value).includes('ip_key'));assert(!JSON.stringify(a.value).includes('"player"'));
a=await call('?game=color-spot&period=live',null,startTime+130000);assert.equal(a.value.entries.length,2);assert(a.value.entries[0].createdAt>a.value.entries[1].createdAt);
const ownCookie=cookie;cookie='noldagam_player='+crypto.randomUUID();assert.equal((await call('/remove',{entryId:entry.id},startTime+140000)).r.status,404);assert.equal((await call('/finish',{runId:run.runId,proof},startTime+150000)).r.status,410);cookie=ownCookie;
assert.equal((await call('/remove',{entryId:entry.id},startTime+140000)).r.status,200);a=await call('?game=color-spot&period=day',null,startTime+150000);assert.equal(a.value.entries.length,1);assert.notEqual(a.value.entries[0].id,entry.id);
const memorySeed='server-memory';const memoryProof={selections:Array.from({length:3},(_,i)=>memoryRound(memorySeed,i).targets)};assert.equal(verifyProof({game:'memory-grid',seed:memorySeed,started:startTime},memoryProof,startTime+6000),null);assert.equal(verifyProof({game:'memory-grid',seed:memorySeed,started:startTime},memoryProof,startTime+7000).score,12);assert.equal(verifyProof({game:'memory-grid',seed:memorySeed,started:startTime},{selections:[[1,1,1],[0,1,2,3],[0,1,2,3,4]]},startTime+8000),null);
assert.equal(verifyProof({game:'number-rush',started:startTime},{clicks:[1,2,3,4,5,6,7,8]},startTime+900),null);assert.equal(verifyProof({game:'number-rush',started:startTime},{clicks:[2,1,2,3,4,5,6,7,8,9]},startTime+1900).errors,1);
const fixedPlayer=crypto.randomUUID();const insert=sql.prepare('INSERT INTO play_rank_entries(id,player,game,nickname,score,elapsed,errors,created) VALUES(?,?,?,?,?,?,?,?)');insert.run(crypto.randomUUID(),fixedPlayer,'number-rush','오늘기록',1000,1000,0,startTime);insert.run(crypto.randomUUID(),crypto.randomUUID(),'number-rush','어제기록',900,900,0,periodStart('day',startTime)-1);a=await call('?game=number-rush&period=day',null,startTime+1000);assert.equal(a.value.entries.length,1);a=await call('?game=number-rush&period=all',null,startTime+1000);assert.equal(a.value.entries[0].nickname,'어제기록');assert.equal(a.value.entries[0].rank,1);
cookie='';for(let i=0;i<13;i++){const r=await call('/start',{game:'number-rush',consent:true},startTime+200000,{ip:'198.51.100.22'});assert.equal(r.r.status,i<12?201:429);}
cookie=ownCookie;assert.equal((await call('/finish',{runId:run.runId,proof},startTime+31*60000)).r.status,410);
const longGuesses=[];for(let i=0;i<20;i++){const p=colorRound('continuous-test',i);if(i===0)longGuesses.push((p.target+1)%(p.size*p.size));longGuesses.push(p.target);}assert.deepEqual(verifyProof({game:'color-spot',seed:'continuous-test',started:startTime},{guesses:longGuesses},startTime+60000),{score:20,elapsed:60000,errors:1});assert.equal(verifyProof({game:'color-spot',seed:'continuous-test',started:startTime},{guesses:longGuesses},startTime+59000),null);assert.equal(verifyProof({game:'color-spot',seed:'continuous-test',started:startTime},{guesses:longGuesses},startTime+90001),null);
const unavailable=await handleLeaderboard({request:new Request(base+'/api/leaderboard'),env:{}},{now:startTime});assert.equal(unavailable.status,503);assert.equal((await unavailable.json()).code,'storage_unavailable');
// New automatic ranks admit consecutive completed runs without the old manual-publish minute delay.
cookie='';a=await call('/start',{game:'color-spot-level',nickname:'관리자',consent:true},startTime+400000);assert.equal(a.r.status,400);
a=await call('/start',{game:'color-spot-level',nickname:'레벨참가자',consent:true},startTime+400000);assert.equal(a.r.status,201);cookie=a.r.headers.get('set-cookie').split(';')[0];const levelRun=a.value;
const {colorLevel}=await import('./level-rules.mjs');const levelProof={version:1,steps:[{value:colorLevel(levelRun.seed,1).target,at:3000}]};
a=await call('/finish',{runId:levelRun.runId,proof:levelProof,score:99999},startTime+460050);assert.equal(a.value.score,1);
a=await call('/publish',{runId:levelRun.runId,nickname:'레벨참가자',consent:true},startTime+460060);assert.equal(a.r.status,201);
assert.equal((await call('/publish',{runId:levelRun.runId,nickname:'레벨참가자',consent:true},startTime+460070)).r.status,200);
a=await call('?game=color-spot-level&period=day',null,startTime+460080);assert.equal(a.value.entries.length,1);assert.equal(a.value.entries[0].score,1);assert.equal(a.value.entries[0].elapsed,60000);
a=await call('/start',{game:'number-rush',nickname:'빠른다음판',consent:true},startTime+461000);assert.equal(a.r.status,201);const shortRun=a.value;
await call('/finish',{runId:shortRun.runId,proof:{clicks:[1,2,3,4,5,6,7,8,9]}},startTime+463000);
assert.equal((await call('/publish',{runId:shortRun.runId,nickname:'빠른다음판',consent:true},startTime+463010)).r.status,201);
const {rankKeyFor}=await import('./level-rules.mjs');
for(const [index,difficulty]of ['easy','normal','hard'].entries()){
 const time=startTime+600000+index*62000,key=rankKeyFor('color-spot',difficulty);
 a=await call('/start',{game:key,nickname:'난이도검사',consent:true},time);assert.equal(a.r.status,201);const session=a.value;
 const steps=Array.from({length:index+1},(_,i)=>({value:colorLevel(session.seed,i+1,difficulty).target,at:(i+1)*1000}));
 a=await call('/finish',{runId:session.runId,proof:{version:1,steps,difficulty:'forged',score:9999}},time+60050);assert.equal(a.r.status,200);assert.equal(a.value.score,index+1);
 assert.equal((await call('/publish',{runId:session.runId,nickname:'난이도검사',consent:true},time+60060)).r.status,201);
 a=await call('?game='+key+'&period=day',null,time+60070);assert.equal(a.value.game,key);assert(a.value.entries.some(e=>e.nickname==='난이도검사'&&e.score===index+1));
}
assert.equal((await call('/start',{game:'color-spot-level-impossible',consent:true},startTime+900000)).r.status,400);

// Real HTTP handler + disposable SQLite: variants must never share rows or proof lengths.
for(const [index,difficulty]of ['easy','normal','hard'].entries()){
 const time=startTime+1000000+index*5000,key='number-rush'+(difficulty==='normal'?'':'-'+difficulty),count=[6,9,16][index];
 cookie='';a=await call('/start',{game:key,nickname:'숫자난이도'+index,consent:true},time);assert.equal(a.r.status,201);cookie=a.r.headers.get('set-cookie').split(';')[0];const session=a.value;
 assert.equal((await call('/finish',{runId:session.runId,proof:{clicks:Array.from({length:count-1},(_,i)=>i+1)}},time+1000)).r.status,400);
 a=await call('/finish',{runId:session.runId,proof:{clicks:Array.from({length:count},(_,i)=>i+1)}},time+2000);assert.equal(a.r.status,200);
 assert.equal((await call('/publish',{runId:session.runId,nickname:'숫자난이도'+index,consent:true},time+2010)).r.status,201);
 const list=await call('?game='+key+'&period=day',null,time+2020);assert.equal(list.value.game,key);assert(list.value.entries.some(e=>e.nickname==='숫자난이도'+index));assert(!list.value.entries.some(e=>/숫자난이도/.test(e.nickname)&&e.nickname!=='숫자난이도'+index));
}
// The management view is scoped to the original browser, even outside the public top 50.
const beforeOwner=cookie,owner=crypto.randomUUID(),other=crypto.randomUUID(),stamp=startTime+888000;
const ids=Array.from({length:55},()=>crypto.randomUUID()).sort().reverse();
for(const [i,id] of ids.entries())sql.prepare('INSERT INTO play_rank_entries(id,player,game,nickname,score,elapsed,errors,created) VALUES(?,?,?,?,?,?,?,?)').run(id,i===0?other:owner,i%2?'memory-grid':'number-rush','같은별명',6,1000,0,stamp);
cookie='';
assert.deepEqual((await call('/mine',null,stamp)).value,{recognized:false,entries:[],next:null});
cookie='noldagam_player='+owner;
assert.equal((await call('/mine?after=bad',null,stamp)).r.status,400);
assert.equal((await call('/mine',{},stamp)).r.status,405);
assert.equal((await call('/remove',{entryId:ids[0]},stamp)).r.status,404);
assert.equal((await call('/remove',{entryId:ids[1]},stamp,{origin:'https://piconori.pages.dev'})).r.status,403);
assert.equal((await call('/remove',{entryId:ids[1]},stamp)).r.status,200);
let after=null;const got=[];
do{
 const page=await call('/mine'+(after?'?after='+after:''),null,stamp);
 assert.equal(page.r.status,200);assert.equal(page.r.headers.get('cache-control'),'no-store');
 assert.equal(page.value.recognized,true);assert(page.value.entries.length<=20);
 for(const e of page.value.entries){assert(!('player' in e));got.push(e.id)}
 after=page.value.next;
 if(after)assert.equal((await call('/remove',{entryId:after},stamp)).r.status,200);
}while(after);
assert.deepEqual(got,ids.slice(2));
assert.deepEqual((await call('/mine?after='+ids[0],null,stamp)).value.entries,[]);
cookie='noldagam_player='+other;assert.deepEqual((await call('/mine',null,stamp)).value.entries.map(x=>x.id),[ids[0]]);
cookie=beforeOwner;
// A clock waits for the first board action, even after the old 90 second validity window.
const prepTime=stamp+3600000;
cookie='';
const readyRound=await call('/start',{game:'color-spot-level',waitForInput:true,consent:true},prepTime);
assert.equal(readyRound.r.status,201);
cookie=readyRound.r.headers.get('set-cookie').split(';')[0];
const waitId=readyRound.value.runId,activated=prepTime+150000;
const waitProof={runId:waitId,proof:{version:1,steps:[{at:0,value:0}]}};
assert.equal((await call('/finish',waitProof,activated-1)).r.status,409);
assert.equal((await call('/activate',{runId:waitId},activated)).r.status,200);
assert.equal((await call('/activate',{runId:waitId},activated+5000)).r.status,409);
assert.equal((await call('/finish',waitProof,activated+59999)).r.status,400);
assert.equal((await call('/finish',waitProof,activated+60000)).r.status,200);
assert.equal((await call('/publish',{runId:waitId,nickname:'첫입력',consent:true},activated+60001)).r.status,201);
sql.close();console.log('Leaderboard checks passed: SQLite persistence, empty lists, proof replay, ownership, difficulty-separated automatic ranks, KST periods, per-player best, idempotence, invalid nicknames, limits, removal, safe failure. Fixtures are local only.');

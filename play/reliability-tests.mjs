import assert from 'node:assert/strict';
import {gameSession,difficultyFromSearch} from './game-session.mjs';
import {createRankTransport} from './rank-transport.mjs';
import {mergeMove,mergeDirection} from './more-core.mjs';
// Direction labels are up/right/down/left; the merge engine uses left/up/right/down.
const board=[0,0,0,0,2,0,0,0,2,0,0,0,0,0,0,0];
for(const [key,index]of [[0,0],[1,7],[2,12],[3,4]]){const changed=mergeMove(board,mergeDirection(key)).board;if(key===0||key===2)assert.equal(changed[index],4);else assert.equal(changed[index],2);}
let now=1000;const session=gameSession(3,()=>now);assert(!session.expired);session.start();now=3999;assert(!session.expired);assert.equal(session.remaining,1);now=4000;assert(session.expired);assert.equal(session.remaining,0);session.start();session.complete();now=8000;assert(!session.running&&!session.expired);session.complete(false);assert(session.expired,'Undo cannot reset the original deadline');session.start();assert.equal(session.remaining,3);session.stop();assert(!session.running&&!session.expired);
const untimed=gameSession(0,()=>now);untimed.start();now+=1000000;assert(!untimed.expired);
assert.equal(difficultyFromSearch('?difficulty=hard'),'hard');assert.equal(difficultyFromSearch('?difficulty=easy'),'easy');for(const value of ['','?difficulty=__proto__','?difficulty=HARD'])assert.equal(difficultyFromSearch(value),'normal');
let options;const api=createRankTransport({fetcher:async(_,o)=>{options=o;return{ok:true,json:async()=>({verified:true})};}});assert.deepEqual(await api('/finish',{runId:'same-id'}),{verified:true});assert.equal(options.credentials,'same-origin');assert.equal(JSON.parse(options.body).runId,'same-id');
const malformed=createRankTransport({fetcher:async()=>({ok:true,json:async()=>null})});await assert.rejects(malformed(''),/형식/);
const invalid=createRankTransport({fetcher:async()=>({ok:false,status:400,json:async()=>({message:'닉네임 확인'})})});await assert.rejects(invalid('/start',{}),e=>e.status===400&&e.message==='닉네임 확인');
let aborted=false;const hanging=createRankTransport({timeoutMs:20,fetcher:async(_,o)=>{o.signal.addEventListener('abort',()=>aborted=true);return new Promise(()=>{});}});await assert.rejects(hanging('/finish',{}),e=>e.name==='TimeoutError');assert(aborted,'Timeout must cancel the underlying request');
const hangingBody=createRankTransport({timeoutMs:20,fetcher:async()=>({ok:true,json:()=>new Promise(()=>{})})});await assert.rejects(hangingBody(''),e=>e.name==='TimeoutError');
const cancelling=createRankTransport({fetcher:async(_,o)=>new Promise((_,reject)=>o.signal.addEventListener('abort',()=>reject(new DOMException('cancel','AbortError'))))});const cancelled=cancelling('/start',{});cancelling.cancelWrites();await assert.rejects(cancelled,e=>e.name==='AbortError');
console.log('Reliability checks passed: correct merge directions, exact deadline, completion/undo/reset lifecycle, valid difficulty deep links, bounded network/body wait, cancellation and structured API errors.');

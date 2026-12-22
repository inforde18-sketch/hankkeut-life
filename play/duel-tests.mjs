import assert from 'node:assert/strict';
import {games,stories} from './content.mjs';
import {card,plan,route,isMission} from './missions.mjs';
import {snakeMs} from './duel.mjs';
import {duelIds,resetStream,duelColor,duelMemory,duelNumbers,encode,decode,compare,formatRun} from './duel.mjs';
import {newPuzzle} from './rounds.mjs';
import {fresh,quizBank} from './replay.mjs';
import * as D from './difficulty-generators.mjs';
const ids=games.filter(g=>g.kind!=='test').map(g=>g.id);
assert.equal(ids.length,52);assert.deepEqual(ids.sort(),[...duelIds].sort());
const seed='00123456abcdefff';
const samples=d=>{
 resetStream(seed+d);
 const quiz=quizBank('test',['aa','bb','cc','dd']);
 return [fresh('test',s=>D.slide(s,d)),quiz(0),quiz(1),quiz(2),D.ticMove(Array(9).fill(0),d),
 ...['peg-jump','pour-colors','pipe-route','word-search','picture-logic','binary-balance','color-code','word-ladder','make-twentyfour','tower-hanoi','river-cargo','water-jugs','river-team','last-stone','knight-path'].map(id=>newPuzzle(id,d))];
};
const dist=new Map([['123456780',0]]),queue=[...dist.keys()];
for(let i=0;i<queue.length;i++){
 const b=queue[i],at=b.indexOf('0');
 for(const to of [at-3,at+3,at-1,at+1]){
  if(to<0||to>8||Math.abs(to-at)===1&&Math.floor(at/3)!==Math.floor(to/3))continue;
  const a=b.split('');[a[to],a[at]]=[a[at],a[to]];
  const s=a.join('');if(!dist.has(s)){queue.push(s);dist.set(s,dist.get(b)+1);}
 }
}
assert.equal(dist.size,181440);
for(const [key,d] of ['easy','normal','hard'].entries()){
 const list=samples(d);resetStream(null);D.ticMove(Array(9).fill(0),d);assert.deepEqual(samples(d),list);
 for(const id of ids){
  const hash=encode(id,d,seed,[2,0],[1,0]);
  assert.deepEqual(decode(id,hash),{seed,d,run:[2,0],prior:[1,0]});
  assert.deepEqual(decode(id,encode(id,d,seed,[2,0])),{seed,d,run:[2,0],prior:null});
  assert.equal(decode(id,hash+'0'),null);assert.equal(decode(id+'!',hash),null);
  assert.equal(compare(id,[1,0],[1,0]),'무승부');assert.ok(formatRun(id,[2,0]));
 }
 const total=[9,16,25][key],board=duelNumbers(seed,d);
 assert.equal(new Set(board.board).size,total);assert.deepEqual(duelNumbers(seed,d),board);
 for(let level=1;level<=80;level++){
  const m=duelMemory(seed,level,0,d),c=duelColor(seed,level,d);
  assert(m.targets.length<=m.size*m.size/2);assert(c.target>=0&&c.target<c.size*c.size);
  assert.deepEqual(duelMemory(seed,level,0,d),m);
 }
 const distances=Array.from({length:1500},(_,i)=>dist.get(D.slide('qa'+i,d).join('')));
 const [min,max]=[[4,6],[10,14],[18,26]][key];assert(distances.every(n=>n>=min&&n<=max));
 console.log(d,'slide min/max',Math.min(...distances),Math.max(...distances));
}
assert.match(compare('number-rush',[280,1],[325,0]),/내 승리 · 0.45초/);
assert.match(compare('color-spot',[4,2],[4,0]),/친구 승리/);
assert.equal(compare('color-code',[0,0],[0,0]),'둘 다 미해결');
assert.equal(decode('number-rush','#duel=1.bad'),null);
resetStream(null);
for(const [i,d] of ['easy','normal','hard'].entries()){
 const old=encode('snake-trail',d,seed,[7,0]),current=encode('snake-trail',d,seed,[9,0],[7,0],2);
 assert.equal(snakeMs(d,100,decode('snake-trail',old).version||1),[320,220,140][i]);
 assert.equal(decode('snake-trail',current).version,2);
 assert.equal(snakeMs(d,0),[350,230,155][i]);
 assert.equal(snakeMs(d,100),[350,170,105][i]);
 for(const id of ids.filter(isMission)){
  for(let n=0;n<100;n++){
   const rounds=plan(id,seed+n,i);
   assert.deepEqual(rounds,plan(id,seed+n,i));
   assert.equal(rounds.length,i+1);
   assert.equal(new Set(rounds.map(r=>r.target??r)).size,rounds.length);
   for(const r of rounds){
    if(stories[id])assert(Number.isFinite(route(stories[id],stories[id].start,r)));
    else{
     assert(r.options.includes(r.target));
     assert.equal(new Set(r.options.map(v=>card(id,v).svg)).size,2*i+2);
     assert.equal(new Set(r.options.map(v=>card(id,v).name)).size,2*i+2);
    }
   }
  }
 }
}
assert.equal(snakeMs('normal',4),230);assert.equal(snakeMs('normal',5),220);
assert.equal(snakeMs('hard',2),155);assert.equal(snakeMs('hard',3),145);
console.log('PASS 52 games × 3 difficulty levels, replay, comparison, 4500 shortest paths');

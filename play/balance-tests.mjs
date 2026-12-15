import assert from 'node:assert/strict';
import {pressure,resolveDraw,gradedMaze} from './balance.mjs';
import {resetStream,duelIds,compare,encode,decode,record,formatRun} from './duel.mjs';
import {newPuzzle} from './rounds.mjs';
import * as D from './difficulty-generators.mjs';
import * as E from './extra-core.mjs';
import * as C from './more-core.mjs';
import {gameSettings} from './difficulty-catalog.mjs';
import {random24Bank} from './random-24-bank.mjs';
const seed='abcd0123456789ef';
for(const d of ['easy','normal','hard'])for(const id of duelIds){
 const a=record(id,2,1,245,220,3),b=record(id,2,1,395,350,3);
 assert.deepEqual(decode(id,encode(id,d,seed,b,a,4)),{version:4,d,seed,run:b,prior:a});
 const fresh=encode(id,d,seed,b,a,3);
 assert.deepEqual(decode(id,fresh),{version:3,d,seed,run:b,prior:a});
 assert.deepEqual(decode(id,encode(id,d,seed,a,null,3)).run,a);
 assert.equal(compare(id,a,a),'무승부');
 assert.equal(decode(id,fresh+'0'),null);
 assert(!formatRun(id,a).includes('undefined'));
}
assert.equal(compare('maze-path',[8,0,831],[8,0,925]),'내 승리 · 완료 시간 0.94초 차이');
assert.match(compare('maze-path',[7,0,988],[8,0,675]),/내 승리/);
assert.match(compare('memory-grid',[8,1,4500],[8,0,5000]),/친구 승리/);
assert.match(compare('memory-grid',[8,0,4500],[8,0,5000]),/내 승리/);
assert.match(compare('dots-boxes',[2,6,850],[2,5,750]),/내 승리/);
assert.equal(compare('maze-path',[8,0],[8,0]),'무승부');
assert.equal(compare('last-stone',record('last-stone',0,0,110,0,3),record('last-stone',0,0,230,0,3)),'무승부');
assert.equal(gameSettings('double-tiles','hard').seconds,0);
assert.equal(random24Bank.hard.length,90);
assert.equal(new Set(random24Bank.hard.map(p=>p.nums.join())).size,90);
const seen=new Set(),lengths=new Set();
for(const [index,d]of ['easy','normal','hard'].entries()){
 const [lo,hi]=[[3,4],[5,7],[8,14]][index], [loM,hiM]=[[6,10],[12,18],[20,42]][index];
 for(let i=0;i<40;i++){
  const s='balance'+i;
  resetStream(s);
  const p=newPuzzle('pour-colors',d);
  const moves=D.shortest(p.board,C.pourSolved,b=>b.flatMap((_,x)=>b.map((_,y)=>[[x,y],C.pourMove(b,x,y)])),b=>b.map(a=>a.join('')).sort().join('|'));
  assert.equal(moves.length,p.solution.length);assert(moves.length>=lo&&moves.length<=hi);
  const size=[4,5,7][index],maze=gradedMaze(s,size),n=E.mazeRoute(maze).length-1;
  assert(n>=loM&&n<=hiM);
  if(d==='hard'){
   const peg=D.pegPuzzle(s,d);seen.add(peg.board.filter(x=>x===1).length);
   assert.equal(peg.solution.reduce((b,m)=>C.pegMove(b,...m),peg.board).filter(x=>x===1).length,1);
   for(const q of D.sequences(s,d))assert(new Set(q.values.slice(1).map((x,k)=>x-q.values[k])).size>1);
  }
  if(d==='normal'){
   lengths.add(newPuzzle('word-ladder',d).distance);
   const div=D.math(s,d).filter(q=>q.prompt.includes('÷'));assert.equal(div.length,2);
   for(const q of div){const [a,b]=q.prompt.split(' ÷ ').map(Number);assert.equal(q.answer*b,a)}
  }
 }
}
assert.deepEqual([...seen].sort(),[13,14,15]);assert.deepEqual([...lengths].sort(),[4,5]);
resetStream(seed,1);
assert.equal(D.pegPuzzle('old','hard').solution.length,12);
assert(!D.math('old','normal').some(q=>q.prompt.includes('÷')));
for(let i=0;i<20;i++){const answer=newPuzzleLegacy(i);assert(random24Bank.hard.slice(0,15).some(q=>q.answer===answer));}
function newPuzzleLegacy(i){resetStream('old'+i,1);return newPuzzle('make-twentyfour','hard').answer}
resetStream(null);
const b=[1,0,0,0,2,0,0,0,0],a=[1,1,0,0,2,0,0,0,0];
assert.equal(pressure(b,a,1),1);assert.equal(pressure(a,[1,1,0,0,2,0,0,0,1],1),0);
assert.equal(pressure([2,2,0,0,0,1,0,0,0],[2,2,1,0,0,1,0,0,0],1),3);
assert.equal(resolveDraw([2,1]),1);assert.equal(resolveDraw([1,1]),0);
console.log('Balance checks passed: 144 versioned links and replies, 120 shortest pours, 120 mazes, legacy seeds and tiebreaks.');

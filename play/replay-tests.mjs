import assert from 'node:assert/strict';
import {fresh,drawOne,quizBank,quizRound} from './replay.mjs';
import {newPuzzle,jugs,teams,knightStarts} from './rounds.mjs';
import {openingId,chooseSeed} from './rank-opening.mjs';
import {rankKeyFor,levelGames} from './level-rules.mjs';
import {numberRankKey} from './number-difficulty.mjs';
import {random24Bank} from './random-24-bank.mjs';
import * as D from './difficulty-generators.mjs';
import * as C from './more-core.mjs';

// Force the same first candidate, including after recreating the module.
const storage=new Map();
Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
 getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)
}});
try{
 const fromSeed=s=>s==='same'?'A':'B';
 assert.equal(fresh('forced',fromSeed,undefined,'same'),'A');
 const again=await import('./replay.mjs?reload');
 assert.equal(again.fresh('forced',fromSeed,undefined,'same'),'B');
 const draws=Array.from({length:12},(_,i)=>(i%2?again.drawOne:drawOne)('cycle',[1,2,3],[],()=>0));
 for(let i=0;i<12;i+=3)assert.equal(new Set(draws.slice(i,i+3)).size,3);
 assert(draws.every((v,i)=>!i||draws[i-1]!==v));
}finally{delete globalThis.sessionStorage;}

for(const d of ['easy','normal','hard']){
 for(const game of [numberRankKey(d),...Object.keys(levelGames).map(id=>rankKeyFor(id,d))]){
  const first=openingId(game,'collision');
  let n=0;
  const seed=chooseSeed(game,first,()=>n++===0?'collision':'alternate'+n);
  assert.notEqual(openingId(game,seed),first);
 }
 for(const [a,b,g] of jugs[d])assert(D.shortest([0,0],s=>s.includes(g),s=>['fill0','fill1','empty0','empty1','pour01','pour10'].map(k=>[k,D.jugStep(s,k,[a,b])])));
 for(const [n,c] of teams[d]){
  const options=[];for(let a=0;a<=c;a++)for(let b=0;b<=c-a;b++)if(a+b)options.push([a,b]);
  assert(D.shortest([n,n,0],s=>s[0]===0&&s[1]===0,s=>options.map(([a,b])=>[[a,b],D.teamStep(s,a,b,n,c)])));
 }
 for(const [id,identity] of Object.entries({
  'word-search':p=>p.words.map(w=>w.word).sort(),'word-ladder':p=>[p.start,p.goal].sort(),
  'picture-logic':p=>p.clues,'binary-balance':p=>p.answer.map((v,i)=>p.fixed.has(i)?v:-1),
  'pipe-route':p=>{assert(!C.pipeValid(p.board));assert(C.pipeValid(p.solution));return p.board;},
  'color-code':p=>p.answer,'peg-jump':p=>p.board,'pour-colors':p=>p.board,
  ...Object.fromEntries(['tower-hanoi','river-cargo','water-jugs','river-team','last-stone','knight-path'].map(id=>[id,v=>v]))
 })){
  let last;for(let i=0;i<30;i++){const value=identity(newPuzzle(id,d));assert.notDeepEqual(value,last,id+' '+d);last=value;}
 }
 let previous;
 for(let i=0;i<2;i++){
  const seen=new Set();
  for(const _ of random24Bank[d]){
   const q=newPuzzle('make-twentyfour',d),id=[...q.nums].sort().join();
   assert(!seen.has(id));assert.notEqual(id,previous);assert(C.evaluate24(q.answer,q.nums).ok);
   previous=id;seen.add(id);
  }
 }
 for(const make of [D.math,D.sequences,D.colorRules]){
  const key='quiz:'+make.name+d;
  let last;for(let i=0;i<20;i++){
   const list=quizRound(key,s=>make(s,d)).map(q=>q.prompt??q.values??[q.word,q.ink.name,q.rule]);
   assert.notDeepEqual(list[0],last);last=list[0];
   for(let j=1;j<list.length;j++)assert.notDeepEqual(list[j],list[j-1]);
  }
 }
 const pool=D.wordBank(d);
 let lastWord;
 for(let i=0;i<20;i++){
  const take=quizBank('words:'+d,pool),seen=new Set();
  for(let j=0;j<(i%2?pool.length:1);j++){
   const word=take(j);assert.equal(word,take(j));assert(!seen.has(word));assert.notEqual(lastWord,word);lastWord=word;seen.add(word);
  }
 }
}
function tour(path){
 if(path.length===25)return true;
 const degree=i=>C.knightMoves(i,path).length;
 return C.knightMoves(path.at(-1),path).sort((a,b)=>degree(a)-degree(b)).some(i=>tour([...path,i]));
}
for(const first of knightStarts)assert(tour([first]));
console.log('Replay checks passed: forced collisions, tab reload, 12 rank variants, 1260 puzzle draws, 2 full cycles of 162 expressions, solvable starts and quiz restarts.');

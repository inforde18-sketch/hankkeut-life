import {roll as duelRoll,legacyDuel} from './duel.mjs';
import {drawOne,fresh} from './replay.mjs';
import {ladderPool} from './random-puzzles.mjs';
import {random24Bank} from './random-24-bank.mjs';
import {shuffle} from './core.mjs';
import * as D from './difficulty-generators.mjs';
import * as C from './more-core.mjs';

export const jugs={
 easy:[[2,3,1],[3,4,1],[3,5,2]],
 normal:[[3,5,4],[4,7,6],[5,8,2],[3,4,2]],
 hard:[[5,8,6],[5,8,4],[5,9,2],[5,9,7],[4,7,5]]
};
export const teams={easy:[[2,2],[2,3],[3,3]],normal:[[3,2],[4,3],[5,4]],hard:[[5,3],[7,4],[8,4]]};
export const knightStarts=[0,4,12,20,24];
export function newPuzzle(id,d){
 const key=id+':'+d;
 const roll=(create,parts)=>fresh(key,s=>create(s,d),parts);
 const board=p=>[p.board];
 switch(id){
  case 'peg-jump':return roll(D.pegPuzzle,board);
  case 'pour-colors':return roll(D.pourPuzzle,board);
  case 'pipe-route':return roll(s=>{const p=D.pipes(s,d);return C.pipeValid(p.board)?null:p;},board);
  case 'word-search':return roll(D.search,p=>[p.words.map(w=>w.word).sort(),p.board]);
  case 'picture-logic':return roll(D.picture,p=>[p.clues,p.answer]);
  case 'binary-balance':return roll(D.binary,p=>[p.answer.map((v,i)=>p.fixed.has(i)?v:-1)]);
  case 'color-code':return roll(D.codePuzzle,p=>[p.answer]);
  case 'word-ladder':{
   const pool=ladderPool(d,d==='hard'||(d==='normal'&&!legacyDuel())?D.extendedLadder:C.ladderWords).filter(q=>q.start<q.goal);
   const q=drawOne(key,pool);
   return duelRoll()<.5?q:{...q,start:q.goal,goal:q.start};
  }
  case 'make-twentyfour':{
   const q=drawOne(key,legacyDuel()&&d==='hard'?random24Bank.hard.slice(0,15):random24Bank[d]);
   return {...q,nums:shuffle(q.nums,duelRoll)};
  }
  case 'tower-hanoi':return drawOne(key,[[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]]);
  case 'river-cargo':return drawOne(key,[0,1]);
  case 'water-jugs':{const [a,b,goal]=drawOne(key,jugs[d]);return {caps:[a,b],goal};}
  case 'river-team':{const [count,capacity]=drawOne(key,teams[d]);return {count,capacity};}
  case 'last-stone':return D.choose(d,13,21,29)+drawOne(key,[0,1,2]);
  case 'knight-path':return drawOne(key,knightStarts);
  default:throw Error('Unknown puzzle '+id);
 }
}

import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {difficulties,levelGames,rankKeyFor,levelRank,colorLevel,memoryLevel,warehouseLevel,verifyLevelProof} from './level-rules.mjs';
import {warehouseMove,warehouseSolved} from './more-core.mjs';
const before=JSON.parse(await readFile('play/difficulty-normal-fixtures.json','utf8'));
for(const f of before){assert.deepEqual(colorLevel('baseline',f.level),f.color);assert.deepEqual(memoryLevel('baseline',f.level,0),f.memory);const w=warehouseLevel('baseline',f.level);assert.deepEqual({w:w.w,h:w.h,player:w.player,walls:[...w.walls],boxes:[...w.boxes],goals:[...w.goals]},f.warehouse);}
const keys=[];for(const id of Object.keys(levelGames))for(const difficulty of Object.keys(difficulties)){const key=rankKeyFor(id,difficulty);keys.push(key);assert.deepEqual(levelRank(key),{id,difficulty});if(difficulty==='normal')assert.equal(key,levelGames[id].key);}assert.equal(new Set(keys).size,9);assert.equal(levelRank('color-spot-level-impossible'),null);assert.throws(()=>rankKeyFor('color-spot','constructor'));assert.throws(()=>colorLevel('seed',1,'impossible'));
for(let level=1;level<=40;level++){
 const colors=['easy','normal','hard'].map(d=>colorLevel('seed',level,d));assert(colors[0].difference>colors[1].difference&&colors[1].difference>colors[2].difference);assert(colors[0].size<=colors[1].size&&colors[1].size<=colors[2].size);
 const memories=['easy','normal','hard'].map(d=>memoryLevel('seed',level,0,d));assert(memories[0].showMs>memories[1].showMs&&memories[1].showMs>memories[2].showMs);assert(memories[0].targets.length<=memories[1].targets.length&&memories[1].targets.length<=memories[2].targets.length);
 for(const p of [...colors,...memories])assert(p.size>=3&&p.size<=6);
}
const start=100000;
for(const difficulty of Object.keys(difficulties)){
 const seed='difficulty-'+difficulty,steps=Array.from({length:4},(_,i)=>({value:colorLevel(seed,i+1,difficulty).target,at:(i+1)*1000}));
 assert.equal(verifyLevelProof({game:rankKeyFor('color-spot',difficulty),seed,started:start},{version:1,steps},start+60000).score,4);
 let at=0;const memorySteps=Array.from({length:4},(_,i)=>{const p=memoryLevel(seed,i+1,i,difficulty);at+=p.showMs+200;return{selected:p.targets,at};});
 assert.equal(verifyLevelProof({game:rankKeyFor('memory-grid',difficulty),seed,started:start},{version:1,steps:memorySteps},start+60000).score,4);
}
const easy=memoryLevel('forgery',1,0,'easy');assert.equal(verifyLevelProof({game:rankKeyFor('memory-grid','easy'),seed:'forgery',started:start},{version:1,difficulty:'hard',score:999,steps:[{selected:easy.targets,at:1800}]},start+60000),null);
const hard=colorLevel('forgery',1,'hard');assert.equal(verifyLevelProof({game:rankKeyFor('color-spot','hard'),seed:'forgery',started:start},{version:1,difficulty:'easy',score:999,steps:[{value:(hard.target+1)%(hard.size*hard.size),at:2000}]},start+60000).score,0);
function solve(initial){const key=s=>s.player+'|'+[...s.boxes].sort((a,b)=>a-b),queue=[{s:initial,path:[]}],seen=new Set([key(initial)]);for(let i=0;i<queue.length;i++){const {s,path}=queue[i];if(warehouseSolved(s))return path;for(let d=0;d<4;d++){const next=warehouseMove(s,d);if(next&&!seen.has(key(next))){seen.add(key(next));queue.push({s:next,path:[...path,d]});}}}throw Error('Unsolvable difficulty warehouse');}
let boards=0;for(const difficulty of Object.keys(difficulties)){const seed='warehouse-check',steps=[];let at=0;for(let level=1;level<=3;level++){const board=warehouseLevel(seed,level,difficulty);assert.equal(board.boxes.size,difficulty==='easy'?1:difficulty==='hard'?3:level===1?1:2);const route=solve(board);assert(route.length>0);for(const d of route){at+=100;steps.push({d,at});}boards++;}assert.equal(verifyLevelProof({game:rankKeyFor('box-pusher',difficulty),seed,started:start},{version:1,steps},start+60000).score,3);}
console.log('Difficulty checks passed: 9 separate rank keys, unchanged normal fixtures, 40 levels of size/color/memory differences, difficulty-bound proof replay, forged difficulty rejection and '+boards+' solvable warehouse boards.');

import assert from 'node:assert/strict';
import {LEVEL_LIMIT_MS,colorLevel,memoryLevel,warehouseLevel,verifyLevelProof} from './level-rules.mjs';
import {warehouseMove,warehouseSolved} from './more-core.mjs';
const began=100000,seed='level-verification',run=game=>({game,seed,started:began}),end=began+LEVEL_LIMIT_MS;
const zeroStep={value:colorLevel(seed,1).target,at:0};
const quick=steps=>verifyLevelProof(run('color-spot-level'),{version:1,steps},end);
assert.equal(quick([zeroStep]).score,1);
assert.equal(quick([zeroStep,{...zeroStep,at:19}]),null);
assert(quick([zeroStep,{...zeroStep,at:20}]));
assert.equal(quick([{...zeroStep,at:60000}]),null);
assert(verifyLevelProof(run('box-pusher-level'),{version:1,steps:[{at:0,d:0}]},end));
const colorSteps=Array.from({length:35},(_,i)=>({value:colorLevel(seed,i+1).target,at:(i+1)*500}));
assert.deepEqual(verifyLevelProof(run('color-spot-level'),{version:1,steps:colorSteps,score:999999},end),{score:35,elapsed:60000,errors:0});
assert.equal(verifyLevelProof(run('color-spot-level'),{version:1,steps:colorSteps},end-1),null);
assert.equal(verifyLevelProof(run('color-spot-level'),{version:1,steps:[{value:0,at:60001}]},end),null);
assert.equal(verifyLevelProof(run('color-spot-level'),{version:1,steps:[{value:0,at:200},{value:0,at:199}]},end),null);
assert.equal(verifyLevelProof(run('color-spot-level'),{version:1,steps:[{value:99,at:200}]},end),null);
assert.deepEqual(verifyLevelProof(run('color-spot-level'),{version:1,steps:[]},end),{score:0,elapsed:60000,errors:0});
let at=0,steps=[];for(let i=0;i<15;i++){const p=memoryLevel(seed,i+1,i);at+=p.showMs+200;steps.push({selected:p.targets,at});}
assert.equal(verifyLevelProof(run('memory-grid-level'),{version:1,steps},end).score,15);
const p=memoryLevel(seed,1,0);assert.equal(verifyLevelProof(run('memory-grid-level'),{version:1,steps:[{selected:p.targets,at:p.showMs-1}]},end),null);
assert.equal(verifyLevelProof(run('memory-grid-level'),{version:1,steps:[{selected:[1,1],at:p.showMs+200}]},end),null);
const wrong=[...p.targets];wrong[0]=Array.from({length:p.size*p.size},(_,i)=>i).find(i=>!wrong.includes(i));
assert.equal(verifyLevelProof(run('memory-grid-level'),{version:1,steps:[{selected:wrong,at:p.showMs+200}]},end).score,0);
function solve(initial){const key=s=>s.player+'|'+[...s.boxes].sort((a,b)=>a-b),queue=[{state:initial,path:[]}],seen=new Set([key(initial)]);for(let i=0;i<queue.length;i++){const {state,path}=queue[i];if(warehouseSolved(state))return path;for(let d=0;d<4;d++){const next=warehouseMove(state,d);if(next&&!seen.has(key(next))){seen.add(key(next));queue.push({state:next,path:[...path,d]});}}}throw Error('Unsolvable warehouse level');}
let warehouseChecks=0;for(let k=0;k<12;k++){const s='warehouse-'+k,actions=[];let t=0;for(let level=1;level<=9;level++){const path=solve(warehouseLevel(s,level));assert(path.length>0);for(const d of path){t+=150;actions.push({d,at:t});}warehouseChecks++;}assert.equal(verifyLevelProof({game:'box-pusher-level',seed:s,started:began},{version:1,steps:actions},end).score,9);}
assert.equal(verifyLevelProof(run('box-pusher-level'),{version:1,steps:[{d:9,at:300}]},end),null);
console.log('60-second level checks passed: deadline, highest completed level, forged scores, memory preview timing, failures, '+warehouseChecks+' solvable mirrored warehouse levels and replay.');

import {verifyRace} from '../play/run-core.mjs';
import {islandRound,shot,positionAt,coverage} from '../play/island-core.mjs';
import {shotPause,stepLimit} from '../play/island-rank.mjs';

// Reconstruct each round from the server's seed. Only actions, never totals, come from the page.
export function verifyIslandProof(rank,run,proof,elapsed){
 const {id,index}=rank;
 const steps=proof.steps;
 if(proof.version!==1||!Array.isArray(steps)||!steps.length||steps.length>stepLimit)return null;
 const board=islandRound(id,index,run.seed);
 if(rank.collect)return verifyRace(board,steps,elapsed);
 const result=(score,errors=0)=>({score,errors,elapsed});
 if(id==='star-shutter'){
  if(steps.length!==board.length)return null;
  let score=0,misses=0,minimum=steps.length*shotPause;
  for(const [i,ms] of steps.entries()){
   if(!Number.isSafeInteger(ms)||ms<0||ms>elapsed)return null;
   minimum+=ms;
   const points=shot(positionAt(ms,board[i]),board[i]);
   score+=points;if(!points)misses++;
  }
  // Allow a small difference between the two network trips and animation frames.
  return elapsed+350>=minimum?result(score,misses):null;
 }
 if(id==='fruit-scale'){
  let round=0,mistakes=0;
  for(const pick of steps){
   const order=board[round];
   if(!order||!Array.isArray(pick)||pick.length!==order.k||new Set(pick).size!==order.k||
    !pick.every(i=>Number.isInteger(i)&&i>=0&&i<order.values.length))return null;
   if(pick.reduce((total,i)=>total+order.values[i],0)===order.total)round++;
   else mistakes++;
  }
  return round===board.length?result(mistakes):null;
 }
 if(!steps.every(Number.isInteger))return null;
 // -1 denotes the optional replay or hint button, never available on hard.
 if(id==='firefly-mail'){
  const {n,paths,interval}=board;
  let round=0,pos=0,misses=0,replays=0,signals=paths.flat().length;
  for(const i of steps){
   const path=paths[round];
   if(!path||i< -1||i>=n)return null;
   if(i===-1){
    if(index===2)return null;
    signals+=path.length;pos=0;replays++;
   }else if(i!==path[pos])misses++;
   else if(++pos===path.length){round++;pos=0;}
  }
  return round===paths.length&&elapsed+350>=signals*interval?result(misses,replays):null;
 }
 if(id==='beacon-bay'){
  const {rays,solution,all}=board;
  let hints=0,lit=0;
  const towers=new Set();
  for(const i of steps){
   if(lit===all)return null;
   if(i===-1){
    if(index===2)return null;
    hints++;continue;
   }
   if(!rays[i])return null;
   if(!towers.delete(i)){
    if(towers.size>=solution.length)return null;
    towers.add(i);
   }
   lit=coverage(rays,[...towers]);
  }
  return lit===all?result(steps.length-hints,hints):null;
 }
 return null;
}

import {random,shuffle} from './core.mjs';
import {warehouseLevels,warehouseParse,warehouseMove,warehouseSolved} from './more-core.mjs';
export const LEVEL_LIMIT_MS=60000;
export const LEVEL_STEP_LIMITS={'color-spot':1000,'memory-grid':100,'box-pusher':1500};
export const levelGames={
 'color-spot':{key:'color-spot-level',name:'다른 색 한 칸'},
 'memory-grid':{key:'memory-grid-level',name:'반짝 기억판'},
 'box-pusher':{key:'box-pusher-level',name:'상자 밀어 넣기'}
};
export function colorLevel(seed,level){const rng=random(seed+':level-color:'+level),size=level<4?3:level<11?4:level<21?5:6;return{size,target:Math.floor(rng()*size*size),hue:Math.floor(rng()*300),difference:Math.max(5,25-Math.floor((level-1)*1.4))};}
export function memoryLevel(seed,level,attempt){const size=level<4?3:4,count=Math.min(size*size-2,2+Math.floor((level-1)/2)),rng=random(seed+':level-memory:'+level+':'+attempt);return{size,targets:shuffle([...Array(size*size).keys()],rng).slice(0,count),showMs:Math.max(650,1800-(level-1)*80)};}
export function warehouseLevel(seed,level){const raw=[...warehouseLevels[(level-1)%warehouseLevels.length]],rng=random(seed+':level-warehouse:'+level);if(rng()<.5)raw.reverse();return warehouseParse(rng()<.5?raw.map(row=>[...row].reverse().join('')):raw);}
export function verifyLevelProof(run,proof,now){
 const game=Object.entries(levelGames).find(([,g])=>g.key===run.game)?.[0];
 if(!game||proof?.version!==1||now-run.started<LEVEL_LIMIT_MS||now-run.started>90000||!Array.isArray(proof.steps))return null;
 const steps=proof.steps;if(steps.length>LEVEL_STEP_LIMITS[game])return null;
 let level=1,errors=0,previous=0,attempt=0,shownAt=0,state=game==='box-pusher'?warehouseLevel(run.seed,level):null;
 for(const step of steps){
  if(!step||!Number.isInteger(step.at)||step.at<0||step.at>LEVEL_LIMIT_MS||step.at<previous||step.at-previous<20)return null;previous=step.at;
  if(game==='color-spot'){
   const p=colorLevel(run.seed,level);if(!Number.isInteger(step.value)||step.value<0||step.value>=p.size*p.size)return null;
   if(step.value===p.target)level++;else errors++;
  }else if(game==='memory-grid'){
   const p=memoryLevel(run.seed,level,attempt),chosen=step.selected;
   if(step.at-shownAt<p.showMs||!Array.isArray(chosen)||chosen.length!==p.targets.length||new Set(chosen).size!==chosen.length||!chosen.every(v=>Number.isInteger(v)&&v>=0&&v<p.size*p.size))return null;
   if(chosen.every(v=>p.targets.includes(v)))level++;else errors++;
   attempt++;shownAt=step.at;
  }else{
   if(!Number.isInteger(step.d)||step.d<0||step.d>3)return null;
   const next=warehouseMove(state,step.d);if(next)state=next;else errors++;
   if(warehouseSolved(state)){level++;state=warehouseLevel(run.seed,level);}
  }
 }
 return{score:level-1,elapsed:LEVEL_LIMIT_MS,errors};
}

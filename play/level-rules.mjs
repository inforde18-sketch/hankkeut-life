import {random,shuffle} from './core.mjs';
import {warehouseLevels,warehouseParse,warehouseMove,warehouseSolved} from './more-core.mjs';
export const LEVEL_LIMIT_MS=60000;
export const LEVEL_STEP_LIMITS={'color-spot':1000,'memory-grid':100,'box-pusher':1500};
export const levelGames={
 'color-spot':{key:'color-spot-level',name:'다른 색 한 칸'},
 'memory-grid':{key:'memory-grid-level',name:'반짝 기억판'},
 'box-pusher':{key:'box-pusher-level',name:'상자 밀어 넣기'}
};
export const difficulties={easy:{label:'쉬움'},normal:{label:'보통'},hard:{label:'어려움'}};
export function rankKeyFor(id,difficulty='normal'){if(!Object.hasOwn(levelGames,id)||!Object.hasOwn(difficulties,difficulty))throw Error('게임과 난이도를 확인해 주세요.');return levelGames[id].key+(difficulty==='normal'?'':'-'+difficulty);}
export function levelRank(key){for(const id of Object.keys(levelGames))for(const difficulty of Object.keys(difficulties))if(rankKeyFor(id,difficulty)===key)return{id,difficulty};return null;}
const requireDifficulty=value=>{if(!Object.hasOwn(difficulties,value))throw Error('난이도를 확인해 주세요.');return value;};
export function colorLevel(seed,level,difficulty='normal'){
 requireDifficulty(difficulty);const rng=random(seed+':level-color:'+level+(difficulty==='normal'?'':':'+difficulty));
 const size=difficulty==='easy'?(level<7?3:level<19?4:5):difficulty==='hard'?(level<5?4:level<13?5:6):(level<4?3:level<11?4:level<21?5:6);
 const difference=difficulty==='easy'?Math.max(10,32-Math.floor((level-1)*1.0)):difficulty==='hard'?Math.max(3,18-Math.floor((level-1)*1.2)):Math.max(5,25-Math.floor((level-1)*1.4));
 return{size,target:Math.floor(rng()*size*size),hue:Math.floor(rng()*300),difference};
}
export function memoryLevel(seed,level,attempt,difficulty='normal'){
 requireDifficulty(difficulty);const size=difficulty==='easy'?(level<7?3:4):difficulty==='hard'?4:(level<4?3:4);
 const count=Math.min(size*size-2,(difficulty==='hard'?3:2)+Math.floor((level-1)/(difficulty==='easy'?3:2)));
 const showMs=difficulty==='easy'?Math.max(1100,2400-(level-1)*70):difficulty==='hard'?Math.max(500,1400-(level-1)*70):Math.max(650,1800-(level-1)*80);
 const rng=random(seed+':level-memory:'+level+':'+attempt+(difficulty==='normal'?'':':'+difficulty));return{size,targets:shuffle([...Array(size*size).keys()],rng).slice(0,count),showMs};
}
export const hardWarehouseLevels=[
 ['########','# . . .#','#      #','# $ $ $#','#  @   #','########'],
 ['########','#. . . #','#      #','#$ $ $ #','#   @  #','########'],
 ['########','# . . .#','#      #','# $$$  #','#   @  #','########']
];
export function warehouseLevel(seed,level,difficulty='normal'){
 requireDifficulty(difficulty);const pool=difficulty==='easy'?[warehouseLevels[0]]:difficulty==='hard'?hardWarehouseLevels:warehouseLevels;
 const raw=[...pool[(level-1)%pool.length]],rng=random(seed+':level-warehouse:'+level+(difficulty==='normal'?'':':'+difficulty));if(rng()<.5)raw.reverse();return warehouseParse(rng()<.5?raw.map(row=>[...row].reverse().join('')):raw);
}
export function verifyLevelProof(run,proof,now){
 const ranked=levelRank(run.game),game=ranked?.id,difficulty=ranked?.difficulty;
 if(!game||proof?.version!==1||now-run.started<LEVEL_LIMIT_MS||now-run.started>90000||!Array.isArray(proof.steps))return null;
 const steps=proof.steps;if(steps.length>LEVEL_STEP_LIMITS[game])return null;
 let level=1,errors=0,previous=-20,attempt=0,shownAt=0,state=game==='box-pusher'?warehouseLevel(run.seed,level,difficulty):null;
 for(const step of steps){
  if(!step||!Number.isInteger(step.at)||step.at<0||step.at>=LEVEL_LIMIT_MS||step.at<previous||step.at-previous<20)return null;previous=step.at;
  if(game==='color-spot'){
   const p=colorLevel(run.seed,level,difficulty);if(!Number.isInteger(step.value)||step.value<0||step.value>=p.size*p.size)return null;
   if(step.value===p.target)level++;else errors++;
  }else if(game==='memory-grid'){
   const p=memoryLevel(run.seed,level,attempt,difficulty),chosen=step.selected;
   if(step.at-shownAt<p.showMs||!Array.isArray(chosen)||chosen.length!==p.targets.length||new Set(chosen).size!==chosen.length||!chosen.every(v=>Number.isInteger(v)&&v>=0&&v<p.size*p.size))return null;
   if(chosen.every(v=>p.targets.includes(v)))level++;else errors++;
   attempt++;shownAt=step.at;
  }else{
   if(!Number.isInteger(step.d)||step.d<0||step.d>3)return null;
   const next=warehouseMove(state,step.d);if(next)state=next;else errors++;
   if(warehouseSolved(state)){level++;state=warehouseLevel(run.seed,level,difficulty);}
  }
 }
 return{score:level-1,elapsed:LEVEL_LIMIT_MS,errors};
}

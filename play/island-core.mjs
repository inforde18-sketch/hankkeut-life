import {isRun,course} from './run-core.mjs';
import {random,shuffle} from './core.mjs';
const range=n=>Array.from({length:n},(_,i)=>i);
function combinations(items,k,visit,start=0,selected=[]){
 if(!k)return visit(selected);
 for(let i=start;i<=items.length-k;i++){
  selected.push(items[i]);
  if(combinations(items,k-1,visit,i+1,selected))return true;
  selected.pop();
 }
 return false;
}
export function shot(position,{center,radius}){
 const distance=Math.abs(position-center)/radius;
 return distance>1+1e-9?0:Math.max(1,Math.round(100*(1-distance)));
}
export function positionAt(t,{duration,reverse}){
 const x=Math.abs(1-t/duration%2);
 return reverse?x:1-x;
}
function orders(level,rng){
 const k=level+2,limit=[12,24,48][level],n=k*3;
 const rounds=[];
 for(let i=0;i<80&&rounds.length<3;i++){
  const values=shuffle(range(limit),rng).slice(0,n).map(v=>v+1);
  const hits=new Map();
  combinations(values,k,group=>{
   const total=group.reduce((a,b)=>a+b,0);
   hits.set(total,hits.has(total)?null:[...group]);
  });
  const sorted=values.slice().sort((a,b)=>a-b);
  const targets=[...hits].filter(([total,solution])=>solution&&!rounds.some(r=>r.total===total)
   &&!solution.every(v=>sorted.slice(0,k).includes(v))&&!solution.every(v=>sorted.slice(-k).includes(v)));
  if(targets.length)rounds.push({values,k,total:targets[Math.floor(rng()*targets.length)][0]});
 }
 if(rounds.length<3)throw Error('주문을 만들 수 없어요.');
 return rounds;
}
export function beams(size,rocks){
 const cells=range(size*size);
 return cells.map(i=>{
  if(rocks.includes(i))return 0;
  let mask=1<<i;
  for(const step of [1,-1,size,-size]){
   for(let j=i+step;j>=0&&j<size*size&&!rocks.includes(j);j+=step){
    if(Math.abs(step)===1&&Math.floor(i/size)!==Math.floor(j/size))break;
    mask|=1<<j;
   }
  }
  return mask;
 });
}
export const coverage=(rays,selected)=>selected.reduce((mask,i)=>mask|rays[i],0);
export function lighthouse(size,rocks){
 const rays=beams(size,rocks),sea=range(size*size).filter(i=>rays[i]);
 const all=coverage(rays,sea);
 // At most one per row segment always suffices. Enumerate in increasing cost.
 let solution;
 for(let k=1;k<=size+rocks.length;k++){
  if(combinations(sea,k,group=>{
   if(coverage(rays,group)!==all)return false;
   solution=[...group];return true;
  }))break;
 }
 if(!solution)throw Error('잘못된 바다 배치');
 return {size,rocks,rays,all,solution};
}
export function islandRound(id,level,seed){
 if(isRun(id))return course(id,level,seed);
 const rng=random(id+'-'+level+'-'+seed);
 if(id==='star-shutter'){
  return shuffle([18,28,38,48,58,68,78],rng).slice(0,5).map(x=>({
   center:(x+Math.floor(rng()*5))/100,radius:[.16,.115,.08][level],
   duration:[2000,1500,1100][level],reverse:rng()<.5
  }));
 }
 if(id==='firefly-mail'){
  const n=[4,6,9][level],paths=[];
  for(let i=0;i<3;i++){
   const path=[];
   for(let j=0;j<level+3+i;j++){
    const choices=range(n).filter(p=>p!==path.at(-1));
    path.push(choices[Math.floor(rng()*choices.length)]);
   }
   paths.push(path);
  }
  return {n,paths,interval:[850,690,560][level]};
 }
 if(id==='fruit-scale')return orders(level,rng);
 if(id==='beacon-bay'){
  const size=level+3;
  const rocks=shuffle(range(size*size),rng).slice(0,[1,2,4][level]).sort((a,b)=>a-b);
  return lighthouse(size,rocks);
 }
 throw Error('알 수 없는 게임');
}
export function opening(id,r){
 if(isRun(id))return [r.events.slice(0,3)];
 if(id==='star-shutter')return [r[0].center];
 if(id==='firefly-mail')return [r.paths[0]];
 if(id==='fruit-scale')return [r[0].values,r[0].total];
 return [r.rocks];
}

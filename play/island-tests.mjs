import assert from 'node:assert/strict';
import {islandIds} from './island-games.mjs';
import {islandRound,opening,positionAt,shot,lighthouse,coverage} from './island-core.mjs';
import {fresh} from './replay.mjs';

function countWays(values,k,target,i=0){
 if(!k)return Number(target===0);
 if(values.length-i<k||target<=0)return 0;
 return countWays(values,k-1,target-values[i],i+1)+countWays(values,k,target,i+1);
}
// Verify feasibility independently by branching only on lights that reach the first dark cell.
function canLight(rays,dark,k){
 if(!dark)return true;
 if(!k)return false;
 const bit=dark&-dark;
 return rays.some(ray=>(ray&bit)&&canLight(rays,dark&~ray,k-1));
}
const demo=lighthouse(3,[4]);
assert.equal(coverage(demo.rays,[0,8]),demo.all);
assert.equal(demo.rays[1],7);
assert.equal(demo.rays[4],0);
for(const id of islandIds)for(let level=0;level<3;level++){
 const make=seed=>islandRound(id,level,seed);
 const draw=()=>fresh(id+':'+level,make,r=>opening(id,r),'retry');
 const a=opening(id,draw()),b=opening(id,draw());
 a.forEach((v,i)=>assert.notDeepEqual(v,b[i]));
 for(let seed=0;seed<100;seed++){
  const r=make(seed);
  if(r.events){assert.deepEqual(r.events,make(seed).events);continue;}
  assert.deepEqual(r,make(seed));
  if(id==='fruit-scale'){
   assert.equal(new Set(r.map(o=>o.total)).size,3);
   for(const {values,k,total} of r){
    assert.equal(k,level+2);assert.equal(new Set(values).size,3*k);
    assert.equal(countWays(values,k,total),1);
   }
  }else if(id==='beacon-bay'){
   const {rays,all,size,solution,rocks}=r;
   assert.equal(size,level+3);
   assert.equal(all,(1<<size**2)-1-rocks.reduce((s,n)=>s+(1<<n),0));
   assert.equal(coverage(rays,solution),all);
   assert.equal(canLight(rays,all,solution.length-1),false);
  }else if(id==='firefly-mail'){
   assert.equal(r.n,[4,6,9][level]);assert.equal(r.paths.length,3);
   r.paths.forEach((p,i)=>{
    assert.equal(p.length,3+level+i);
    assert.ok(p.every((v,j)=>v>=0&&v<r.n&&v!==p[j-1]));
   });
  }else{
   assert.equal(r.length,5);
   for(const p of r){
    assert.equal(positionAt(0,p),Number(p.reverse));
    assert.equal(positionAt(p.duration,p),Number(!p.reverse));
    assert.equal(positionAt(2*p.duration,p),Number(p.reverse));
    assert.equal(shot(p.center,p),100);
    assert.equal(shot(p.center+p.radius/2,p),50);
    assert.equal(shot(p.center-p.radius,p),1);
    assert.equal(shot(0,p),0);
   }
  }
 }
}
console.log('6 games × 3 levels × 100 seeds verified');

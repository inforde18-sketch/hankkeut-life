import assert from 'node:assert/strict';
import {slideRoute,towerRoute,lightRoute} from './puzzle-help.mjs';
import {hanoiMove} from './more-core.mjs';
import {toggleLights,slideMove,slideSolved} from './extra-core.mjs';
import {slide} from './difficulty-generators.mjs';
for(const count of [3,4,5])for(const source of [0,1,2])for(const goal of [0,1,2]){
 if(source===goal)continue;
 const start=[[],[],[]];
 start[source]=Array.from({length:count},(_,i)=>count-i);
 const path=towerRoute(start,goal);
 assert.equal(path.length,2**count-1);
 let state=start;
 for(const [a,b] of path){
  state=hanoiMove(state,a,b);
  assert.ok(state);
 }
 assert.equal(state[goal].length,count);
}
const solutions=new Set();
for(let mask=0;mask<512;mask++){
 const original=[...Array(9).keys()].filter(i=>mask&(1<<i));
 const board=original.reduce(toggleLights,Array(9).fill(false));
 solutions.add(JSON.stringify(board));
 const history=[2,4,8,2,6];
 const after=history.reduce(toggleLights,board);
 assert.ok(!lightRoute(original,history).reduce(toggleLights,after).some(Boolean));
}
assert.equal(solutions.size,512);
for(const [mode,min,max] of [['easy',4,6],['normal',10,14],['hard',18,26]]){
 for(let i=0;i<40;i++){
  let state=slide('help-'+i,mode);
  const path=slideRoute(state);
  assert.ok(path.length>=min&&path.length<=max);
  for(const value of path){
   const next=slideMove(state,state.indexOf(value));
   assert.notDeepEqual(next,state);
   state=next;
  }
  assert.ok(slideSolved(state));
 }
}
assert.equal(slideRoute([8,6,7,2,5,4,3,0,1]).length,31);
console.log('Hints passed: 18 tower starts, all 512 light boards with repeated taps, 120 slides and a 31-move puzzle.');

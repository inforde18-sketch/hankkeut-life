import assert from 'node:assert/strict';
import {course,runner,advance,distance,stage,speed,verifyRace} from './run-core.mjs';
import {compare,formatRun,record,encode,decode} from './duel.mjs';

for(const id of ['roof-dash','neon-drive'])for(let level=0;level<3;level++){
 const roof=id==='roof-dash';
 for(const t of [0,500,6000,18000,90000]){
  assert(speed(t,level,roof)<speed(t+500,level,roof));
  assert.equal(stage(t+500),stage(t)+1);
 }
 for(let seed=0;seed<24;seed++){
  const board=course(id,level,seed),s=runner(board),steps=[];
  const until=seed===0?92300:9000;
  while(s.t<until){
   const e=board.events[s.next],d=e.at-s.x;
   let input=0;
   if(roof){
    if(!s.jumps&&d>0&&d<=speed(s.t,level,roof)*19)input=1;
   }else{
    assert(!e.block.includes(e.target));
    if(s.t-s.last>=5&&d>0&&d<280)input=Math.sign(e.target-s.lane);
   }
   assert(advance(s,input));
   if(input)steps.push(s.t*input);
   assert.equal(s.hearts,4-level,id+' '+level+' '+seed+' '+s.t);
  }
  assert(s.items>0);
  if(!seed)continue;
  while(s.hearts&&s.t<11000)advance(s);
  assert.equal(s.hearts,0);
  steps.push(-s.t);
  const replay=(actions,ms)=>verifyRace(course(id,level,seed),actions,ms);
  assert.deepEqual(replay(steps,s.t*20),{score:distance(s),errors:s.items,elapsed:s.t*20});
  assert.equal(replay(steps,1000),null);
  assert.equal(replay([...steps.slice(0,-1),-s.t+1],s.t*20),null);
 }
 const run=record(id,100,5,4321,0,4);
 assert(compare(id,run,[100,4,0]).startsWith('내 승리'));
 assert(compare(id,run,[101,0,0]).startsWith('친구 승리'));
 assert(formatRun(id,run).includes('5개'));
 assert.deepEqual(decode(id,encode(id,'easy','1234567890abcdef',run,null,4)).run,run);
}
console.log('Endless races: 144 courses, 3 difficulties, 30+ minute survival, replay proof and item tie-breaks passed.');

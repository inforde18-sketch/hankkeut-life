import assert from 'node:assert/strict';
import {course,runner,raceControls,advance,distance,stage,speed,verifyRace} from './run-core.mjs';
import {compare,formatRun,record,encode,decode} from './duel.mjs';

for(const id of ['roof-dash','neon-drive'])for(let level=0;level<4;level++){
 const roof=id==='roof-dash',hearts=level===3?3:4-level;
 if(level===3){
  assert.equal(speed(0,level,roof),roof?7.5:8.4);
  assert(speed(0,level,roof)>speed(0,2,roof));
  const seed='1234567890abcdef',run=[52,2,0];
  const current=encode(id,'sprint',seed,run,run,5);
  assert.deepEqual(decode(id,current),{version:5,d:'sprint',seed,run,prior:run});
  assert.equal(decode(id,encode(id,'easy',seed,run,null,5)),null);
  assert.equal(decode(id,encode(id,'sprint',seed,run,null,4)),null);
 }
 // Start with a move, then double-tap faster than the 100ms cooldown.
 const player=runner(course(id,level,31)),controls=raceControls(player),proof=[];
 const tick=()=>{const dir=controls.step();if(dir)proof.push(dir*player.t);};
 controls.push(roof?1:-1);tick();
 assert.equal(roof?player.jumps:player.lane,roof?1:0);
 controls.push(1);controls.push(1);controls.push(-1);
 for(let i=0;i<4;i++)tick();
 assert.equal(proof.length,1);
 tick();
 assert.equal(roof?player.jumps:player.lane,roof?2:1);
 if(!roof){
  for(let i=0;i<5;i++)tick();
  assert.equal(player.lane,2);
  controls.push(-1);controls.clear();
 }
 for(let i=0;i<10;i++)tick();
 assert.deepEqual(proof,roof?[1,6]:[-1,6,11]);
 while(player.hearts&&player.t<5000)tick();
 assert.equal(player.hearts,0);
 assert.equal(verifyRace(course(id,level,31),[...proof,-player.t],player.t*20).score,distance(player));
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
   assert.equal(s.hearts,hearts,id+' '+level+' '+seed+' '+s.t);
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
console.log('Endless races: 48 sprint courses + 144 legacy courses, 30+ minute survival, replay proof and item tie-breaks passed.');

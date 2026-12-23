import {random} from './core.mjs';

export const isRun=id=>id==='roof-dash'||id==='neon-drive';
// 0..2 are retained for earlier challenges and any in-flight verified runs.
export const sprintIndex=3;
export const tickMs=20;
export const stage=t=>1+Math.floor(t/500);
// Each ten seconds of active play tightens the course. Diminishing increments retain
// at least 42 ticks between roof hazards and 26 between traffic waves, even late on.
export const speed=(t,level,roof)=>{
 const n=stage(t)-1;
 if(level===sprintIndex)return (roof?7.5:8.4)+(roof?3.5:4.1)*n/(n+5);
 return 4+level+(roof?4.5:6)*n/(n+5);
};
export const distance=s=>Math.floor(s.x/12);
export const height=s=>s.y/10;
export function course(id,level,seed){
 const roof=id==='roof-dash';
 const layout=level===sprintIndex?1:level;
 const next=random(id+':v1:'+level+':'+seed);
 const events=[];
 let pos=roof?465:730, lane=1;
 const lastBlocked=[-1,-1,-1];
 function extend(limit){
  while(pos<=limit){
   const roll=next(),index=events.length,pressure=index/(index+32);
   if(roof){
    const gap=roll<.48;
    events.push({at:pos,gap,width:gap?80+layout*12+Math.floor(100*pressure):46+Math.floor(22*pressure),
      top:gap?1:48+Math.floor(23*pressure),
      target:next()<.3?153:92});
   }else{
    const block=[lane];
    lastBlocked[lane]=index;
    const overdue=lastBlocked.findIndex(i=>index-i>=4);
    let target=lane===1?(roll<.5?0:2):roll<pressure*.55?2-lane:1;
    if(overdue===target)target=3-lane-target;
    if(overdue>=0||next()<[.1,.38,.62][layout]+.36*pressure){
     block.push(3-lane-target);
     lastBlocked[block[1]]=index;
    }
    events.push({at:pos,block,target});
    lane=target;
   }
   const span=roof?[538,502,480][layout]-35*pressure:[555,505,455][layout]-135*pressure;
   pos+=Math.round(span+next()*98);
  }
 }
 extend(1750);
 return {roof,level,seed,events,extend};
}
export function runner(track){
 return {track,x:0,t:0,y:0,vy:0,jumps:0,lane:1,from:1,moved:-100,hearts:[4,3,2,3][track.level],
  items:0,flash:-100,spark:-100,next:0,speed:0,last:-10};
}
const inputGap=5;
// Buffer one quick follow-up while the previous move animates. Only applied
// inputs enter the replay, at exactly the tick accepted by the simulation.
export function raceControls(s){
 const queue=[];
 return {
  push(dir){
   if(queue.length>=2||Math.abs(dir)!==1)return;
   if(s.track.roof){
    if(dir!==1||s.jumps+queue.length>=2)return;
   }else{
    const lane=s.lane+(queue[0]||0)+dir;
    if(lane<0||lane>2)return;
   }
   queue.push(dir);
  },
  clear(){queue.length=0;},
  step(){
   const dir=s.t-s.last>=inputGap&&queue.length?queue.shift():0;
   if(advance(s,dir))return dir;
   advance(s);
   return 0;
  }
 };
}
// A recorded input belongs to the next fixed simulation tick. No device frame rates in the rules.
export function advance(s,action=0){
 const {track}=s;
 if(!s.hearts)return false;
 if(action){
  if(s.t-s.last<inputGap)return false;
  if(track.roof){
   if(action!==1||s.jumps===2)return false;
   s.vy=s.jumps?68:94;s.jumps++;
  }else{
   if(Math.abs(action)!==1||s.lane+action<0||s.lane+action>2)return false;
   s.from=s.lane;s.lane+=action;s.moved=s.t;
  }
  s.last=s.t;
 }
 s.t++;
 s.speed=speed(s.t,track.level,track.roof);
 s.x+=s.speed;
 if(track.roof){
  if(s.jumps){s.y+=s.vy;s.vy-=5;}
  if(s.y<=0){s.y=s.vy=s.jumps=0;}
 }
 track.extend(s.x+1200);
 const e=track.events[s.next],offset=s.x-e.at;
 if(track.roof){
  if(Math.abs(offset)<e.width/2&&height(s)<e.top&&!s.hit){
   s.hit=true;s.flash=s.t;s.hearts--;
  }
  if(!s.hit&&!s.got&&Math.abs(offset)<24&&Math.abs(height(s)+22-e.target)<31){
   s.got=true;s.items++;s.spark=s.t;
  }
  if(offset>e.width/2){s.next++;s.hit=s.got=false;}
 }else if(offset>=0){
  if(e.block.includes(s.lane)){s.flash=s.t;s.hearts--;}
  if(e.target===s.lane){s.items++;s.spark=s.t;}
  s.next++;
 }
 return true;
}
export function verifyRace(track,steps,elapsed){
 // Final tick is recorded as a negative number. Actions are signed tick numbers.
 if(!Number.isSafeInteger(steps.at(-1)))return null;
 const end=-steps.at(-1);
 if(!Number.isSafeInteger(end)||end<1||end>90000||end*tickMs>elapsed+1000)return null;
 const s=runner(track);
 let i=0;
 while(s.hearts&&s.t<end){
  const step=steps[i];
  let action=0;
  if(i<steps.length-1){
   if(!Number.isSafeInteger(step)||Math.abs(step)<=s.t||Math.abs(step)>end)return null;
   if(Math.abs(step)===s.t+1){action=Math.sign(step);i++;}
  }
  if(!advance(s,action))return null;
 }
 if(s.hearts||s.t!==end||i!==steps.length-1)return null;
 return {score:distance(s),errors:s.items,elapsed};
}

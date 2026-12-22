// Deadline math is shared by interval updates and capture-phase input checks.
export function gameSession(seconds,now=()=>performance.now()){
 let started=null,done=false;
 return{
  start(){started=now();done=false;},
  stop(){started=null;done=false;},
  complete(value=true){done=!!value;},
  get done(){return done;},
  get running(){return started!==null&&!done;},
  get expired(){return started!==null&&!done&&seconds>0&&now()-started>=seconds*1000;},
  get remaining(){return started===null?seconds:Math.max(0,Math.ceil(seconds-(now()-started)/1000));}
 };
}
export function difficultyFromSearch(search){const value=new URLSearchParams(search).get('difficulty');return ['easy','normal','hard'].includes(value)?value:'normal';}

export function entryDifficulty(search){return new URLSearchParams(search).has('difficulty')?difficultyFromSearch(search):'easy';}

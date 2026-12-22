import {islandRank} from './island-rank.mjs';
import {islandRound,opening} from './island-core.mjs';
import {numberRank,numberChallenge} from './number-difficulty.mjs';
import {levelRank,colorLevel,memoryLevel,warehouseLevel} from './level-rules.mjs';
import {fingerprint} from './replay.mjs';

export function openingId(game,seed){
 const island=islandRank(game);
 if(island)return fingerprint(opening(island.id,islandRound(island.id,island.index,seed)));
 const ranked=levelRank(game)||numberRank(game);
 if(!ranked)return null;
 const {id,difficulty:d}=ranked;
 if(id==='number-rush')return fingerprint(numberChallenge(seed,d).board);
 if(id==='color-spot')return fingerprint(colorLevel(seed,1,d).target);
 if(id==='memory-grid')return fingerprint(memoryLevel(seed,1,0,d).targets.sort((a,b)=>a-b));
 const p=warehouseLevel(seed,1,d);
 return fingerprint([p.player,[...p.boxes],[...p.goals]]);
}

// Only the server selects the ranked seed. The proof uses that exact seed.
export function chooseSeed(game,last,generate=()=>crypto.randomUUID()){
 for(let i=0;i<64;i++){
  const seed=generate();
  if(!last||openingId(game,seed)!==last)return seed;
 }
 throw Error('새 도전을 준비할 수 없습니다.');
}

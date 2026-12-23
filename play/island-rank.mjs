import {sprintIndex} from './run-core.mjs';
import {islands} from './island-games.mjs';
import {difficulties} from './level-rules.mjs';

const rules={
 'roof-dash':{heading:'거리',unit:'m',direction:'DESC',extra:'별',collect:true,rule:'거리순으로 겨뤄요. 같은 거리라면 별이 많은 순이에요. 유효 조작 1,999회까지 등록돼요.'},
 'neon-drive':{heading:'거리',unit:'m',direction:'DESC',extra:'번개',collect:true,rule:'거리순으로 겨뤄요. 같은 거리라면 번개가 많은 순이에요. 유효 조작 1,999회까지 등록돼요.'},
 'star-shutter':{heading:'총점',unit:'점',direction:'DESC',extra:'틀 밖',rule:'총점이 높을수록 좋아요. 동점이면 틀 밖 촬영이 적은 순, 그다음은 완료 시간순이에요.'},
 'firefly-mail':{heading:'실수',unit:'회',direction:'ASC',extra:'다시 보기',rule:'실수가 적을수록 좋아요. 동점이면 다시 보기가 적은 순, 그다음은 완료 시간순이에요.'},
 'fruit-scale':{heading:'실수',unit:'회',direction:'ASC',rule:'무게 확인에 실패한 횟수가 적을수록 좋아요. 동점이면 더 빨리 마친 기록이 앞서요.'},
 'beacon-bay':{heading:'조작',unit:'회',direction:'ASC',extra:'힌트',rule:'설치와 철거의 합이 적을수록 좋아요. 동점이면 힌트가 적은 순, 그다음은 완료 시간순이에요.'}
};
export function islandRankKey(id,difficulty='normal'){
 if(difficulty==='sprint'&&rules[id]?.collect)return id+'-sprint';
 if(!Object.hasOwn(rules,id)||!Object.hasOwn(difficulties,difficulty))throw Error('게임과 난이도를 확인해 주세요.');
 return id+(difficulty==='normal'?'':'-'+difficulty);
}
export const islandRanks=Object.fromEntries(islands.flatMap(({id,name,raceMode})=>{
 const ranks=Object.entries(difficulties).map(([difficulty,d],index)=>[islandRankKey(id,difficulty),
  {id,difficulty,index,name:name+(raceMode?' · 이전 기록 · ':' · ')+d.label,...rules[id]}]);
 if(raceMode)ranks.push([islandRankKey(id,'sprint'),{id,difficulty:'sprint',index:sprintIndex,name,...rules[id]}]);
 return ranks;
}));
export const islandRank=key=>typeof key==='string'&&Object.hasOwn(islandRanks,key)?islandRanks[key]:null;
export const shotPause=550;
export const stepLimit=2000;

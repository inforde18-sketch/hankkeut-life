import {gameSettings} from './difficulty-catalog.mjs';
import {difficulties} from './level-rules.mjs';
import {rankCancel,rankSelect} from './leaderboard-client.mjs';
import {numberRankKey} from './number-difficulty.mjs';
export function mountGameDifficulty(id,api,run){
 let difficulty='normal',active=false,finished=false,started=0,clock=null,settings=gameSettings(id,difficulty);
 const{root,el,btn,msg,replace}=api;
 const stop=()=>{active=false;clearInterval(clock);clock=null;};
 function finish(){if(finished)return;finished=true;stop();const text=root.querySelector('[data-difficulty-hud] .small-note');if(text)text.textContent='게임 종료';}
 function resetClock(){stop();finished=false;active=true;started=performance.now();if(settings.seconds)clock=setInterval(tick,100);}
 function tick(){if(!active)return;const node=root.querySelector('[data-difficulty-hud] .small-note');if(node)node.textContent='남은 '+Math.max(0,Math.ceil(settings.seconds-(performance.now()-started)/1000))+'초';if(performance.now()-started>=settings.seconds*1000)result('시간이 끝났어요',settings.seconds+'초 도전을 마쳤습니다. 새로 시작하거나 난이도를 바꿔 보세요.');}
 function hud(){const box=el('div',{class:'universal-hud'},el('strong',{},difficulties[difficulty].label),msg(finished?'게임 종료':settings.seconds?'남은 '+Math.max(0,Math.ceil(settings.seconds-(performance.now()-started)/1000))+'초':id==='tap-target'?'게임판에서 30초 측정':'시간 제한 없음','small-note'),btn('난이도 바꾸기',intro,'button secondary'));box.setAttribute('data-difficulty-hud','');return box;}
 function result(title,detail){finish();api.result(title,detail+' · '+difficulties[difficulty].label,launch);root.querySelector('.actions')?.append(btn('난이도 바꾸기',intro,'button secondary'));}
 function intro(){stop();rankCancel();finished=false;settings=gameSettings(id,difficulty);const group=el('fieldset',{class:'difficulty-picker'},el('legend',{},'난이도 선택'));for(const [key,d]of Object.entries(difficulties)){const b=btn(d.label,()=>{difficulty=key;intro();},'difficulty-option');b.dataset.difficulty=key;b.setAttribute('aria-pressed',String(key===difficulty));group.append(b);}replace(el('h2',{},'어떤 난이도로 해볼까요?'),group,msg(settings.description,'difficulty-description'),btn(difficulties[difficulty].label+' · 게임 시작',launch),msg('어려움에서는 게임에 따라 제한시간이 있고, 풀이·되돌리기 도움을 사용할 수 없습니다.','small-note'));if(id==='number-rush')rankSelect(numberRankKey(difficulty));api.onReset(intro);}
 function launch(){stop();finished=false;settings=gameSettings(id,difficulty);active=true;started=performance.now();
  const wrapped={...api,difficulty,settings,skipIntro:true,restart:launch,complete:finish,resetClock,onReset:()=>{},
   btn:(text,fn,cls)=>{const b=btn(text,fn,cls);if(difficulty==='hard'&&/되돌리|한 칸 힌트|정답 보기|길 힌트/.test(text))b.disabled=true;return b;},
   el:(tag,attrs,...children)=>{if(difficulty==='hard'&&tag==='details'&&/힌트|풀이|완성 모양/.test(children[0]?.textContent||''))return msg('어려움에서는 이 풀이 도움을 사용하지 않습니다.','small-note');return el(tag,attrs,...children);},
   replace:(...nodes)=>replace(hud(),...nodes),result};
  try{run(wrapped);}catch(error){stop();throw error;}api.onReset(intro);
  if(settings.seconds&&active)clock=setInterval(tick,100);
 }
 intro();return true;
}

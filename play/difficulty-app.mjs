import {gameSettings} from './difficulty-catalog.mjs';
import {difficulties} from './level-rules.mjs';
import {rankCancel,rankSelect} from './leaderboard-client.mjs';
import {numberRankKey} from './number-difficulty.mjs';
import {gameSession,difficultyFromSearch} from './game-session.mjs';
export function mountGameDifficulty(id,api,run){
 let difficulty=difficultyFromSearch(location.search),clock=null,timedOut=false,settings=gameSettings(id,difficulty),session=gameSession(settings.seconds);
 const{root,el,btn,msg,replace}=api,events=['click','submit','keydown'];
 const removeGuard=()=>events.forEach(type=>root.removeEventListener(type,guard,true));
 function stop(){clearInterval(clock);clock=null;session.stop();removeGuard();}
 function updateClock(){const node=root.querySelector('[data-difficulty-hud] .small-note'),text=session.done?'게임 종료':settings.seconds?'남은 '+session.remaining+'초':id==='tap-target'?'게임판에서 30초 측정':'시간 제한 없음';if(node&&node.textContent!==text)node.textContent=text;}
 function complete(done=true){if(timedOut)return;if(session.expired){expire();return;}session.complete(done);updateClock();}
 function resetClock(){session.start();updateClock();}
 function expire(){if(timedOut)return;timedOut=true;result('시간이 끝났어요',settings.seconds+'초 도전을 마쳤습니다. 새로 시작하거나 난이도를 바꿔 보세요.');}
 function guard(event){if(session.expired){event.preventDefault();event.stopImmediatePropagation();expire();}}
 function tick(){if(session.expired)expire();else if(session.running)updateClock();}
 function hud(){const box=el('div',{class:'universal-hud'},el('strong',{},difficulties[difficulty].label),msg('','small-note'),btn('난이도 바꾸기',intro,'button secondary'));box.setAttribute('data-difficulty-hud','');return box;}
 function result(title,detail){session.complete();clearInterval(clock);clock=null;removeGuard();api.result(title,detail+' · '+difficulties[difficulty].label,launch);root.scrollIntoView({block:'start',behavior:'instant'});root.querySelector('.actions')?.append(btn('난이도 바꾸기',intro,'button secondary'));}
 function intro(){stop();rankCancel();settings=gameSettings(id,difficulty);const group=el('fieldset',{class:'difficulty-picker'},el('legend',{},'난이도 선택'));for(const[key,d]of Object.entries(difficulties)){const b=btn(d.label,()=>{difficulty=key;const url=new URL(location.href);if(key==='normal')url.searchParams.delete('difficulty');else url.searchParams.set('difficulty',key);history.replaceState(null,'',url.pathname+url.search+url.hash);intro();},'difficulty-option');b.dataset.difficulty=key;b.setAttribute('aria-pressed',String(key===difficulty));group.append(b);}replace(el('h2',{},'어떤 난이도로 해볼까요?'),group,msg(settings.description,'difficulty-description'),btn(difficulties[difficulty].label+' · 게임 시작',launch),settings.seconds?msg('제한 시간 '+settings.seconds+'초 · 다른 화면에서도 시간이 흐릅니다.','small-note'):null);if(id==='number-rush')rankSelect(numberRankKey(difficulty));api.onReset(intro);}
 function launch(){stop();timedOut=false;settings=gameSettings(id,difficulty);session=gameSession(settings.seconds);session.start();
  let opening=true;
  const wrapped={...api,difficulty,settings,roundSeed:crypto.randomUUID(),skipIntro:true,restart:launch,complete,resetClock,onReset:()=>{},setCleanup:fn=>{if(timedOut)fn();else api.setCleanup(fn);},
   btn:(text,fn,cls)=>{const b=btn(text,fn,cls);if(difficulty==='hard'&&/되돌리|한 칸 힌트|정답 보기|길 힌트/.test(text)){b.disabled=true;b.title='어려움에서는 이 도움을 사용할 수 없습니다.';}return b;},
   el:(tag,attrs,...children)=>{if(difficulty==='hard'&&tag==='details'&&/힌트|풀이|완성 모양/.test(children[0]?.textContent||''))return msg('어려움에서는 이 풀이 도움을 사용하지 않습니다.','small-note');return el(tag,attrs,...children);},
   replace:(...nodes)=>{if(timedOut)return;if(session.expired){expire();return;}replace(hud(),...nodes);updateClock();if(opening){opening=false;root.scrollIntoView({block:"start",behavior:"instant"});}},result};
  try{run(wrapped);}catch(error){stop();throw error;}api.onReset(intro);
  if(settings.seconds&&session.running){events.forEach(type=>root.addEventListener(type,guard,true));clock=setInterval(tick,100);}
 }
 intro();return true;
}

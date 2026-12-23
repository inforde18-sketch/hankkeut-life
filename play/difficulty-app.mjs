import {isRun} from './run-core.mjs';
import {duelHelp} from './duel.mjs';
import {firstStep} from './first-play.mjs';
import {islandRank,islandRankKey} from './island-rank.mjs';
import {instantDifficulty} from './social-games.mjs';
import {countRun,playingInput} from './play-count.mjs';
import {isMission} from './missions.mjs';
import {gameSettings} from './difficulty-catalog.mjs';
import {difficulties} from './level-rules.mjs';
import {rankCancel,rankSelect} from './leaderboard-client.mjs';
import {numberRankKey} from './number-difficulty.mjs';
import {gameSession,entryDifficulty} from './game-session.mjs';
export function mountGameDifficulty(id,api,run){
 const duel=api.duel,race=isRun(id);
 let count=countRun(id);
 const config=key=>{
  const current=gameSettings(id,key);
  if(!duel?.incoming||duel.version>=3)return current;
  const old={'peg-jump':'기존 구슬 배치','word-ladder':'기존 단어 쌍','double-tiles':'기존 합치기 목표','maze-path':'기존 미로 배치','pour-colors':'기존 색 물병 배치','make-twentyfour':'기존 24 문제','arithmetic-pick':'기존 계산 문제','pattern-next':'기존 수열 문제'};
  if(old[id])current.description=old[id];
  if(id==='double-tiles'&&key==='hard')current.seconds=240;
  return current;
 };
 let difficulty=duel?.incoming?.d||(race?'sprint':entryDifficulty(location.search)),clock=null,timedOut=false,settings=config(difficulty),session=gameSession(settings.seconds);
 const{root,el,btn,msg,replace}=api,events=['click','submit','keydown','input','change'];
 const waitForInput=()=>settings.seconds>0&&id!=='reaction-signal'&&(!duel?.active||duel.version>=4);
 const removeGuard=()=>events.forEach(type=>root.removeEventListener(type,guard,true));
 function stop(){clearInterval(clock);clock=null;session.stop();removeGuard();}
 function updateClock(){const node=root.querySelector('[data-difficulty-hud] .small-note'),text=session.done?'게임 종료':settings.seconds?(!session.running&&waitForInput()?'첫 조작부터 '+settings.seconds+'초':'남은 '+session.remaining+'초'):id==='tap-target'?'게임판에서 30초 측정':'시간 제한 없음';if(node&&node.textContent!==text)node.textContent=text;}
 function complete(done=true){if(timedOut)return;if(session.expired){expire();return;}session.complete(done);updateClock();}
 function resetClock(){count=countRun(id);if(waitForInput())session.stop();else session.start();updateClock();}
 function expire(){if(timedOut)return;timedOut=true;result('시간이 끝났어요',settings.seconds+'초 도전을 마쳤습니다. 새로 시작하거나 난이도를 바꿔 보세요.');}
 function guard(event){
  if(session.expired){event.preventDefault();event.stopImmediatePropagation();expire();return;}
  if(!session.done&&playingInput(event))count();
   if(session.running||session.done||!waitForInput())return;
  const target=event.target;
  if(target.closest('[data-difficulty-hud],summary,a,button:disabled,[data-nonplay]'))return;
  if(event.type==='keydown'&&!/^Arrow(Up|Down|Left|Right)$/.test(event.key))return;
  if(event.type==='keydown'&&target.closest('input,textarea,select'))return;
  if(event.type==='click'&&!target.closest('button,[role=button],select,input[type=checkbox],input[type=radio]'))return;
  session.start();duel?.startClock();updateClock();
 }
 function tick(){if(session.expired)expire();else if(session.running)updateClock();}
 function hud(){
  if(race)return duel?.active?el('div',{class:'universal-hud'},el('strong',{},'친구 대결'),btn('대결 중단',intro,'button secondary')):null;
  const box=el('div',{class:'universal-hud'},el('strong',{},(duel?.active?'대결 · ':'')+difficulties[difficulty].label),msg('','small-note'),btn(duel?.active?'대결 중단':'난이도 바꾸기',intro,'button secondary'));box.setAttribute('data-difficulty-hud','');return box;}
 function result(title,detail){session.complete();clearInterval(clock);clock=null;removeGuard();api.result(title,race?detail:detail+' · '+difficulties[difficulty].label,launch);root.scrollIntoView({block:'start',behavior:'instant'});if(duel?.active)duel.finish(()=>launch(true),intro,timedOut);
 else{const actions=root.querySelector('.actions');if(!race)actions?.append(btn('난이도 바꾸기',intro,'button secondary'));if(duel)actions?.append(btn('친구 대결 시작',()=>launch(true),'button secondary'));}}
 function intro(){stop();rankCancel();settings=config(difficulty);
 if(islandRank(id))rankSelect(islandRankKey(id,difficulty));
 const invite=duel?.invitation(difficulty,launch);
 if(duel?.incoming){replace(invite,(isMission(id)||Object.hasOwn(duelHelp,id))?null:msg(settings.description+(settings.seconds?' · 제한 '+settings.seconds+'초':''),'small-note'));api.onReset(intro);return;}
 if(race){
  replace(el('h2',{class:'start-heading'},settings.description),msg(firstStep[id],'start-tip'),
   btn('게임 시작',launch),api.quickRules(),invite);
  api.onReset(intro);return;
 }
 const group=el('fieldset',{class:'difficulty-picker'},el('legend',{},'난이도 선택'));for(const[key,d]of Object.entries(difficulties)){const b=btn(d.label,()=>{difficulty=key;const url=new URL(location.href);url.searchParams.delete('play');url.searchParams.set('difficulty',key);history.replaceState(null,'',url.pathname+url.search+url.hash);intro();},'difficulty-option');b.dataset.difficulty=key;b.setAttribute('aria-pressed',String(key===difficulty));group.append(b);}replace(el('h2',{class:'start-heading'},'난이도 선택'),group,msg(settings.description,'difficulty-description'),btn(difficulties[difficulty].label+' · 게임 시작',launch),settings.seconds?msg((id==='reaction-signal'?'신호 대기부터 ':'첫 조작부터 ')+settings.seconds+'초 · 이후에는 다른 화면에서도 시간이 흐릅니다.','small-note'):null,msg(firstStep[id],'start-tip'),api.quickRules(),invite);if(id==='number-rush')rankSelect(numberRankKey(difficulty));api.onReset(intro);}
 function launch(friend=false){stop();count=countRun(id);timedOut=false;
  const paired=friend===true&&!!duel;
  if(paired){rankCancel();duel.begin(difficulty);}else duel?.clear();
  const restart=()=>launch(paired);settings=config(difficulty);if(paired&&isMission(id))settings.seconds=0;session=gameSession(settings.seconds);if(!waitForInput())session.start();
  let opening=true;
  const wrapped={...api,countPlay:()=>count(),difficulty,settings,roundSeed:paired?duel.seed:crypto.randomUUID(),skipIntro:true,restart,complete,resetClock,onReset:()=>{},setCleanup:fn=>{if(timedOut)fn();else api.setCleanup(fn);},
   btn:(text,fn,cls)=>{const b=btn(text,fn,cls);
    if(/^(새 배치|새 판|새 미로|다른 문제|다시 시작|처음 배치로|난이도 바꾸기|컴퓨터 대전|같은 기기 2인으로|한 수 되돌리기|한 조각 되돌리기|조각 다시 놓기)$/.test(text))b.dataset.nonplay='';
    if(paired&&['같은 기기 2인으로','새 판','다른 문제','새 미로','새 배치'].includes(text)){b.hidden=true;b.disabled=true;}
    if(difficulty==='hard'&&/되돌리|한 칸 힌트|정답 보기|길 힌트/.test(text)){b.disabled=true;b.hidden=true;}return b;},
   el:(tag,attrs,...children)=>{if((difficulty==='hard'||paired)&&tag==='details'&&/힌트|풀이|완성 모양/.test(children[0]?.textContent||''))return msg(paired?'대결이 끝난 뒤 풀이를 확인해 보세요.':'어려움에서는 이 풀이 도움을 사용하지 않습니다.','small-note');return el(tag,attrs,...children);},
   replace:(...nodes)=>{if(timedOut)return;if(session.expired){expire();return;}if(paired&&session.done){const status=nodes.find(n=>n?.getAttribute?.('role')==='status');result('대결 종료',status?.textContent||'게임을 마쳤어요.');return;}
   const ended=session.done&&!paired;
   const summary=ended&&nodes.find(node=>node?.matches?.('.game-status'));
   if(summary)summary.classList.add('final-status');
   replace(hud(),...nodes,summary?btn('다시 도전',restart,'button round-restart'):null,ended?api.nextGame():null);updateClock();if(opening){opening=false;root.scrollIntoView({block:"start",behavior:"instant"});}},result};
  try{run(wrapped);}catch(error){stop();throw error;}api.onReset(intro);
  if(!session.done){events.forEach(type=>root.addEventListener(type,guard,true));if(settings.seconds)clock=setInterval(tick,100);}
 }
 if(!duel?.incoming && !location.hash && !settings.seconds && instantDifficulty(id,location.search)){
  launch();
 }else intro();
 return true;
}

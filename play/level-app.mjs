import {countRun} from './play-count.mjs';
import {duelColor,duelMemory} from './duel.mjs';
import {difficultyFromSearch} from './game-session.mjs';
import {LEVEL_LIMIT_MS,LEVEL_STEP_LIMITS,levelGames,difficulties,rankKeyFor,colorLevel,memoryLevel,warehouseLevel} from './level-rules.mjs';
import {warehouseMove,warehouseSolved} from './more-core.mjs';
import {rankStart,rankActivate,rankFinish,rankCancel,rankSelect} from './leaderboard-client.mjs';
export function mountLevel(id,api,initialDifficulty=difficultyFromSearch(location.search)){
 if(!Object.hasOwn(levelGames,id))return false;
 const {root,el,btn,msg,status,replace,result,setCleanup}=api,meta=levelGames[id];
 const duel=api.duel;
 let difficulty=duel.incoming?.d||(Object.hasOwn(difficulties,initialDifficulty)?initialDifficulty:'normal');
 let count=countRun(id);
 let active=false,started=null,seed='',cleared=0,errors=0,attempt=0,steps=[],clock=null,previewTimer=null,selected=new Set(),state=null,phase='',feedback='';
 const heading=text=>el('h2',{},text),remaining=()=>started===null?60:Math.max(0,Math.ceil((LEVEL_LIMIT_MS-(performance.now()-started))/1000));
 function dispose(){clearInterval(clock);clearTimeout(previewTimer);document.removeEventListener('visibilitychange',visibility);document.removeEventListener('keydown',keys);}
 function visibility(){if(document.hidden&&active){active=false;dispose();rankCancel();replace(heading('도전을 중단했어요'),msg('다른 화면으로 이동했습니다. 새 60초 도전으로 다시 시작해 주세요.'),btn('다시 시작',()=>begin(duel.active)));}}
 function keys(event){if(id!=='box-pusher'||!active||!root.contains(document.activeElement)||document.activeElement?.tagName==='INPUT')return;const d={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[event.key];if(d===undefined)return;event.preventDefault();move(d);root.querySelector('[data-level-board]')?.focus({preventScroll:true});}
 function configure(){dispose();if(!active)return;if(started!==null)clock=setInterval(()=>{const target=root.querySelector('[data-level-clock]');if(target){const sec=remaining();if(target.textContent!==sec+'초')target.textContent=sec+'초';target.classList.toggle('clock-low',sec<=10);}if(performance.now()-started>=LEVEL_LIMIT_MS)finish();},80);document.addEventListener('visibilitychange',visibility);document.addEventListener('keydown',keys);setCleanup(dispose);}
 function shell(...nodes){const hud=el('div',{class:'level-hud'},el('div',{},msg(started===null?'시작 전':'남은 시간','small-note'),el('strong',{'data-level-clock':''},remaining()+'초')),el('div',{},msg('완료한 최고 레벨','small-note'),el('strong',{},'Lv. '+cleared)));replace(hud,heading((duel.active?'대결 · ':'')+meta.name+' · '+difficulties[difficulty].label+' · 레벨 '+(cleared+1)),...nodes);configure();}
 function startClock(){
  if(!active||started!==null)return;
  started=performance.now();
  const label=root.querySelector('.level-hud .small-note');if(label)label.textContent='남은 시간';if(duel.active)duel.startClock();else rankActivate();
  configure();
 }
 function add(step){if(!active)return false;const first=started===null;if(first)startClock();const at=first?0:Math.floor(performance.now()-started);if(at>=LEVEL_LIMIT_MS){finish();return false;}if(steps.length>=LEVEL_STEP_LIMITS[id]){root.querySelector('[role=status]').textContent='입력 한도에 도달했습니다. 시간이 끝나면 현재 기록을 등록합니다.';return false;}if(steps.length&&at-steps.at(-1).at<20)return false;count();steps.push({...step,at});return true;}
 function finish(){if(!active)return;active=false;dispose();if(duel.active){duel.measure(cleared,errors);result('60초 대결 종료',difficulties[difficulty].label+' · 완료한 레벨 기준',()=>begin(true));duel.finish(()=>begin(true),resetIntro);return;}
 const proof={version:1,steps:[...steps]};result('최고 완료 레벨 '+cleared,difficulties[difficulty].label+' · 60초 도전 · 실수 '+errors+'회 · 진행 중인 레벨은 기록에 포함하지 않습니다.',begin);api.personalBest(difficulty,cleared);root.querySelector('.actions')?.append(btn('난이도 바꾸기',resetIntro,'button secondary'),btn('친구 대결 시작',()=>begin(true),'button secondary'));const buttons=[...root.querySelectorAll('button'),document.querySelector('[data-reset]')].filter(Boolean);buttons.forEach(b=>b.disabled=true);rankFinish(proof).finally(()=>buttons.forEach(b=>{if(b.isConnected)b.disabled=false;}));}
 async function begin(friend=false){active=false;dispose();const paired=friend===true;if(paired){rankCancel();duel.begin(difficulty);}else duel.clear();const session=paired?null:await rankStart(rankKeyFor(id,difficulty));if(session?.cancelled||session?.blocked)return;count=countRun(id);seed=paired?duel.seed:(session?.seed||crypto.randomUUID());cleared=0;errors=0;attempt=0;steps=[];feedback='';started=paired&&duel.version<4?performance.now():null;active=true;state=id==='box-pusher'?warehouseLevel(seed,1,difficulty):null;draw();root.scrollIntoView({block:'start',behavior:'instant'});}
 function draw(){if(!active)return;if(id==='color-spot')colors();else if(id==='memory-grid')memory();else warehouse();}
 function colors(){const p=(duel.active?duelColor:colorLevel)(seed,cleared+1,difficulty),board=el('div',{class:'play-grid color-board',style:'--size:'+p.size,'data-size':p.size}),notice=status(started===null?'색이 다른 칸을 누르면 60초가 시작돼요.':'색이 다른 칸 하나를 고르세요.');
  for(let i=0;i<p.size*p.size;i++){const tile=btn('',()=>{if(!add({value:i}))return;if(i===p.target){cleared+=1;duel.mark();draw();}else{errors++;tile.disabled=true;tile.classList.add('miss');notice.textContent='다른 칸을 골라 보세요. 실수 '+errors+'회';}},'tile color-tile');tile.setAttribute('aria-label',(i+1)+'번 칸');tile.style.background='hsl('+p.hue+' 52% '+(i===p.target?48+p.difference:48)+'%)';board.append(tile);}shell(notice,board,msg('맞히면 바로 다음 레벨로 이어집니다.','small-note'));
 }
 function memory(){
  if(started===null){
   shell(status('패턴을 보는 순간부터 60초를 셉니다.'),btn('패턴 보기',()=>{if(active&&started===null){count();startClock();memory();}}));
   return;
  }
  const p=(duel.active?duelMemory:memoryLevel)(seed,cleared+1,attempt,difficulty),board=el('div',{class:'play-grid',style:'--size:'+p.size,'data-size':p.size}),notice=status((feedback?feedback+' · ':'')+'빛나는 '+p.targets.length+'칸을 기억하세요.');selected=new Set();phase='show';
  const check=btn('선택 확인',()=>{if(phase!=='choose'||selected.size!==p.targets.length||!add({selected:[...selected]}))return;phase='done';const correct=[...selected].every(i=>p.targets.includes(i));if(correct){cleared+=1;duel.mark();if(duel.active)attempt=-1;feedback='레벨 '+cleared+' 완료!';}else{errors++;feedback='위치가 달랐어요. 같은 레벨 새 배치입니다.';}attempt++;draw();});check.disabled=true;check.hidden=true;
  for(let i=0;i<p.size*p.size;i++){const tile=btn('',()=>{if(phase!=='choose'||!active)return;if(performance.now()-started>=LEVEL_LIMIT_MS)return finish();if(selected.has(i))selected.delete(i);else if(selected.size<p.targets.length)selected.add(i);tile.classList.toggle('chosen',selected.has(i));tile.setAttribute('aria-pressed',String(selected.has(i)));check.disabled=selected.size!==p.targets.length;notice.textContent=p.targets.length+'칸 중 '+selected.size+'칸 선택 · 실수 '+errors+'회';},'tile memory-tile');tile.setAttribute('aria-label',(i+1)+'번 칸');tile.setAttribute('aria-pressed','false');tile.disabled=true;if(p.targets.includes(i))tile.classList.add('lit');board.append(tile);}
  shell(notice,board,check,msg('모두 맞히면 레벨 상승, 틀리면 같은 레벨의 새 배치로 이어집니다.','small-note'));previewTimer=setTimeout(()=>{if(!active)return;if(performance.now()-started>=LEVEL_LIMIT_MS)return finish();phase='choose';for(const tile of board.children){tile.disabled=false;tile.classList.remove('lit');}check.hidden=false;notice.textContent='기억한 '+p.targets.length+'칸을 선택하세요.';},p.showMs);
 }
 function move(d){if(!active||!add({d}))return;const next=warehouseMove(state,d);if(next)state=next;else errors++;if(warehouseSolved(state)){cleared+=1;duel.mark();state=warehouseLevel(seed,cleared+1,difficulty);}draw();}
 function warehouse(){const board=el('div',{class:'warehouse more-grid',style:'--cols:'+state.w,'data-level-board':'',tabindex:'0','aria-label':'창고 판. 화살표 키로 이동'});
  for(let i=0;i<state.w*state.h;i++){const tile=el('div',{class:'more-cell'+(state.walls.has(i)?' wall':'')+(state.goals.has(i)?' goal':'')+(state.boxes.has(i)?' crate':'')+(state.player===i?' worker':''),'aria-label':(i+1)+'번 칸'},state.walls.has(i)?'':state.player===i?'●':state.boxes.has(i)?'■':state.goals.has(i)?'◎':'');board.append(tile);}
  const controls=el('div',{class:'dpad'},...[[0,'↑ 위'],[3,'← 왼쪽'],[2,'↓ 아래'],[1,'→ 오른쪽']].map(([d,label])=>btn(label,()=>move(d),'button secondary')));shell(status(started===null?'방향 버튼이나 화살표 키를 누르면 60초가 시작돼요.':'■ 상자를 ◎ 목표로 모두 옮기세요. 실수 '+errors+'회'),board,controls,msg('선택한 난이도의 기본 판을 반복하며 좌우·상하 방향은 달라집니다. 판을 건너뛰거나 되돌릴 수 없습니다.','small-note'));
 }

 function resetIntro(){active=false;dispose();rankCancel();mountLevel(id,api,difficulty);}
 function intro(keyboard=false){
  const invite=duel.invitation(difficulty,begin);
  if(duel.incoming){replace(invite);return;}
  const group=el('fieldset',{class:'difficulty-picker'},el('legend',{},'난이도 선택'));
  for(const [key,value]of Object.entries(difficulties)){const b=btn(value.label,event=>{difficulty=key;const url=new URL(location.href);if(key==='normal')url.searchParams.delete('difficulty');else url.searchParams.set('difficulty',key);history.replaceState(null,'',url.pathname+url.search+url.hash);intro(event.detail===0);},'difficulty-option');b.setAttribute('aria-pressed',String(difficulty===key));b.dataset.difficulty=key;group.append(b);}
  const help={
   'color-spot':{easy:'3×3에서 천천히 커집니다. 색 차이가 비교적 뚜렷해요.',normal:'3×3에서 시작해 6×6까지 커지고 색 차이가 줄어듭니다.',hard:'처음부터 4×4입니다. 판이 빨리 커지고 색 차이도 작아요.'},
   'memory-grid':{easy:'처음에는 두 칸을 2.4초 동안 보여줍니다. 칸 수가 천천히 늘어요.',normal:'처음에는 두 칸을 1.8초 동안 보여줍니다. 레벨에 따라 칸 수가 늘어요.',hard:'4×4에서 세 칸을 1.4초 동안 보여주며 시작합니다. 기억할 칸이 더 많아요.'},
   'box-pusher':{easy:'상자 한 개를 목표로 옮깁니다. 기본 판 하나를 방향을 바꿔 반복해요.',normal:'상자 한두 개가 있는 기본 판 3종을 차례로 풉니다.',hard:'더 넓은 판에서 상자 세 개를 옮깁니다. 이동할 공간을 살펴야 해요.'}
  };
  replace(heading('60초 최고 레벨 도전'),msg('게임판에서 첫 조작을 하면 60초가 시작됩니다. 순위는 난이도별로 나눠집니다.'),group,msg(help[id][difficulty],'difficulty-description'),btn(difficulties[difficulty].label+' · 60초 도전 시작',begin),msg('일반 게임은 선택한 난이도의 순위에 자동 등록합니다. 다른 앱으로 이동하면 중단됩니다.','small-note'),api.quickRules(),invite);
  rankSelect(rankKeyFor(id,difficulty));if(keyboard)root.querySelector('[data-difficulty="'+difficulty+'"]').focus({preventScroll:true});
 }
 intro();api.onReset(resetIntro);return true;
}

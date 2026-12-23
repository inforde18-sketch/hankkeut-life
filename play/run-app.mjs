import {runner,raceControls,distance,stage,tickMs} from './run-core.mjs';
import {painter} from './run-art.mjs';

export function mountRace(api,track,{begin,log,finish}){
 const {el,replace,btn}=api;
 const s=runner(track),{roof}=track;
 const item=roof?'별':'번개',bestKey='pico-record-'+api.settings.id+'-'+api.difficulty;
 let best=0;
 try{best=Number(sessionStorage.getItem(bestKey))||0;}catch{}
 const meter=el('strong',{}),lives=el('span',{class:'race-hearts'}),items=el('b',{});
 const level=el('span',{class:'race-level'});
 const hud=el('div',{class:'race-telemetry'},meter,level,items,lives);
 const canvas=el('canvas',{'aria-label':roof?'지붕과 굴뚝을 넘는 고양이':'세 차선의 자동차와 번개'});
 const draw=painter(canvas,roof);
 const start=btn('출발',launch,'race-start');
 const ctl=el('div',{class:'race-pads'});
 const pause=btn('일시정지',toggle,'race-pause');
 pause.dataset.nonplay='';pause.disabled=true;
 const help=el('span',{},roof?'화면 터치 또는 스페이스로 2단 점프':'화면 양쪽을 누르거나 좌우로 밀기');
 const field=el('div',{class:'race-view'},canvas,start);
 const note=el('div',{class:'race-note'},help,pause);
 const name=el('div',{class:'race-caption'},el('strong',{},roof?'노을 지붕 달리기':'네온 고속도로'),
   el('span',{},best?'이 탭 최고 '+best+' m':'목표 · 가장 멀리 달리기'));
 const panel=el('div',{class:'race-machine '+(roof?'sunset':'neon')},name,hud,field,ctl,note);
 const controls=raceControls(s);
 let live=false,paused=false,closed=false,frame,last=0,buffer=0,touch=null;
 function set(node,value){if(node.textContent!==value)node.textContent=value;}
 function paint(){
  set(meter,distance(s)+' m');
  const n=stage(s.t);
  if(level.dataset.n!==String(n)){
   level.dataset.n=n;level.textContent='Lv. '+n;
  }
  level.classList.toggle('shift',n>1&&s.t%500<60);
  set(items,(roof?'★ ':'ϟ ')+s.items);
  if(lives.textContent.length!==s.hearts){
   lives.textContent='♥'.repeat(s.hearts);
   lives.setAttribute('aria-label','남은 하트 '+s.hearts+'개');
  }
  draw(s);
 }
 function end(){
  live=false;
  log(-s.t);
  const meters=distance(s);
  const reason=roof?(track.events[s.next].gap?'지붕 사이로 떨어졌어요':'굴뚝에 부딪혔어요'):
   ['왼쪽','가운데','오른쪽'][s.lane]+' 차선에서 앞차와 부딪혔어요';
  if(!api.duel.active&&meters>best){
   try{sessionStorage.setItem(bestKey,String(meters));}catch{}
  }
  finish(meters,meters+' m 달렸어요!','Lv. '+stage(s.t)+' · '+item+' '+s.items+'개'+
   (!api.duel.active&&meters>best&&best?' · 이 탭 신기록!':'')+' · '+reason,s.items);
 }
 function loop(now){
  if(closed||paused||!live)return;
  buffer+=Math.min(150,Math.max(0,now-last));last=now;
  if(buffer>=tickMs){
   while(buffer>=tickMs&&s.hearts){
    const action=controls.step();
    if(action)log(s.t*action);
    buffer-=tickMs;
   }
   paint();
   if(!s.hearts){end();return;}
  }
  frame=requestAnimationFrame(loop);
 }
 function launch(){
  if(closed||live&&!paused)return;
  if(!live){api.countPlay();begin();live=true;}
  paused=false;for(const pad of ctl.children)pad.disabled=false;
  start.hidden=true;pause.disabled=false;pause.textContent='일시정지';
  fit();last=performance.now();frame=requestAnimationFrame(loop);
 }
 function toggle(){
  if(!live||closed)return;
  if(paused){launch();return;}
  cancelAnimationFrame(frame);paused=true;controls.clear();touch=null;
  for(const pad of ctl.children)pad.disabled=true;
  start.hidden=false;start.textContent='계속 달리기';pause.textContent='계속하기';fit();
 }
 function move(dir){
  if(closed||paused)return;
  if(!live)launch();else fit();
  controls.push(dir);
 }
 function control(label,dir){
  const pad=btn(label,e=>{if(!e.detail)move(dir);},'race-pad');
  pad.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();move(dir);}});
  return pad;
 }
 if(roof)ctl.append(control('↑ 점프',1));
 else ctl.append(control('← 왼쪽',-1),control('오른쪽 →',1));
 canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  if(paused||closed)return;
  if(roof){move(1);return;}
  touch=e.clientX;canvas.setPointerCapture(e.pointerId);
 });
 function swipe(e){
  if(touch===null||!e.isPrimary)return;
  if(Math.abs(e.clientX-touch)>20){
   move(e.clientX>touch?1:-1);touch=null;
  }else if(e.type==='pointerup'){
   const rect=canvas.getBoundingClientRect();
   move(e.clientX>rect.left+rect.width/2?1:-1);touch=null;
  }
 }
 canvas.addEventListener('pointermove',swipe);
 canvas.addEventListener('pointerup',swipe);
 canvas.addEventListener('pointercancel',()=>touch=null);
 function key(e){
  if(e.altKey||e.ctrlKey||e.metaKey||e.target.closest('input,textarea,select,[contenteditable]'))return;
  const dir=roof?(['Space','ArrowUp'].includes(e.code)?1:0):e.code==='ArrowLeft'?-1:e.code==='ArrowRight'?1:0;
  if(!dir&&e.code!=='KeyP'&&e.code!=='Space')return;
  if(e.code==='Space'&&e.target.closest('button,a')&&(!panel.contains(e.target)||e.target===pause))return;
  e.preventDefault();if(e.repeat)return;
  if(paused){if(!dir||e.code==='Space')launch();return;}
  if(dir)move(dir);
  else if(live)toggle();
  else if(e.code==='Space')launch();
 }
 const background=()=>{if(live&&!paused)toggle();};
 // Turning the phone moves the pads. Freeze the run until the player resumes.
 // A browser bar expanding within the same orientation must not pause a run.
 let width=window.innerWidth,landscape=width>window.innerHeight;
 function resize(){
  const next=window.innerWidth>window.innerHeight;
  if(width===window.innerWidth&&next===landscape)return;
  width=window.innerWidth;
  if(next!==landscape){
   landscape=next;
   if(live&&!paused){toggle();return;}
  }
  fit();
 }
 function fit(){
  if(closed||!panel.isConnected)return;
  const bounds=panel.getBoundingClientRect();
  if(bounds.bottom>window.innerHeight-8||bounds.top<parseFloat(getComputedStyle(panel).scrollMarginTop)-3)
   panel.scrollIntoView({block:'center',behavior:'instant'});
 }
 replace(panel);paint();fit();
 window.addEventListener('resize',resize);
 document.addEventListener('keydown',key);
 document.addEventListener('visibilitychange',background);
 window.addEventListener('blur',background);
 api.setCleanup(()=>{
  closed=true;cancelAnimationFrame(frame);
  window.removeEventListener('resize',resize);
  document.removeEventListener('keydown',key);
  document.removeEventListener('visibilitychange',background);
  window.removeEventListener('blur',background);
 });
}

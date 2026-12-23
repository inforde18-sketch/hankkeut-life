import {mountRace} from './run-app.mjs';
import {islandRankKey,shotPause,stepLimit} from './island-rank.mjs';
import {rankStart,rankActivate,rankFinish,rankSelect} from './leaderboard-client.mjs';
import {fresh} from './replay.mjs';
import {islandRound,opening,shot,positionAt,coverage} from './island-core.mjs';

export async function mountIsland(id,api){
 const {el,btn,status,replace,settings,duel,result}=api;
 const level=settings.index;
 const solo=!duel.active;
 const key=islandRankKey(id,api.difficulty);
 if(solo)rankSelect(key);
 const session=solo?await rankStart(key):null;
 if(session?.cancelled||session?.blocked)return;
 const puzzle=solo?islandRound(id,level,session.seed):
  fresh(id+':'+level,seed=>islandRound(id,level,seed),r=>opening(id,r));
 const steps=[];
 function log(value){
  if(session?.runId&&steps.length<=stepLimit)steps.push(value);
 }
 const panel=el('div',{class:'isle'}),info=status(''),meter=el('strong',{class:'isle-meter'});
 const head=el('div',{class:'isle-head'},meter);
 const field=el('div',{class:'isle-field'}),controls=el('div',{class:'isle-actions'});
 panel.append(head,field,info,controls);
 let begun=false,frame=0,timer=0,closed=false;
 function begin(){
  if(begun)return;
  begun=true;duel.startClock();if(session?.runId)rankActivate();
 }
 function finish(score,title,detail,errors=0){
  if(closed)return;
  duel.measure(score,errors);
  result(title,detail);
  if(session?.runId){
   const buttons=[...api.root.querySelectorAll('button:enabled')];
   buttons.forEach(b=>b.disabled=true);
   rankFinish({version:1,steps}).finally(()=>buttons.forEach(b=>{if(b.isConnected)b.disabled=false;}));
  }
 }
 if(puzzle.events)return mountRace(api,puzzle,{begin,log,finish});
 const totalText=(i,n,name)=>name+' '+(i+1)+' / '+n;
 const action=(label,fn)=>btn(label,fn,'button');
 const track=el('span',{class:'isle-track'});
 head.append(track);
 if(id==='star-shutter'){
  let i=0,zero=null,visibleMs=0,position=0,score=0,misses=0,ready=false;
  const strip=el('div',{class:'shot-film'}),sky=el('div',{class:'shot-sky'}),
   lane=el('div',{class:'shot-lane'}),target=el('div',{class:'shot-target'}),
   star=el('span',{class:'shot-star','aria-hidden':'true'},'★');
  lane.append(target,star);sky.append(lane);field.append(sky,strip);
  const photos=puzzle.map((_,j)=>el('span',{},String(j+1)));
  strip.append(...photos);
  function positionStar(){
   star.style.left=(position*100)+'%';
  }
  function stage(){
   const p=puzzle[i];zero=null;ready=false;
   meter.textContent=totalText(i,5,'촬영');track.textContent=score+'점';
   target.style.left=(p.center-p.radius)*100+'%';target.style.width=p.radius*200+'%';
   position=p.reverse?1:0;positionStar();
   photos[i].className='shot-now';
  }
  function move(now){
   if(closed)return;
   if(zero===null)zero=now;
   visibleMs=Math.max(0,Math.round(now-zero));
   position=positionAt(visibleMs,puzzle[i]);positionStar();ready=true;
   frame=requestAnimationFrame(move);
  }
  stage();info.textContent='노란 틀 중앙에 별이 오면 촬영하세요.';
  const shutter=action('별 출발',()=>{
   if(!begun){
    begin();shutter.textContent='촬영';frame=requestAnimationFrame(move);return;
   }
   if(!ready)return;
   ready=false;cancelAnimationFrame(frame);
   log(visibleMs);
   const points=shot(position,puzzle[i]);
   score+=points;if(!points)misses++;
   photos[i].className=points?'shot-hit':'shot-miss';photos[i].textContent=points+'점';
   track.textContent=score+'점';
   info.textContent=points?'이번 사진 '+points+'점!':'틀을 벗어났어요. 다음엔 가운데를 노려요.';
   i++;shutter.disabled=true;
   timer=setTimeout(()=>{
    if(i===5)return finish(score,'유성 사진 5장 완성',score+' / 500점 · 프레임 안 '+(5-misses)+'장 · 최고 '+Math.max(...photos.map(p=>parseInt(p.textContent)))+'점',misses);
    stage();shutter.disabled=false;frame=requestAnimationFrame(move);
   },shotPause);
  });
  controls.append(shutter);
 }else if(id==='firefly-mail'){
  const {n,paths,interval}=puzzle;
  let round=0,pos=0,miss=0,replays=0,showing=false,active=false;
  const pads=el('div',{class:'mail-houses',style:'--cols:'+(n===4?2:3)});
  const keys=Array.from({length:n},(_,i)=>{
   const key=btn(String(i+1),()=>pick(i),'mail-house');
   key.setAttribute('aria-label',(i+1)+'번 집');key.disabled=true;pads.append(key);return key;
  });
  const replay=action('경로 보기',()=>{
   if(showing)return;
   if(active){replays++;log(-1);}
   begin();showPath();
  });
  const canRepeat=!duel.active&&level<2;
  function caption(){
   meter.textContent=totalText(round,3,'배달');track.textContent='실수 '+miss+'회';
  }
  function showPath(){
   active=false;showing=true;pos=0;caption();
   keys.forEach(k=>{k.disabled=true;k.classList.remove('ok','oops','glow')});
   replay.disabled=true;replay.textContent='경로 확인 중';
   const line=paths[round];
   function signal(j){
    if(j===line.length){
     active=true;showing=false;keys.forEach(k=>k.disabled=false);
     replay.hidden=!canRepeat;replay.disabled=false;replay.textContent='다시 보기';
     info.textContent='첫 집부터 눌러 주세요. 0 / '+line.length;return;
    }
    const key=keys[line[j]];key.classList.add('glow');
    info.textContent=(j+1)+' / '+line.length+' · '+(line[j]+1)+'번 집';
    timer=setTimeout(()=>{key.classList.remove('glow');timer=setTimeout(()=>signal(j+1),140)},interval-140);
   }
   signal(0);
  }
  function pick(i){
   if(!active)return;
   log(i);
   const line=paths[round];
   keys.forEach(k=>k.classList.remove('ok','oops'));
   if(i!==line[pos]){
    keys[i].classList.add('oops');miss++;caption();
    info.textContent='다른 집이에요. '+(pos+1)+'번째를 다시 골라요.';return;
   }
   keys[i].classList.add('ok');pos++;
   info.textContent='맞아요! '+pos+' / '+line.length;
   if(pos<line.length)return;
   if(++round===3)return finish(miss,'밤 배달을 마쳤어요','세 경로 성공 · 실수 '+miss+'회'+(replays?' · 다시 보기 '+replays+'회':''));
   active=false;keys.forEach(k=>k.disabled=true);
   replay.hidden=false;replay.textContent='다음 경로 보기';
   info.textContent=round+'번째 배달 완료! 다음은 '+paths[round].length+'번 방문해요.';
  }
  field.append(pads);controls.append(replay);caption();info.textContent='불이 켜진 순서대로 집을 눌러요.';
 }else if(id==='fruit-scale'){
  let round=0,miss=0,selection=[];
  const basket=el('div',{class:'fruit-basket'}),order=el('div',{class:'fruit-order'});
  field.append(order,basket);
  const check=action('무게 확인',()=>{
   const {k,total}=puzzle[round];if(selection.length!==k)return;
   log([...selection]);
   if(sum()!==total){
    miss++;sync();const gap=total-sum();
    info.textContent=(gap>0?gap+'만큼 부족해요. ': -gap+'만큼 무거워요. ')+'담은 과일을 바꿔 보세요.';return;
   }
   if(++round===3)return finish(miss,'주문 세 건 완성','세 바구니 성공 · 실수 '+miss+'회');
   selection=[];draw();info.textContent='정확해요! 다음 주문을 담아 주세요.';
  });
  function sum(){return selection.reduce((s,j)=>s+puzzle[round].values[j],0);}
  function sync(){
   const {k,total}=puzzle[round];
   meter.textContent=totalText(round,3,'주문');track.textContent='실수 '+miss+'회';
   order.textContent=selection.length+' / '+k+'개  ·  무게 '+sum()+' / '+total;
   check.disabled=selection.length!==k;
   [...basket.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(selection.includes(j))));
   info.textContent=selection.length===k?'무게를 확인하거나 다시 눌러 빼세요.':'과일 '+(k-selection.length)+'개를 더 담으세요.';
  }
  function draw(){
   basket.replaceChildren();
   puzzle[round].values.forEach((v,j)=>{
    const fruit=btn(String(v),()=>{
     begin();
     if(selection.includes(j))selection=selection.filter(k=>k!==j);
     else if(selection.length<puzzle[round].k)selection.push(j);
     else {info.textContent='먼저 담은 과일 하나를 눌러 빼세요.';return;}
     sync();
    },'fruit-piece');
    fruit.setAttribute('aria-label','무게 '+v);basket.append(fruit);
   });
   sync();
  }
  controls.append(check);draw();
 }else{
  const {size,rocks,rays,solution,all}=puzzle;
  let chosen=[],moves=0,hints=0;
  const bay=el('div',{class:'bay-grid',style:'--cols:'+size});
  const tiles=rays.map((ray,i)=>{
   const tile=btn('',()=>toggle(i),'bay-tile');tile.disabled=!ray;bay.append(tile);return tile;
  });
  function update(){
   const lit=coverage(rays,chosen);
   let fog=0;
   tiles.forEach((tile,i)=>{
    const state=rocks.includes(i)?'rock':chosen.includes(i)?'tower':lit&(1<<i)?'light':'fog';
    if(state==='fog')fog++;
    tile.className='bay-tile '+state;
    tile.textContent={rock:'▲',tower:'♜',light:'✦',fog:'≈'}[state];
    tile.setAttribute('aria-label',(Math.floor(i/size)+1)+'행 '+(i%size+1)+'열 '+({rock:'섬',tower:'등대',light:'밝은 바다',fog:'안개'}[state]));
    if(rays[i])tile.setAttribute('aria-pressed',String(state==='tower'));
   });
   meter.textContent='남은 등대 '+(solution.length-chosen.length)+'개';
   track.textContent='안개 '+fog+'칸 · '+moves+'회';
   info.textContent='▲ 섬은 빛을 막아요. ≈ 안개를 전부 밝혀요.';
   if(lit===all)finish(moves,'안개가 모두 걷혔어요','등대 '+solution.length+'개 · '+moves+'회 조작'+(hints?' · 힌트 '+hints+'회':''));
  }
  function toggle(i){
   begin();
   if(chosen.includes(i))chosen=chosen.filter(v=>v!==i);
   else if(chosen.length<solution.length)chosen.push(i);
   else{info.textContent='등대를 하나 눌러 회수한 뒤 옮기세요.';return;}
   log(i);moves++;update();
  }
  if(!duel.active&&level<2)controls.append(btn('한 수 힌트',()=>{
   begin();log(-1);
   const drop=chosen.find(i=>!solution.includes(i));
   const i=drop??solution.find(v=>!chosen.includes(v));
   tiles[i].classList.add('guide-beam');hints++;
   info.textContent=(Math.floor(i/size)+1)+'행 '+(i%size+1)+'열 '+(drop===undefined?'등대를 놓아 보세요.':'등대를 회수하세요.');
  },'button secondary'));
  field.append(bay);update();
 }
 replace(panel);
 api.setCleanup(()=>{closed=true;clearTimeout(timer);cancelAnimationFrame(frame);});
}

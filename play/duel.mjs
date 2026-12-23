import {random,shuffle} from './core.mjs';
import {difficulties,colorLevel} from './level-rules.mjs';

// A page hosts one board. A duel never reads or consumes the ordinary replay bag.
let stream=null,edition=3;
export const legacyDuel=()=>!!stream&&edition<3;
export function resetStream(seed,version=3){edition=version;stream=seed?random('friend-1:'+seed):null;}
export function roll(){return stream?stream():Math.random();}
export function isDuel(){return !!stream;}
export function drawSeed(){return stream?Math.floor(stream()*4294967296).toString(36):crypto.randomUUID();}
export function duelNumbers(seed,d){
 const size={easy:3,normal:4,hard:5}[d],count=size*size;
 return {size,count,board:shuffle(Array.from({length:count},(_,i)=>i+1),random('numbers:'+d+':'+seed))};
}
export function duelColor(seed,level,d){
 const p=colorLevel(seed,level,d);
 const [start,every,top,gap,floor]={easy:[2,5,5,34,12],normal:[3,4,6,27,7],hard:[4,3,7,20,4]}[d];
 const size=Math.min(top,start+Math.floor((level-1)/every));
 return {...p,size,target:Math.floor(random(seed+':tile:'+d+':'+level)()*size*size),
  difference:Math.max(floor,Math.round(gap*Math.pow(.92,level-1)))};
}
export function duelMemory(seed,level,retry,d){
 const [start,every,first,base,min]={easy:[2,3,3,2600,1400],normal:[3,2,3,2000,1000],hard:[4,1,4,1600,800]}[d];
 const count=Math.min(12,start+Math.floor((level-1)/every));
 const size=Math.max(first,Math.ceil(Math.sqrt(count*2)));
 return {size,showMs:Math.max(min,base-(level-1)*60),targets:shuffle([...Array(size*size).keys()],random(seed+':memory:'+d+':'+level+':'+retry)).slice(0,count)};
}
export function snakeMs(d,score,version=2){
 if(version===1)return {easy:320,normal:220,hard:140}[d];
 if(d==='easy')return 350;
 return d==='normal'?Math.max(170,230-10*Math.floor(score/5)):Math.max(105,155-10*Math.floor(score/3));
}
const bookRules=['추천 경로 · 결말 1개','결말 2개','결말 3개'].map(x=>x+' · 다른 결말마다 +2초');
const artRules=[1,2,3].map(n=>'조건에 맞는 그림 찾기 · '+n*2+'장 중 1장 × '+n+'판 · 실수마다 +2초');
export const duelHelp={
 'double-tiles':['대결 목표 128','대결 목표 2048','대결 목표 4096'],
 'knight-path':['대결 10칸','대결 25칸','대결 25칸'],
 'matching-pairs':['4쌍 · 1.5초','6쌍 · 1초','8쌍 · 0.6초'],
 'reaction-signal':['3회 · 2.5초','4회 · 1.5초','5회 · 0.8초'],
 'tap-target':['표적 1.6초','표적 1초','표적 0.6초'],
 'night-library':bookRules,'last-train':bookRules,'room-maker':artRules,'profile-card':artRules,
 'snake-trail':['한 칸 0.35초 고정','0.23초부터 5개마다 가속 · 최단 0.17초','0.155초부터 3개마다 가속 · 최단 0.105초'],
 'number-rush':['3×3 · 1~9','4×4 · 1~16','5×5 · 1~25'],
 'color-spot':['2×2부터 5×5까지','3×3부터 6×6까지','4×4부터 7×7까지'],
 'memory-grid':['처음 2칸 · 2.6초','처음 3칸 · 2초','처음 4칸 · 1.6초'],
 'mine-field':['중앙 한 칸을 열고 시작','중앙 한 칸을 열고 시작','중앙 한 칸을 열고 시작']
};
const metrics={};
function rule(ids,label,unit,more=false,ties=false,cap=999999){
 for(const id of ids.split(' '))metrics[id]={label,unit,more,ties,cap};
}
rule('color-spot memory-grid box-pusher','60초 동안 높은 레벨 달성','레벨',true,true,1500);
rule('number-rush moving-target','짧은 완료 시간','초',false,true,8640000);
rule('reaction-signal','짧은 평균 반응 시간','ms',false,false,2500);
rule('tap-target','30초 동안 맞힌 표적 수','개',true,true,10000);
rule('snake-trail','먹이를 많이 먹은 사람','개',true,false,141);
rule('brick-bounce','깨뜨린 벽돌 수','개',true,false,24);
rule('paddle-rally','상대와의 점수 차','점',true,false,10);
rule('arithmetic-pick pattern-next color-rule initial-quiz','많이 맞힌 사람','문제',true,false,15);
rule('three-in-row four-in-row flip-discs dots-boxes pawn-race last-stone','컴퓨터 상대 승리 > 무승부 > 패배','승패',true,false,2);
rule('peg-jump','남은 구슬이 적은 사람','개',false,false,15);
rule('double-tiles','높은 점수','점',true,false,99999999);
rule('mine-field','많이 연 안전 칸','칸',true,false,64);
rule('daily-lock color-code binary-balance word-pieces','적은 확인 횟수','회');
rule('matching-pairs','적은 짝 확인 횟수','회');
rule('tower-hanoi river-cargo river-team water-jugs pour-colors slide-eight maze-path word-ladder','적은 이동 횟수','회');
rule('pipe-route','적은 회전 횟수','회');
rule('lights-out','적게 누른 사람','회');
rule('night-library last-train room-maker profile-card mini-sudoku typing-line word-search picture-logic make-twentyfour knight-path','짧은 완료 시간','초',false,false,8640000);
rule('roof-dash neon-drive','멀리 달린 사람','m',true,false,99999999);
rule('star-shutter','사진 다섯 장의 총점','점',true,true,500);
rule('fruit-scale firefly-mail','실수 적은 순','회');
rule('beacon-bay','설치와 철거가 적은 순','회');
export const duelIds=Object.keys(metrics);
const decimal=v=>(v/100).toFixed(2);
const raceClock=new Set(['color-spot','memory-grid','box-pusher','snake-trail','brick-bounce','tap-target','mine-field','paddle-rally']);
const collectibles={'roof-dash':'별','neon-drive':'번개'};
const sideScore={...collectibles,'flip-discs':'돌','dots-boxes':'땅','three-in-row':'전술 점수','four-in-row':'전술 점수'};
function clockLabel(id){
 if(collectibles[id])return '';
 if(metrics[id].unit==='초'||id==='reaction-signal')return '';
 return raceClock.has(id)?'마지막 성공':'완료';
}
export function record(id,value,errors,elapsed,last,version){
 const m=metrics[id],aux=m.ties||version>=3&&sideScore[id]?errors:0;
 if(version<3)return [value,aux];
 const use=clockLabel(id)&&!(m.unit==='승패'&&!value)&&!(m.more&&!value&&id!=='star-shutter')&&!(id==='color-code'&&!value);
 const time=use?(raceClock.has(id)?last:elapsed):0;
 return [value,aux,Math.min(8640000,Math.max(0,time))];
}
export function formatRun(id,[n,e,t]){
 const {unit,ties}=metrics[id];
 const detail=t?' · '+clockLabel(id)+' '+decimal(t)+'초':'';
 if(collectibles[id])return n+'m · '+collectibles[id]+' '+e+'개';
 if(unit==='승패')return ['패배','무승부','승리'][n]+(t!==undefined&&sideScore[id]?' · '+sideScore[id]+' '+e:'')+detail;
 if(id==='color-code'&&n===0)return '미해결';
 const value=id==='paddle-rally'?n-5:unit==='초'?decimal(n):n;
 return value+unit+(ties?' · 실수 '+e+'회':'')+detail;
}
export function compare(id,me,them){
 const {more,ties,unit}=metrics[id];
 const a=me[0],b=them[0];
 if(id==='color-code'&&(!a||!b))return a?'나만 해결':b?'친구만 해결':'둘 다 미해결';
 if(a===b){
  if(ties&&me[1]!==them[1])return (me[1]<them[1]?'내 승리':'친구 승리')+' · 실수 '+Math.abs(me[1]-them[1])+'회 차이';
  if(sideScore[id]&&me[1]!==them[1])return (me[1]>them[1]?'내 승리':'친구 승리')+' · '+sideScore[id]+' '+Math.abs(me[1]-them[1])+' 차이';
  if(me[2]&&them[2]&&me[2]!==them[2])return (me[2]<them[2]?'내 승리':'친구 승리')+' · '+clockLabel(id)+' 시간 '+decimal(Math.abs(me[2]-them[2]))+'초 차이';
  return '무승부';
 }
 const delta=Math.abs(a-b),who=(a>b)===more?'내 승리':'친구 승리';
 return unit==='승패'?who:who+' · '+(unit==='초'?decimal(delta):delta)+unit+' 차이';
}
// Detect incomplete or edited links. This checksum is not proof of a public score.
function check(s){let x=17;for(const c of s)x=(Math.imul(x,31)+c.charCodeAt(0))>>>0;return x.toString(36);}
export function encode(id,d,seed,run,prior,version=1){
 const body=[version,d,seed,...run,...(prior||[])].join('.');
 return '#duel='+body+'.'+check(id+'.'+body);
}
export function decode(id,hash){
 if(!Object.hasOwn(metrics,id)||hash.length>130||!hash.startsWith('#duel='))return null;
 const parts=hash.slice(6).split('.'),sum=parts.pop(),[v,d,seed,...raw]=parts;
 const sprint=v==='5'&&!!collectibles[id]&&d==='sprint';
 const previous=['1','3','4'].includes(v)||(v==='2'&&id==='snake-trail');
 if(!sprint&&(!previous||!Object.hasOwn(difficulties,d)))return null;
 const width=v==='3'||v==='4'||sprint?3:2;
 if(sum!==check(id+'.'+parts.join('.'))||!/^[a-f0-9]{16}$/.test(seed)||
  ![width,width*2].includes(raw.length)||!raw.every(n=>/^(0|[1-9]\d{0,7})$/.test(n)))return null;
 const nums=raw.map(Number),m=metrics[id];
 const cap=[m.cap,collectibles[id]&&width===3?9999999:m.ties?99999:width===3&&sideScore[id]?1000:0,8640000];
 if(nums.some((n,i)=>n>cap[i%width]))return null;
 return {...(v==='1'?{}:{version:Number(v)}),d,seed,run:nums.slice(0,width),prior:nums.length===width*2?nums.slice(width):null};
}
export function createDuel(game,api){
 const id=game.id,m=metrics[id];
 if(!m)return null;
 const {el,btn,msg,root}=api;
 window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#duel='))location.reload();});
 let incoming=decode(id,location.hash),active=false,seed,d,started,measured,extra=0,last=0;
 const version=incoming?(incoming.version||1):(collectibles[id]?5:4);
 const modeLabel=key=>key==='sprint'?'하트 3개 · 10초마다 가속':(collectibles[id]?'이전 대결 · ':'')+difficulties[key].label;
 const wrong=location.hash.startsWith('#duel=')&&!incoming;
 const rank=document.querySelector('.rank-auto');
 const ordinary=document.querySelector('[data-share-link]');
 const box=(...children)=>el('div',{class:'duel-box'},...children);
 const note=text=>msg(text,'duel-note');
 const pair=(label,run)=>el('div',{class:'duel-line'},el('span',{},label),el('b',{},formatRun(id,run)));
 const rules=key=>[id==='snake-trail'&&version===1?'기존 대결 · 한 칸 '+snakeMs(key,0,1)/1000+'초 고정':duelHelp[id]?.[['easy','normal','hard'].indexOf(key)],m.label,m.ties?'동점이면 실수 적은 순':'',version>=3&&sideScore[id]?sideScore[id]+(sideScore[id]==='전술 점수'?' 높은 순':' 많은 순'):'',version>=3&&clockLabel(id)?'동률이면 '+clockLabel(id)+' 시간이 짧은 순':'',version<3?'기존 링크 규칙 적용':''].filter(Boolean).join(' · ');
 const clear=()=>{
  active=false;resetStream(null);
  if(rank)rank.hidden=!!incoming;
  if(ordinary)ordinary.hidden=!!incoming; 
  const output=document.querySelector('[data-share-output]');
  if(output){output.hidden=true;output.value='';}
  const status=document.querySelector('[data-share-status]');if(status)status.textContent='';
 };
 const leave=()=>{
  incoming=null;history.replaceState(null,'',location.pathname+location.search);
  clear();location.reload();
 };
 function invitation(key,launch){
  clear();
  if(incoming){
   const {prior,run,d}=incoming;
   const head=prior?compare(id,prior,run).replace('내 승리','첫 기록 승리').replace('친구 승리','답장 기록 승리').replace('나만','첫 기록만').replace('친구만','답장 기록만'):'친구가 도전장을 보냈어요';
   return box(el('strong',{class:'duel-title'},head),note(modeLabel(d)+' · '+rules(d)),
    prior?pair('처음 기록',prior):null,pair(prior?'답장 기록':'친구 기록',run),
    btn(prior?'답장 기록에 도전':'같은 조건으로 대결',()=>launch(true),'button duel-go'),
    note('같은 시작 조건으로 진행해요. 링크에 담긴 비공식 기록이며 공개 순위에 올라가지 않아요.'),
    btn('일반 게임으로',leave,'button secondary'));
  }
  return box(wrong?note('대결 링크가 잘렸거나 유효하지 않아요. 원래 링크를 다시 받아 주세요.'):null,
   btn('친구 대결 시작',()=>launch(true),'button duel-go'),
   note(rules(key)),note('먼저 플레이하고 기록 링크를 보내세요. 공개 순위에는 올라가지 않아요.'));
 }
 function begin(key){
  d=key;seed=incoming?.seed||crypto.randomUUID().replaceAll('-','').slice(0,16);
  extra=0;last=0;measured=null;active=true;resetStream(id+':'+key+':'+seed,version);
  if(rank)rank.hidden=true;if(ordinary)ordinary.hidden=true;
  started=performance.now();
 }
 const elapsed=()=>Math.max(1,Math.round((performance.now()-started)/10));
 function mark(){if(active)last=elapsed();}
 function measure(value,errors=0){if(active)measured=record(id,value,errors,elapsed(),last,version);}
 function finish(replay,menu,timeout=false){
  const target=root.querySelector('.result');if(!target)return;
  const actions=target.querySelector('.actions');
  const run=measured||(m.unit==='초'?record(id,elapsed()+extra,0,0,0,version):null);
  const previous=incoming?.run;
  if(timeout||!run){
   actions.replaceChildren(btn('다시 도전',replay),btn('대결 나가기',incoming?leave:menu,'button secondary'));return;
  }
  const url=location.origin+location.pathname+(d==='sprint'?'':'?difficulty='+d)+encode(id,d,seed,run,previous,version);
  const link=el('textarea',{class:'duel-url',readonly:'',hidden:'','aria-label':'친구 대결 주소',rows:3});
  link.value=url;
  const status=el('small',{class:'duel-note',role:'status'});
  async function send(native){
   try{
    if(native&&navigator.share){await navigator.share({title:'피코노리 · '+game.name,text:game.name+' · '+modeLabel(d)+' · '+formatRun(id,run),url});status.textContent='공유 창을 닫았어요.';return;}
    link.hidden=false;await navigator.clipboard.writeText(url);
    status.textContent='링크를 복사했어요. 대화창에 붙여 넣으세요.';
   }catch(e){
    if(e.name==='AbortError'){status.textContent='공유를 취소했어요.';return;}
    link.hidden=false;link.focus();link.select();status.textContent='주소를 길게 눌러 복사해 주세요.';
   }
  }
  actions.before(box(el('strong',{class:'duel-title'},previous?compare(id,run,previous):'친구에게 도전장을 보내세요'),
   note(modeLabel(d)+' · '+rules(d)),pair('내 기록',run),previous?pair('친구 기록',previous):null,
   btn(previous?'비교 결과 보내기':'친구에게 대결 보내기',()=>send(true),'button duel-go'),
   btn('대결 링크 복사',()=>send(false),'button secondary'),status,link,
   note(previous?'답장 링크를 보내면 두 기록을 바로 볼 수 있어요.':'친구가 완료한 뒤 비교 결과를 보내면 내 화면에서도 확인할 수 있어요.')));
  actions.replaceChildren(btn(previous?'같은 조건 재도전':'새 대결',replay),btn('대결 나가기',incoming?leave:menu,'button secondary'));
 }
 return {version,startClock(){if(active){started=performance.now();last=0;}},mark,penalty(seconds){extra=seconds*100},get incoming(){return incoming},get active(){return active},get seed(){return seed},invitation,begin,measure,finish,clear};
}

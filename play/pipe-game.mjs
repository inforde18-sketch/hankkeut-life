import {pipeValid,rotateMask,directions,inside} from './more-core.mjs';

// Follow only the stream fed by the inlet. A closed loop stays dry.
export function traceWater(cells){
 const n=Math.sqrt(cells.length),wet=new Map(),end=cells.length-n;
 let i=0,entry=3;
 while(!wet.has(i)&&(cells[i]&(1<<entry))){
  const exit=Math.log2(cells[i]^(1<<entry));
  wet.set(i,entry);
  const [dx,dy]=directions[exit],x=i%n+dx,y=Math.floor(i/n)+dy;
  if(!inside(x,y,n))return {wet,stop:i,out:i===end&&exit===3};
  i=x+y*n;entry=(exit+2)%4;
 }
 return {wet,stop:i,out:false};
}
const turns={3:0,6:1,12:2,9:3,5:0,10:1};
const names=['위','오른쪽','아래','왼쪽'];
function graphic(mask){
 const node=(tag,attrs)=>{
  const s=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attrs))s.setAttribute(key,value);
  return s;
 };
 const svg=node('svg',{viewBox:'0 0 100 100','aria-hidden':'true',focusable:'false'});
 const straight=mask===5||mask===10;
 const line=straight?'M50 0V100':'M50 0V22Q50 50 78 50H100';
 for(const [width,stroke,offset] of [[41,'#161b38',0],[32,'var(--rim)',0],[24,'var(--tube)',0],[6,'var(--shine)',-6]]){
  svg.append(node('path',{d:line,fill:'none',stroke,'stroke-width':width,transform:'translate('+offset+' '+offset+')'}));
 }
 for(const angle of [0,straight?180:90]){
  const g=node('g',{transform:'rotate('+angle+' 50 50)'});
  g.append(node('rect',{x:26,y:4,width:48,height:13,rx:3,fill:'var(--joint)',stroke:'#161b38','stroke-width':4}),
   node('rect',{x:31,y:7,width:8,height:6,fill:'#fff9e9'}));
  svg.append(g);
 }
 svg.style.transform='rotate('+90*turns[mask]+'deg)';
 return svg;
}
export function pipeGame(api,puzzle){
 const {el,btn,replace,result}=api;
 const cells=[...puzzle.board],n=Math.sqrt(cells.length),angles=cells.map(v=>turns[v]*90);
 let moves=0,won=false;
 const port=(exit)=>el('span',{class:'port '+(exit?'out':'in'),'aria-hidden':'true'},el('b',{},exit?'←':'→'),exit?'출구':'입구');
 function pipes(arr,preview=false){
  const grid=el('div',{class:'pipe-board'+(preview?' sample':''),'data-n':n,style:'--n:'+n,role:preview?'img':'group','aria-label':preview?'연결된 파이프 예시':'물길 퍼즐 '+n+'행 '+n+'열'});
  grid.append(port(false),port(true));
  for(const [i,mask] of arr.entries()){
   const t=preview?el('div',{class:'pipe-cell wet'}):btn('',()=>rotate(i),'pipe-cell');
   t.append(graphic(mask));grid.append(t);
  }
  return grid;
 }
 const board=pipes(cells),tiles=Array.from(board.querySelectorAll('.pipe-cell'));
 const count=el('strong'),turn=el('strong'),gauge=el('div',{class:'flow-meter','aria-hidden':'true'},el('i'));
 const stats=el('div',{class:'flow-stats'},el('span',{},'연결 ',count),gauge,el('span',{},'회전 ',turn));
 let coach=api.difficulty==='easy'&&!api.duel?.active;
 const assist=api.difficulty==='normal'&&!api.duel?.active?btn('다음 회전 힌트',()=>{
  coach=true;refresh();
 },'button secondary'):null;
 const hint=el('p',{class:'flow-hint',role:'status','aria-live':'polite'});
 const verify=btn('연결 확인',()=>{
  if(won)return;
  if(pipeValid(cells)){
   won=true;api.duel.measure(moves);result('물길을 연결했습니다',moves+'회 회전',api.restart);return;
  }
  const {wet,stop,out}=traceWater(cells);
  if(!out)tiles[stop].classList.add('blocked');
  hint.textContent=out?'출구에 먼저 닿았어요. 모든 칸을 지나야 해요.':!wet.size?'맨 왼쪽 위 파이프를 입구와 이어 보세요.':'표시한 칸에서 물길이 끊겼어요. 양쪽 방향을 맞춰 보세요.';
 },'button flow-check');
 function rotate(i){
  if(assist)coach=false;cells[i]=rotateMask(cells[i]);moves++;angles[i]+=90;
  tiles[i].querySelector('svg').style.transform='rotate('+angles[i]+'deg)';
  refresh();
 }
 function refresh(){
  const {wet}=traceWater(cells),ok=pipeValid(cells);
  tiles.forEach((t,i)=>{
   t.classList.toggle('wet',wet.has(i));
   t.classList.toggle('next-turn',coach&&!ok&&i===cells.findIndex((mask,k)=>mask!==puzzle.solution[k]));t.classList.remove('blocked');
   t.setAttribute('aria-label',(Math.floor(i/n)+1)+'행 '+(i%n+1)+'열 · '+names.filter((_,d)=>cells[i]&(1<<d )).join('·')+' 연결'+(wet.has(i)?' · 물이 흐름':'')+' · 누르면 시계 방향 회전');
  });
  count.textContent=wet.size+' / '+cells.length;turn.textContent=moves+'회';
  gauge.firstChild.style.width=100*wet.size/cells.length+'%';
  hint.textContent=ok?'모든 칸에 물이 흘러요! 연결을 확인하세요.':'파이프를 돌려 모든 칸을 거쳐 출구까지 이으세요.';
  if(coach&&!ok){
   const next=cells.findIndex((mask,k)=>mask!==puzzle.solution[k]);
   if(next>=0){
    let mask=cells[next],steps=0;
    while(mask!==puzzle.solution[next]&&steps<4){mask=rotateMask(mask);steps++;}
    hint.textContent=(Math.floor(next/n)+1)+'행 '+(next%n+1)+'열을 '+steps+'번 돌려 보세요.';
   }
  }
  verify.classList.toggle('ready',ok);board.classList.toggle('complete',ok);
 }
 refresh();
 replace(el('h2',{},'돌려서 물길 잇기'),stats,board,hint,el("div",{class:"flow-buttons"},verify,assist),
  el('details',{class:'flow-help'},el('summary',{},'완성 모양 보기'),pipes(puzzle.solution,true)));
}

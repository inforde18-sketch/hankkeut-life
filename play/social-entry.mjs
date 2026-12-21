import './play-count.mjs';
import {featuredAt,normalizeTitle} from './social-games.mjs';
const hub=document.querySelector('.social-hub');
if(hub){
 const front=hub.querySelector('[data-feature="'+featuredAt(Date.now())+'"]');
 if(front){
  hub.querySelector('[data-lead]')?.removeAttribute('data-lead');
  front.setAttribute('data-lead','');
  front.parentElement.prepend(front);
 }
 const search=hub.querySelector('input[type=search]');
 const list=hub.querySelector('.social-search details');
 const message=hub.querySelector('.social-search [role=status]');
 const titles=[...list.querySelectorAll('[data-title]')].map(a=>[a,normalizeTitle(a.dataset.title+(a.dataset.title==='다른 색 한 칸'?' 색 찾기':'') )]);
 search.hidden=false;
 function filter(){
  const q=normalizeTitle(search.value);
  let count=0;
  for(const [a,title] of titles){
   a.hidden=!title.includes(q);
   if(!a.hidden)count++;
  }
  list.open=!!q && count>0;
  list.hidden=!!q && !count;
  message.hidden=!q;
  message.textContent=count?count+'개를 찾았어요.':'찾는 게임이 없어요. 제목을 짧게 입력해 보세요.';
 }
 search.addEventListener('input',filter);
 if(search.value)filter();
}
const grid=document.querySelector('[data-pico-grid]');
if(grid){
 const feedback=document.querySelector('[data-pico-feedback]');
 let solved=false;
 for(const [i,tile] of [...grid.children].entries()){
  tile.addEventListener('click',()=>{
   if(solved)return;
   solved=i===16;
   tile.textContent=solved?'○':'×';
   feedback.textContent=solved?'정답! 위에서 네 번째 줄, 두 번째 칸이에요.':'다른 칸을 골라 보세요.';
  });
 }
}

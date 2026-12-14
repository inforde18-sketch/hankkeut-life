import {shuffledCatalog} from './random-navigation.mjs';

const prefix='piconori:library:v1:';
const normalize=s=>s.normalize('NFC').toLowerCase().replace(/[\s·.,!?·-]/gu,'');
const aliases={
 'word-search':'낱말찾기 단어찾기 벚꽃', 'make-twentyfour':'24게임 24만들기',
 'color-spot':'색깔찾기 색감 색찾기 다른색찾기', 'memory-grid':'기억력 메모리',
 'reaction-signal':'반응속도', 'mini-sudoku':'스도쿠 sudoku', 'mine-field':'지뢰찾기',
 'snake-trail':'뱀게임 스네이크','box-pusher':'상자밀기', 'three-in-row':'틱택토',
 'picture-logic':'네모로직 노노그램', 'typing-line':'타자 타이핑', 'number-rush':'숫자찾기 순서대로',
 'initial-quiz':'초성퀴즈', 'paddle-rally':'핑퐁', 'double-tiles':'숫자합치기'
};
export function picksFor(cards,day){
 const index=Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
 return [cards.filter(c=>c.dataset.quick==='true'),cards.filter(c=>c.dataset.kind==='game'&&c.dataset.quick!=='true'),cards.filter(c=>c.dataset.kind==='test')]
  .map(group=>group[index%group.length]).filter(Boolean);
}
export function discover(games,day,current){
 const one=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
 const byId=new Map(games.map(g=>[g.id,g]));
 let memoryOnly=false;
 function read(key){
  try {
   const raw=JSON.parse(localStorage.getItem(prefix+key)||'[]');
   return Array.isArray(raw)?[...new Set(raw.filter(id=>byId.has(id)))].slice(0,key==='recent'?12:games.length):[];
  }catch{memoryOnly=true;return []}
 }
 function save(key,list){
  try {localStorage.setItem(prefix+key,JSON.stringify(list))}
  catch{memoryOnly=true}
 }
 let saved=read('saved'),recent=read('recent');
 if(current&&byId.has(current)){
  recent=[current,...recent.filter(id=>id!==current)].slice(0,12);
  save('recent',recent);
 }
 const pins=all('[data-save]');
 const toast=document.createElement('div');
 toast.className='library-toast';toast.setAttribute('role','status');document.body.append(toast);
 let timeout;
 function announce(text){
  toast.textContent=text;clearTimeout(timeout);
  timeout=setTimeout(()=>{toast.textContent=''},2200);
 }
 function paint(){
  for(const pin of pins){
   const id=pin.dataset.save,on=saved.includes(id);
   pin.setAttribute('aria-pressed',String(on));
   pin.setAttribute('aria-label',byId.get(id).name+(on?' 찜 해제':' 찜하기'));
   const label=pin.querySelector('span');
   if(label)label.textContent=on?'찜 해제':'찜';
  }
  const badge=one('[data-saved-count]');
  if(badge)badge.textContent=saved.length?' '+saved.length:'';
 }
 const search=one('[data-game-search]');
 for(const pin of pins)pin.addEventListener('click',()=>{
  const id=pin.dataset.save;
  if(!memoryOnly)saved=read('saved');
  const was=saved.includes(id);
  saved=was?saved.filter(x=>x!==id):[id,...saved];
  save('saved',saved);paint();
  announce(memoryOnly?'저장이 제한되어 지금 화면에만 적용돼요.':was?'찜을 해제했어요.':'찜에 담았어요.');
  if(search&&mode==='saved'){
   const before=all('[data-game-card]:not([hidden]) [data-save]').indexOf(pin);
   filter(false);
   const after=all('[data-game-card]:not([hidden]) [data-save]');
   (after[before]||after.at(-1)||one('[data-empty-reset]')).focus({preventScroll:true});
  }
 });
 paint();
 function sync(){
  if(memoryOnly)return;
  saved=read('saved');recent=read('recent');paint();
  if(search)filter(false);
 }
 window.addEventListener('storage',event=>{if(!event.key||event.key.startsWith(prefix))sync()});
 window.addEventListener('pageshow',event=>{if(event.persisted)sync()});
 if(!search)return;

 const cards=all('[data-game-card]'),box=one('.game-cards'),buttons=all('[data-type-filter]');
 const category=one('[data-category-select]'),clear=one('[data-search-clear]'),empty=one('[data-empty]');
 const params=new URLSearchParams(location.search);
 let mode=buttons.some(b=>b.dataset.typeFilter===params.get('type'))?params.get('type'):'all';
 const reset=one('[data-filter-reset]'),mix=one('[data-shuffle-catalog]'),erase=one('[data-clear-recent]');
 const picks=one('[data-picks]');
 picksFor(cards,day).forEach((c,i)=>{
  const id=c.dataset.gameCard,g=byId.get(id),a=document.createElement('a');
  a.href='/games/'+id+'/';
  const img=c.querySelector('img').cloneNode();img.loading='eager';
  const label=document.createElement('small'),name=document.createElement('strong'),text=document.createElement('span');
  label.textContent=['짧게 한 판','오늘의 게임','취향 테스트'][i]+' · '+g.time;
  name.textContent=g.name;text.append(label,name);a.append(img,text);picks.append(a);
 });
 const step=one('[data-next-pick]');
 step.addEventListener('click',()=>{
  const next=[...picks.children].find(a=>a.getBoundingClientRect().left>picks.getBoundingClientRect().left+6);
  const offset=next&&picks.scrollLeft+picks.clientWidth<picks.scrollWidth-2?next.offsetLeft-picks.firstElementChild.offsetLeft:0;
  picks.scrollTo({left:offset,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 });
 const keywords=new Map(cards.map(c=>[c,normalize(c.dataset.search+' '+(aliases[c.dataset.gameCard]||''))]));
 let order=shuffledCatalog(cards,crypto.randomUUID());
 const groups={
  all:()=>true,game:d=>d.kind==='game',test:d=>d.kind==='test',
  quick:d=>d.quick==='true',rank:d=>d.rank==='true',new:d=>d.new==='true',
  saved:d=>saved.includes(d.gameCard),recent:d=>recent.includes(d.gameCard)
 };
 function filter(syncUrl=true){
  const q=normalize(search.value),cat=category.value,privateView=mode==='recent'||mode==='saved';
  const list=mode==='recent'?recent:saved;
  const sorted=privateView?[...cards].sort((a,b)=>list.indexOf(a.dataset.gameCard)-list.indexOf(b.dataset.gameCard)):order;
  if(sorted.some((c,i)=>box.children[i]!==c))box.append(...sorted);
  let count=0;
  for(const c of cards){
   c.hidden=!groups[mode](c.dataset)||(cat!=='전체'&&c.dataset.category!==cat)||!keywords.get(c).includes(q);
   if(!c.hidden)count++;
  }
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.typeFilter===mode)));
  one('#daily').hidden=!!q||cat!=='전체'||mode!=='all';
  one('[data-filter-status]').textContent=(q?'결과 ':'')+count+'개';
  clear.hidden=!search.value;reset.hidden=mode==='all'&&cat==='전체'&&!search.value;
  mix.hidden=privateView||count<2;erase.hidden=mode!=='recent'||!recent.length;
  const note=one('[data-private]');
  note.hidden=!privateView&&mode!=='rank';
  note.textContent=privateView?(memoryOnly?'브라우저 저장이 제한되어 있어요.':mode==='recent'?'이 브라우저에서 최근에 본 12개까지 표시해요.':'이 브라우저에서 찜한 순서로 보여요.'):'완료하면 닉네임과 기록, 등록 시각이 순위에 공개돼요.';
  empty.hidden=!!count;
  if(!count){
   const none=privateView&&!list.length;
   empty.querySelector('h3').textContent=none?(mode==='saved'?'아직 찜한 항목이 없어요':'최근 본 항목이 없어요'):'검색 결과가 없어요';
   empty.querySelector('p').textContent=none?(mode==='saved'?'마음에 드는 게임이나 테스트에서 하트를 눌러 보세요.':'게임이나 테스트를 열면 여기에서 다시 찾을 수 있어요.'):'검색어나 장르를 바꿔 보세요.';
  }
  if(syncUrl){
   const url=new URL(location.href);
   for(const [key,value] of [['type',mode==='all'?'':mode],['q',search.value.trim()],['category',cat==='전체'?'':cat]]){
    if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
   }
   if(url.hash==='#daily'&&one('#daily').hidden)url.hash='games';
   history.replaceState(history.state,'',url);
  }
 }
 function resetAll(){mode='all';search.value='';category.value='전체';filter();search.focus({preventScroll:true});window.scrollTo(0,0)}
 search.value=(params.get('q')||'').slice(0,80);
 if([...category.options].some(o=>o.value===params.get('category')))category.value=params.get('category');
 filter(false);
 search.addEventListener('input',()=>filter());
 category.addEventListener('change',()=>{if(category.value!=='전체'&&!['saved','recent'].includes(mode))mode='all';filter()});
 for(const b of buttons)b.addEventListener('click',()=>{
  mode=b.dataset.typeFilter;category.value='전체';filter();
  if(mode==='all'&&!search.value)window.scrollTo(0,0);
 });
 clear.addEventListener('click',()=>{search.value='';filter();search.focus()});
 reset.addEventListener('click',resetAll);one('[data-empty-reset]').addEventListener('click',resetAll);
 mix.addEventListener('click',()=>{
  const first=order.find(c=>!c.hidden);
  order=shuffledCatalog(order,crypto.randomUUID());
  const visible=order.filter(c=>!c.hidden);
  if(visible.length>1&&visible[0]===first)order.push(...order.splice(order.indexOf(first),1));
  filter(false);announce('순서를 섞었어요.');
 });
 erase.addEventListener('click',()=>{
  if(!confirm('이 브라우저의 최근 본 목록을 지울까요? 찜한 항목은 그대로 남아요.'))return;
  recent=[];save('recent',recent);filter(false);one('[data-type-filter="recent"]').focus();
 });
}

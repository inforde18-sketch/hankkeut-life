import {instantGames,features,featuredAt} from './social-games.mjs';

export function socialPage(games,imageUrl,esc,practice){
 const byId=new Map(games.map(game=>[game.id,game]));
 const lead=featuredAt(Date.now());
 const featured=features.map(([,id])=>id);
 function href(id){
  return '/games/'+id+'/'+(instantGames[id]?'?play=1&amp;difficulty='+instantGames[id][0]:'');
 }
 function card(id){
  const [mode,copy]=instantGames[id];
  const game=byId.get(id);
  if(!game||game.kind==='test')throw Error('Missing playable game '+id);
  return `<a class="reel-link" data-feature="${id}" href="${href(id)}"${id===lead?' data-lead':''}>
   <img src="${imageUrl(id)}" alt="" width="84" height="72">
   <span><strong>${esc(game.name)}</strong><small>${esc(copy)}</small></span>
   <b>${mode==='normal'?'보통':'쉬움'}<br>시작 <span aria-hidden="true">▶</span></b>
  </a>`;
 }
 const index=games.slice().sort((a,b)=>a.name.localeCompare(b.name,'ko')).map(g=>
  `<a data-title="${esc(g.name)}" href="${href(g.id)}">${esc(g.name)}<span>${instantGames[g.id]?'바로 시작':g.kind==='test'?'테스트':'게임'} →</span></a>`).join('');
 return `<main id="main" class="wrap social-hub">
  <h1>SNS에서 본 게임 찾기</h1>
  <p>한 번 눌러 시작하고 난이도는 나중에 바꿔요.</p>
  <nav class="reel-games" aria-label="영상 속 게임 바로 시작">${featured.map(card).join('')}</nav>
  <section class="social-search">
   <input type="search" aria-label="게임과 취향 테스트 검색" placeholder="다른 게임 찾기 · 예) 색 찾기, 스도쿠" hidden autocomplete="off">
   <p role="status" hidden></p>
   <details><summary>전체 게임과 취향 테스트 보기</summary>${index}</details>
  </section>
  <section class="social-practice" aria-label="색 찾기 연습">${practice}</section>
 </main>`;
}

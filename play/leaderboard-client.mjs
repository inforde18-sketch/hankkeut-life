import {islandRank,islandRanks,islandRankKey,stepLimit} from './island-rank.mjs';
import {islands} from './island-games.mjs';
import {chooseSeed,openingId} from './rank-opening.mjs';
import {previousOpening,saveOpening} from './replay.mjs';
function localRound(game){
 const seed=chooseSeed(game,previousOpening(game));
 saveOpening(game,openingId(game,seed));
 return {seed};
}
import {createRankTransport} from './rank-transport.mjs';
import {numberRank,numberRankKey} from './number-difficulty.mjs';
const variant=game=>levelRank(game)||numberRank(game)||islandRank(game);
import {levelGames,difficulties,rankKeyFor,levelRank} from './level-rules.mjs';
const baseLabels=Object.fromEntries([...Object.values(levelGames).map(g=>[g.key,g.name]),['number-rush','숫자 순서 도전'],...islands.map(g=>[g.raceMode?islandRankKey(g.id,'sprint'):g.id,g.name]),['color-spot','다른 색 한 칸 · 이전 점수 기록'],['memory-grid','반짝 기억판 · 이전 3판 기록']]);
const labels=Object.fromEntries([...Object.entries(levelGames).flatMap(([id,g])=>Object.entries(difficulties).map(([key,d])=>[rankKeyFor(id,key),g.name+' · '+d.label+' · 60초 레벨'])),...Object.entries(difficulties).map(([key,d])=>[numberRankKey(key),'숫자 순서 도전 · '+d.label]),...Object.entries(islandRanks).map(([key,r])=>[key,r.name]),...Object.entries(baseLabels).filter(([key])=>!variant(key))]);
const routes=Object.fromEntries([...Object.entries(islandRanks).map(([k,r])=>[k,r.id]),...Object.entries(levelGames).flatMap(([id])=>Object.keys(difficulties).map(d=>[rankKeyFor(id,d),id])),...Object.keys(difficulties).map(d=>[numberRankKey(d),'number-rush'])]);
const node=(tag,attrs={},...children)=>{const e=document.createElement(tag);for(const [k,v]of Object.entries(attrs)){if(k==='class')e.className=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v);}for(const c of children.flat())if(c!==undefined&&c!==null)e.append(typeof c==='string'?document.createTextNode(c):c);return e;};
const button=(text,fn,cls='button secondary')=>node('button',{type:'button',class:cls,onclick:fn},text);
const panel=document.querySelector('[data-rank-entry-panel]'),nickname=document.querySelector('[data-rank-nickname]'),notice=document.querySelector('[data-rank-status]');
if(nickname)nickname.value='익명_'+crypto.randomUUID().slice(0,5);
let active=null,generation=0;
const api=createRankTransport();
function inform(text){if(notice)notice.textContent=text;}
export function rankCancel(){generation++;api.cancelWrites();active=null;if(nickname)nickname.disabled=false;if(panel){panel.hidden=true;panel.replaceChildren();}inform('');}
export async function rankStart(game){rankCancel();if(!nickname)return localRound(game);const version=generation,buttons=[...document.querySelectorAll('[data-game] button')],name=nickname.value.trim();buttons.forEach(b=>b.disabled=true);inform('자동 순위 도전을 준비하고 있습니다…');try{const data=await api('/start',{game,waitForInput:!!levelRank(game)||!!islandRank(game),nickname:name,consent:true,previousOpening:previousOpening(game)});if(version!==generation)return{cancelled:true};saveOpening(game,openingId(game,data.seed));active={...data,game,nickname:name,generation:version};nickname.disabled=true;inform('순위 자동 참여 중 · 완료하면 '+name+' 이름으로 기록이 공개됩니다.');return active;}catch(e){if(version!==generation)return{cancelled:true};if(e.status===400){inform(e.message);nickname.focus();return{blocked:true};}inform(e.message+' 이번 판은 화면 기록만 표시하며 순위에는 저장되지 않습니다.');return localRound(game);}finally{buttons.forEach(b=>{if(b.isConnected)b.disabled=false;});}}
export function rankActivate(){
 const session=active;
 if(!session||session.activation||(!levelRank(session.game)&&!islandRank(session.game)))return;
 session.activation=api('/activate',{runId:session.runId}).then(()=>performance.now()+(islandRank(session.game)?510:60000),err=>{
  if(active===session){if(!islandRank(session.game))active=null;if(nickname)nickname.disabled=false;inform(err.message+' 이번 판은 기기 기록만 표시합니다.');}
  return null;
 });
}
function rankSummary(entry,game){
 const r=islandRank(game),score=formatScore(game,entry.score);
 return r?r.heading+' '+score+(r.extra?' · '+r.extra+' '+entry.errors+(r.collect?'개':'회'):'')+' · '+(entry.elapsed/1000).toFixed(2)+'초':score;
}
const formatScore=(game,score)=>islandRank(game)?score+islandRank(game).unit:!!levelRank(game)?'Lv. '+score:!!numberRank(game)?(score/1000).toFixed(2)+'초':score+(game==='memory-grid'?'칸':'점');
export async function rankFinish(proof){const session=active;if(!session||session.finishing)return;session.finishing=true;inform('플레이 기록을 확인해 순위에 자동 등록하고 있습니다…');if(panel){panel.hidden=false;panel.replaceChildren(node('p',{role:'status'},'순위에 자동 등록하고 있습니다…'));}
 try{
  if(islandRank(session.game)&&proof.steps.length>stepLimit){
   inform('입력 횟수 한도를 넘어 순위에 등록되지 않았어요.');
   if(panel)panel.replaceChildren(node('p',{role:'status'},'입력 '+stepLimit+'회 이내의 기록만 등록할 수 있어요.'));
   return;
  }
  if(session.activation){
   // The game responds on the first move. Allow the server its full verification window despite network latency.
   const ready=await session.activation;
   if(active!==session||ready===null){if(active===session&&ready===null&&panel)panel.replaceChildren(node('p',{role:'status'},'서버와 연결하지 못해 이번 기록은 저장되지 않았어요.'));return;}
   const wait=ready-performance.now();
   if(wait>0)await new Promise(resolve=>setTimeout(resolve,Math.ceil(wait)));
   if(active!==session)return;
  }
  const result=await api('/finish',{runId:session.runId,proof});if(active!==session)return;const saved=await api('/publish',{runId:session.runId,nickname:session.nickname,consent:true});if(active!==session)return;if(nickname)nickname.disabled=false;inform('순위 자동 등록 완료 · '+session.nickname+' · '+formatScore(session.game,result.score));if(panel)panel.replaceChildren(node('h3',{},'순위 자동 등록 완료'),node('p',{class:'small-note'},labels[session.game]),node('p',{class:'rank-success'},saved.entry.nickname+' · '+rankSummary(saved.entry,session.game)),node('a',{href:'#leaderboard',class:'text-link'},'내 순위 확인 ↓'),button('내 기록을 순위에서 제외',async()=>{try{await api('/remove',{entryId:saved.entry.id});panel.replaceChildren(node('p',{role:'status'},'내 기록을 순위에서 제외했습니다.'));refreshBoards();}catch(e){inform(e.message);}},'rank-remove'));refreshBoards();
 }catch(e){if(active===session){session.finishing=false;
 if(islandRank(session.game)&&[400,403,410].includes(e.status)){
  inform(e.message);
  if(panel)panel.replaceChildren(node('p',{role:'status'},e.message));
  return;
 }
 inform(e.message+' 저장 여부를 확인하지 못했습니다. 목록을 확인하거나 같은 기록으로 다시 시도해 주세요.');if(panel)panel.replaceChildren(node('p',{role:'status'},e.message),button('같은 기록 저장 다시 시도',()=>rankFinish(proof)),button('목록에서 저장 여부 확인',()=>refreshBoards()));}}
}
const kst=ms=>new Date(ms+32400000).toISOString();
const reloaders=[],rankSetters=[];
export function rankSelect(game){rankSetters.forEach(set=>set(game));}
function refreshBoards(){reloaders.forEach(fn=>fn());}
for(const host of document.querySelectorAll('[data-leaderboard]')){
 const query=new URLSearchParams(location.search),isRanking=host.hasAttribute('data-rank-selector');let game=isRanking&&Object.hasOwn(labels,query.get('game'))?query.get('game'):host.dataset.leaderboardGame||'number-rush',period=isRanking&&['live','day','week','month','all'].includes(query.get('period'))?query.get('period'):'live',version=0;const tabs=node('div',{class:'rank-tabs',role:'group','aria-label':'순위 집계 기간'}),display=node('div',{class:'rank-list','aria-live':'polite'}),stamp=node('p',{class:'rank-stamp'}),refresh=button('새로고침',()=>load(),'rank-refresh');
 const choices=[['live','실시간'],['day','일간'],['week','주간'],['month','월간'],['all','전체']];
 for(const [key,label]of choices)tabs.append(node('button',{type:'button','data-rank-period':key,'aria-pressed':String(key===period),onclick:()=>{period=key;load();}},label));
 const controls=node('div',{class:'rank-toolbar'},node('p',{},'실제 등록 기록만 표시합니다.'),refresh);
 const context=node('p',{class:'rank-context'});
 if(host.hasAttribute('data-rank-selector')){
  const select=node('select',{'aria-label':'순위 게임 선택'}),difficulty=node('select',{'aria-label':'순위 난이도 선택'}),ranked=variant(game);
  for(const [value,label]of Object.entries(baseLabels))select.append(node('option',{value,...(value===(ranked?(ranked.collect?islandRankKey(ranked.id,'sprint'):levelGames[ranked.id]?.key||ranked.id):game)?{selected:''}:{})},label));
  for(const [value,d]of Object.entries(difficulties))difficulty.append(node('option',{value,...(value===(ranked?.difficulty||'normal')?{selected:''}:{})},d.label));
  const difficultyLabel=node('label',{class:'rank-game-label'},'난이도',difficulty);difficultyLabel.hidden=!ranked||!!ranked.collect;
  function choose(){const current=variant(select.value);difficultyLabel.hidden=!current||!!current.collect;game=current?.collect?select.value:islandRank(select.value)?islandRankKey(current.id,difficulty.value):current?(current.id==='number-rush'?numberRankKey(difficulty.value):rankKeyFor(current.id,difficulty.value)):select.value;load();}
  select.addEventListener('change',choose);difficulty.addEventListener('change',choose);host.append(node('div',{class:'rank-selector-row'},node('label',{class:'rank-game-label'},'게임 선택',select),difficultyLabel));
 }else rankSetters.push(next=>{if(labels[next]&&next!==game){game=next;load();}});
 host.append(context);
 const archives=node('details',{class:'rank-policy'});
 if(isRanking)host.append(archives);
 function raceHistory(rank){
  if(!isRanking)return;
  archives.hidden=!rank?.collect;
  if(archives.hidden)return;
  const link=(key,text)=>node('a',{href:'/ranking/?game='+islandRankKey(rank.id,key)+'&period='+period},text);
  archives.replaceChildren(node('summary',{},'이전 레이싱 기록 보기'),
   node('p',{},'출발 속도와 하트 수가 달랐던 이전 기록은 따로 보관해요.'),
   node('p',{},...['sprint','easy','normal','hard'].flatMap(key=>[link(key,key==='sprint'?'현재 순위':'이전 '+difficulties[key].label),'  '])));
 }

 host.append(tabs,controls,display,stamp,node('details',{class:'rank-policy'},node('summary',{},'순위 집계와 기록 기준'),node('p',{},'실시간은 최신 등록순이며, 나머지 기간은 같은 브라우저의 최고 기록 1건씩 표시합니다. 60초 레벨 게임은 완료한 최고 레벨이 높은 순입니다. 동점은 실수·등록 시각 순입니다. 숫자 게임은 완료 시간이 짧은 순입니다. 유성 사진관은 총점이 높은 순, 우체국과 저울은 실수가 적은 순, 등대는 설치·철거가 적은 순입니다. 동점이면 사진관은 틀 밖 촬영, 우체국은 다시 보기, 등대지기는 힌트 횟수가 적은 기록이 앞섭니다. 그래도 같거나 저울에서 동점이면 완료 시간이 짧은 순입니다. 레이싱은 게임별 단일 순위로 집계합니다. 난이도를 선택하는 게임은 난이도별로 집계하며 기존 레벨·숫자 기록은 보통에 보존합니다. 이전 점수 방식 기록은 별도 목록입니다.'),node('p',{},'한국 시간 기준 일간은 자정, 주간은 월요일, 월간은 매월 1일부터 집계합니다. 전체는 보관 중인 최근 1년 기록입니다. 목록은 열거나 새로고침할 때 갱신하며 최대 50개를 표시합니다.'),node('p',{},'통신 환경에 따라 화면 기록과 서버 측정값이 다를 수 있습니다. 로그인 없는 오락용 순위로, 선택 기록 확인과 요청 제한이 모든 자동화·조작을 막는 것은 아닙니다. 경품·금전 보상이나 실력·건강 평가는 제공하지 않습니다.'),node('a',{href:'/privacy/'},'쿠키·기록 보관 안내 →')));
 async function load(){if(!isRanking){const all=host.closest('#leaderboard')?.querySelector('a[href^="/ranking/"]');if(all)all.href='/ranking/?game='+encodeURIComponent(game)+'&period='+period;}if(isRanking){const url=new URL(location.href);url.searchParams.set('game',game);url.searchParams.set('period',period);history.replaceState(null,'',url.pathname+url.search+url.hash);}const island=islandRank(game);raceHistory(island);context.textContent=labels[game]+(island?' · '+(period==='live'?'최근 등록순':island.rule):'');const thisVersion=++version;tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rankPeriod===period)));refresh.disabled=true;display.replaceChildren(node('p',{class:'rank-empty'},'기록을 불러오고 있습니다…'));try{const data=await api('?game='+encodeURIComponent(game)+'&period='+period);if(thisVersion!==version)return;const table=node('table',{class:'rank-table'},node('caption',{class:'sr-only'},labels[game]+' '+choices.find(x=>x[0]===period)[1]+' 기록'),node('thead',{},node('tr',{},node('th',{scope:'col'},period==='live'?'등록 시각':'순위'),node('th',{scope:'col'},'닉네임'),node('th',{scope:'col'},island?island.heading:!!levelRank(game)?'완료 레벨':!!numberRank(game)?'기록':'점수'))));const body=node('tbody');for(const entry of data.entries){const date=kst(entry.createdAt),left=period==='live'?node('span',{class:'rank-time'},date.slice(5,10),node('br'),date.slice(11,19)):node('strong',{class:'rank-place'},String(entry.rank));const nick=node('td',{},node('strong',{class:'rank-nickname'},entry.nickname),node('div',{class:'rank-badges'},node('span',{},'로그인 없음'),...(entry.isMine?[node('span',{class:'rank-mine'},'내 기록')]:[])),...(period!=='live'?[node('small',{class:'rank-row-date'},date.slice(5,10)+' '+date.slice(11,16))]:[]));if(entry.isMine)nick.append(button('내 기록 제외',async()=>{try{await api('/remove',{entryId:entry.id});load();}catch(e){stamp.textContent=e.message;}},'rank-remove'));body.append(node('tr',{},node('td',{},left),nick,node('td',{class:'rank-score'},formatScore(game,entry.score),node('small',{},island?((island.extra?island.extra+' '+entry.errors+(island.collect?'개 · ':'회 · '):'')+(entry.elapsed/1000).toFixed(2)+'초'):!!levelRank(game)?'60초 · 실수 '+entry.errors+'회':!!numberRank(game)?'실수 '+entry.errors+'회':(entry.elapsed/1000).toFixed(2)+'초'))));}table.append(body);display.replaceChildren(data.entries.length?table:node('div',{class:'rank-empty'},node('strong',{},'아직 등록된 기록이 없어요.'),node('p',{},island?.collect&&island.difficulty!=='sprint'?'이전 규칙의 기록만 보여 드려요. 새 기록은 현재 순위에 등록돼요.':'게임을 시작해 첫 자동 순위 기록을 남겨 보세요.'),node('a',{href:'/games/'+(routes[game]||game)+'/'+(variant(game)&&!island?.collect?'?difficulty='+variant(game).difficulty:'')},(island?.collect?labels[islandRankKey(island.id,'sprint')]:labels[game])+' 도전하기 →')));stamp.textContent='마지막 확인 '+kst(data.generatedAt).slice(5,19).replace('T',' ')+' · 한국 시간';}catch(e){if(thisVersion===version){display.replaceChildren(node('p',{class:'rank-empty'},e.message));stamp.textContent='기록을 0점으로 대체하지 않습니다. 새로고침으로 다시 확인해 주세요.';}}finally{if(thisVersion===version)refresh.disabled=false;}}
 reloaders.push(load);load();
}

const previous=document.querySelector('[data-previous-ranks]');
if(previous){
 const status=previous.querySelector('[role=status]');
 const list=node('ul',{'aria-label':'등록한 기록'});
 const more=button('더 보기',()=>loadMine(cursor),'rank-history-more');
 const reload=button('다시 불러오기',()=>loadMine(null),'rank-history-more');
 let cursor=null,busy=false;
 previous.append(list,more,reload);
 function lock(value){
  busy=value;
  previous.setAttribute('aria-busy',String(value));
  for(const b of previous.querySelectorAll('button'))b.disabled=value;
 }
 function line(entry){
  const time=kst(entry.created).slice(0,19).replace('T',' ');
  const title=labels[entry.game]||'이전 게임';
  const score=formatScore(entry.game,entry.score);
  const actions=node('div',{class:'rank-history-actions'});
  const row=node('li',{},node('div',{},node('strong',{},title),node('span',{},entry.nickname+' · '+score),node('small',{},time+' 한국 시간')),actions);
  const hide=button('숨기기',()=>{
   const cancel=button('취소',()=>{actions.replaceChildren(hide);hide.focus()},'rank-cancel');
   const confirm=button('순위에서 숨기기',async()=>{
    if(busy)return;
    lock(true);
    status.textContent='기록을 확인하고 있습니다…';
    try{
     await api('/remove',{entryId:entry.id});
     const next=row.nextElementSibling||row.previousElementSibling;
     row.remove();
     status.textContent=title+' '+score+' 기록을 공개 순위에서 숨겼습니다.'+(!list.childElementCount&&!cursor?' 더 이상 표시할 기록이 없습니다.':'');
     lock(false);
     (next?.querySelector('button')||(!more.hidden?more:status)).focus();
    }catch(e){
     status.textContent=e.message+' 목록을 다시 불러와 확인해 주세요.';
     reload.hidden=false;lock(false);status.focus();
    }
   },'rank-confirm');
   actions.replaceChildren(node('span',{},'숨기면 되돌릴 수 없어요.'),cancel,confirm);
   cancel.focus();
  },'rank-hide');
  actions.append(hide);
  return row;
 }
 async function loadMine(after){
  if(busy)return;
  lock(true);more.hidden=reload.hidden=true;
  if(!after)list.replaceChildren();
  status.textContent='이전 기록을 불러오고 있습니다…';
  try{
   const data=await api('/mine'+(after?'?after='+encodeURIComponent(after):''));
   cursor=data.next;
   list.append(...data.entries.map(line));
   more.hidden=!cursor;
   status.textContent=!data.recognized?'이 브라우저에 이전 주소의 기록 확인용 쿠키가 없습니다. 기록을 등록했던 브라우저에서 열어 주세요.':list.childElementCount?'최근 1년 · 내 공개 기록 '+list.childElementCount+'건'+(cursor?' 표시 중':''):'최근 1년간 이 브라우저로 등록한 공개 기록이 없습니다.';
  }catch(e){status.textContent=e.message;reload.hidden=false}
  finally{lock(false)}
 }
 status.tabIndex=-1;
 window.addEventListener('pageshow',event=>{if(event.persisted)loadMine(null)});
 loadMine(null);
}

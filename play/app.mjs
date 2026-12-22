import {islandIds} from './island-games.mjs';
import {mountIsland} from './island-app.mjs';
import {isMission,mission} from './missions.mjs';
import {createDuel,duelNumbers} from './duel.mjs';
import {gameLink,compareRun} from './play-notes.mjs';
import './social-entry.mjs';
import {fresh,drawOne} from './replay.mjs';
import {randomDestination} from './random-navigation.mjs';
import * as R from './random-puzzles.mjs';
import {createStageRenderer} from './ui-focus.mjs';
import {mountGameDifficulty} from './difficulty-app.mjs';
import {numberChallenge,numberRankKey} from './number-difficulty.mjs';
import {lockChallenge} from './difficulty-generators.mjs';
import {levelGames} from './level-rules.mjs';
import {mountLevel} from './level-app.mjs';
import {mountMore} from './more-app.mjs';
import {rankStart,rankFinish,rankCancel} from './leaderboard-client.mjs';
import {mountExtra} from './extra-app.mjs';
import {random,shuffle,colorRound,memoryRound,numberBoard,lockPuzzle,feedback,solveClues,kstDate,roomSvg,profileSvg,palettes} from './core.mjs';
import {stories,games} from './content.mjs';
const root=document.querySelector('[data-game]');
const el=(tag,attrs={},...children)=>{const n=document.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k==='class')n.className=v;else if(k==='text')n.textContent=v;else if(k.startsWith('on'))n.addEventListener(k.slice(2),v);else n.setAttribute(k,v);}for(const c of children.flat())if(c!==null&&c!==undefined)n.append(typeof c==='string'?document.createTextNode(c):c);return n;};
const btn=(text,fn,cls='button')=>el('button',{type:'button',class:cls,onclick:fn},text);
const msg=(text,cls='game-message')=>el('p',{class:cls},text);
const day=/^\d{4}-\d{2}-\d{2}$/.test(document.body.dataset.kstDay||'')?document.body.dataset.kstDay:kstDate();
let cleanup=()=>{},currentReset=null,shareText='',currentDuel=null;
let keyboardMode=false;document.addEventListener('keydown',()=>keyboardMode=true,true);document.addEventListener('pointerdown',()=>keyboardMode=false,true);const renderStage=createStageRenderer(root,{keyboard:()=>keyboardMode,beforeReplace:()=>{cleanup();cleanup=()=>{};}});
const replace=(...nodes)=>{
 const output=document.querySelector('[data-share-output]');
 if(output){output.hidden=true;output.value='';}
 const shared=document.querySelector('[data-share-status]');
 if(shared)shared.textContent='';
 renderStage(...nodes);
};
const status=text=>el('p',{role:'status','aria-live':'polite',class:'game-status'},text);
const heading=text=>el('h2',{},text);
function quickRules(){
 const game=games.find(g=>g.id===root.dataset.game);
 return el('details',{class:'quick-rules'},el('summary',{},'조작법 보기'),
  el('ol',{},...game.how.map(step=>el('li',{},step))));
}
function nextGame(){
 const pick=document.querySelector('.also a[href^="/games/"]');
 if(!pick)return null;
 const link=pick.cloneNode(true);
 link.className='round-next';
 link.querySelector('small')?.remove();
 link.querySelector('span')?.prepend(el('small',{},'다음 게임'));
 link.append(el('b',{'aria-hidden':'true'},'→'));
 return link;
}
function result(title,detail,restart){
 const game=games.find(g=>g.id===root.dataset.game);
 shareText=[game.name,title,detail,gameLink(location)].join('\n');
 replace(el('div',{class:'result'},el('span',{class:'result-symbol','aria-hidden':'true'},'✦'),heading(title),msg(detail),
  el('div',{class:'actions'},btn('다시 도전',restart),btn('결과 공유',()=>share(shareText),'button secondary'))),currentDuel?.active?null:nextGame());
}
function personalBest(difficulty,score){
 const message=compareRun(root.dataset.game,difficulty,score);
 if(message)root.querySelector('.result .actions')?.before(msg(message,'run-best'));
}
async function share(text){const target=document.querySelector('[data-share-output]');target.hidden=false;target.value=text;const s=document.querySelector('[data-share-status]');try{if(navigator.share){await navigator.share({title:'피코노리',text});s.textContent='공유 창을 닫았습니다.';}else{await navigator.clipboard.writeText(text);s.textContent='결과와 링크를 복사했습니다.';}}catch(error){s.textContent=error.name==='AbortError'?'공유를 취소했습니다. 아래 내용을 직접 복사해도 됩니다.':'아래 내용을 선택해 직접 복사하세요.';}}
const grid=(size)=>el('div',{class:'play-grid','data-size':size,style:`--size:${size}`});
const revealTitle=text=>{const s=heading(text);s.tabIndex=-1;return s;};
function story(id,api){const{el,btn,msg,replace,share,difficulty}=api;const data=stories[id];
 const opening=drawOne('intro:'+id,[data.nodes.entry.text,...(id==='night-library'?[
 '마감 방송이 울립니다. 반납함에 끼인 종이배를 펴자 “오늘의 첫 단서는 누군가 읽다 만 페이지 위에”라는 글이 보입니다.',
 '야간 도서관에서 불이 하나씩 꺼집니다. 반납함 속 종이배에는 펼쳐진 책 그림과 작은 화살표가 그려져 있습니다.'
 ]:[
 '막차가 들어오기 직전, 대합실 벤치에서 봉투를 발견했습니다. 파란 우표 아래에는 “오늘 이 역에서 만나기로 한 분께”라고 쓰여 있습니다.',
 '역무실 불빛만 남은 늦은 밤입니다. 벤치 밑에서 편지 한 통이 바람에 밀려옵니다. 받는 사람 이름 대신 오늘 이 역에서 만나기로 했다는 말뿐입니다.'
 ])]);
 let node='entry',steps=[];function draw(){const n=data.nodes[node];if(n.ending){api.complete();shareText=`${data.title}: ${n.ending}\n${location.origin+location.pathname}`;replace(el('div',{class:'story-ending'},el('span',{class:'eyebrow'},'STORY END'),heading(n.ending),msg(n.text),msg(n.detail,'ending-note'),el('div',{class:'actions'},btn('다른 선택으로 다시',api.restart),btn('결말 공유',()=>share(shareText),'button secondary')),el('a',{href:`/guides/${id}/#solution`,class:'text-link'},'전체 경로와 풀이 보기 →')));return;}
const recommended=id==='night-library'?{entry:'book',book:'light',shelf:'book',light:'moon'}:{entry:'office',office:'poster',poster:'found',open:'kept'};const choices=el('div',{class:'story-choices'},...R.storyChoices(id,node,n.choices,api.roundSeed).map(([label,next],i)=>btn(`${String(i+1).padStart(2,'0')}  ${label}${difficulty==='easy'&&next===recommended[node]?' · 추천':''}`,()=>{steps.push(node);node=next;draw();},'story-choice')));replace(el('span',{class:'eyebrow'},`${steps.length+1}번째 장면`),revealTitle(data.title),msg(node==='entry'?opening:n.text,'story-text'),choices,msg('직접 만든 허구의 이야기입니다. 선택은 서버로 보내지 않습니다.','small-note'));}function start(){node=data.start;steps=[];draw();}start();api.onReset(api.restart);}
async function savePng(svg){const s=document.querySelector('[data-save-status]');s.textContent='이미지를 준비하고 있습니다.';const blob=new Blob([svg],{type:'image/svg+xml'}),url=URL.createObjectURL(blob);try{const image=new Image();await new Promise((ok,no)=>{image.onload=ok;image.onerror=no;image.src=url;});const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=900;const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,1200,900);const png=await new Promise(ok=>canvas.toBlob(ok,'image/png'));if(!png)throw Error('PNG');const fileUrl=URL.createObjectURL(png),a=el('a',{href:fileUrl,download:'piconori-'+root.dataset.game+'.png'},'저장 이미지 열기');a.click();const fallback=document.querySelector('[data-image-fallback]');fallback.replaceChildren(el('a',{href:fileUrl,target:'_blank',rel:'noopener',class:'text-link'},'저장 이미지 보기 →'));fallback.hidden=false;s.textContent='PNG 저장을 요청했습니다. 다운로드가 안 되면 아래 이미지 보기를 이용하세요.';setTimeout(()=>URL.revokeObjectURL(fileUrl),300000);}catch{s.textContent='PNG 저장을 완료하지 못했습니다. 다른 브라우저에서 다시 시도해 주세요.';}finally{URL.revokeObjectURL(url);}}
function maker(id,api){const{el,btn,msg,replace,difficulty}=api;const visible=v=>id==='room-maker'?[v.palette,v.object,v.poster]:[v.palette,v.avatar];
 const challenge=fresh(id+':'+difficulty,s=>R.maker(s,id==='room-maker'),p=>[visible(p.initial),visible(p.target)]);let{palette,object,poster,avatar}=challenge.initial,nickname='오늘의 나';const preview=el('div',{class:'maker-preview'}),controls=el('div',{class:'maker-controls'}),isRoom=id==='room-maker';const target=challenge.target,names={objects:['포근한 소파','작은 책상','가득한 책장'],posters:['둥근 해','초록 산','보라 선'],avatars:['사람','고양이','로봇']},goal=status(''),goalCard=el('div',{class:'maker-goal'}),goalText=palettes[target.palette].name+' · '+(isRoom?names.objects[target.object]+' · '+names.posters[target.poster]:names.avatars[target.avatar]),playing=difficulty==='easy';let remembered=playing,matched=false,cleared=false;if(!playing){goalCard.append(msg('맞출 조건: '+goalText));if(difficulty==='hard')goalCard.append(btn('기억했어요 · 조건 가리기',()=>{remembered=true;goalCard.replaceChildren(msg('기억한 배경과 '+(isRoom?'가구·액자':'캐릭터')+'를 맞춰 보세요.'));update();}));else remembered=true;}const output=()=>isRoom?roomSvg({palette,object,poster}):profileSvg({palette,avatar,nickname});function update(){const img=new Image();img.alt=isRoom?'선택한 색·가구·액자로 만든 방':'선택한 캐릭터·색·닉네임으로 만든 카드';img.width=600;img.height=450;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(output());preview.replaceChildren(img);if(difficulty!=='easy'){matched=remembered&&palette===target.palette&&(isRoom?object===target.object&&poster===target.poster:avatar===target.avatar);if(matched&&!cleared){cleared=true;api.complete();goalCard.replaceChildren();}goal.textContent=cleared?(matched?'조건을 모두 맞췄어요!':'미션 완료 · 자유롭게 꾸미는 중'):remembered?'조건에 맞게 선택해 보세요.':'조건을 먼저 기억하고 가리기 버튼을 누르세요.';goal.classList.toggle('final-status',cleared);}document.querySelector('[data-image-fallback]')?.setAttribute('hidden','');}
function choices(label,names,change,selected){const group=el('fieldset',{},el('legend',{},label)),row=el('div',{class:'option-row'});names.forEach((name,i)=>{const b=btn(name,()=>{for(const item of row.children)item.setAttribute('aria-pressed','false');b.setAttribute('aria-pressed','true');change(i);update();},'option');b.setAttribute('aria-pressed',String(i===selected));row.append(b);});group.append(row);controls.append(group);}
choices('배경색',palettes.map(p=>p.name),i=>palette=i,palette);if(isRoom){choices('가구',['포근한 소파','작은 책상','가득한 책장'],i=>object=i,object);choices('액자',['둥근 해','초록 산','보라 선'],i=>poster=i,poster);}else{choices('캐릭터',['사람','고양이','로봇'],i=>avatar=i,avatar);const input=el('input',{id:'card-nickname',type:'text',maxlength:'12',value:nickname,autocomplete:'off'});input.addEventListener('input',()=>{nickname=input.value;update();});controls.append(el('label',{for:'card-nickname'},'닉네임 · 최대 12자'),input,msg('공개해도 괜찮은 닉네임을 사용하세요.','small-note'));}
const save=btn('PNG 이미지 저장',()=>savePng(output()),playing?'button secondary':'button');
const finish=playing?btn('꾸미기 완료',()=>{
 const editing=controls.hidden;
 controls.hidden=!editing;
 api.complete(!editing);
 finish.textContent=editing?'꾸미기 완료':'계속 꾸미기';
 finish.classList.toggle('secondary',!editing);
 save.classList.toggle('secondary',editing);
 goal.textContent=editing?'':isRoom?'내 방이 완성됐어요!':'내 카드가 완성됐어요!';
 goal.classList.toggle('final-status',!editing);
 (editing?controls:preview).scrollIntoView({block:'center'});
}):null;
replace(heading(isRoom?'작은 방을 꾸며 보세요':'오늘의 나를 골라 보세요'),goalCard,goal,preview,controls,el('div',{class:'actions maker-actions'},finish,save),el('p',{'data-save-status':'',role:'status','aria-live':'polite'}),el('div',{'data-image-fallback':'',hidden:''}));update();api.onReset(api.restart);}
function numbers(api){const{el,btn,msg,status,replace,result,difficulty,setCleanup}=api;let start=0,next=1,mistakes=0,active=false,clicks=[];async function begin(){const duel=api.duel.active,session=duel?null:await rankStart(numberRankKey(difficulty));if(session?.cancelled||session?.blocked)return;const gameDay=session?.day||day,puzzle=duel?duelNumbers(api.duel.seed,difficulty):numberChallenge(session?.seed||crypto.randomUUID(),difficulty);next=1;mistakes=0;clicks=[];active=true;const board=el('div',{class:'play-grid','data-size':puzzle.size,style:'--size:'+puzzle.size}),state=status('다음 숫자: 1 · 실수 0회'),clock=el('p',{class:'clock','aria-label':'경과 시간'},'0.0초');for(const n of puzzle.board){const c=btn(String(n),async()=>{if(!active)return;clicks.push(n);if(n!==next){mistakes++;state.textContent='다음 숫자: '+next+' · 실수 '+mistakes+'회';return;}c.disabled=true;c.classList.add('done');next++;if(next>puzzle.count){active=false;const seconds=((performance.now()-start)/1000).toFixed(2);if(duel){api.duel.measure(Math.round(Number(seconds)*100),mistakes);result('숫자 순서 도전 완료','1~'+puzzle.count+' · 같은 숫자 배치');return;}result('기기 기록 '+seconds+'초',gameDay+' · 1~'+puzzle.count+' · 실수 '+mistakes+'회 · 서버에서 측정한 순위 기록과 차이가 날 수 있어요.');api.personalBest(difficulty,Number(seconds));const buttons=[...root.querySelectorAll('button'),...document.querySelectorAll('[data-reset]')];buttons.forEach(b=>b.disabled=true);try{await rankFinish({clicks});}finally{buttons.forEach(b=>{if(b.isConnected)b.disabled=false;});}}else state.textContent='다음 숫자: '+next+' · 실수 '+mistakes+'회';},'tile number-tile');board.append(c);}replace(heading('1 → '+puzzle.count+' 순서대로 누르세요'),msg(duel?'친구 대결 · 같은 숫자 배치':gameDay+' · 매번 새 무작위 배치','small-note'),clock,state,board);start=performance.now();const timer=setInterval(()=>{clock.textContent=((performance.now()-start)/1000).toFixed(1)+'초';},100),visibility=()=>{if(document.hidden&&active){active=false;rankCancel();replace(heading('기록을 중단했어요'),msg('다른 화면으로 이동했습니다. 다시 시작하면 새 기록을 잽니다.'),btn('다시 시작',api.restart));}};document.addEventListener('visibilitychange',visibility);setCleanup(()=>{active=false;clearInterval(timer);document.removeEventListener('visibilitychange',visibility);});}begin();}
function lock(api){const{el,btn,msg,status,replace,result,difficulty}=api,p=fresh('lock:'+difficulty,s=>lockChallenge(s,difficulty),v=>[v.answer]),length=p.answer.length;let tries=0;const clues=el('ol',{class:'clue-list'},...p.clues.map(c=>el('li',{},el('strong',{},c.guess.join(' ')),el('span',{},'제자리 '+c.exact+'개 · 다른 자리 '+c.misplaced+'개')))),input=el('input',{id:'lock-input',inputmode:'numeric',pattern:'[0-9]{'+length+'}',maxlength:String(length),autocomplete:'off',placeholder:length===3?'예: 012':'예: 0123','aria-describedby':'lock-rule'}),state=status('서로 다른 숫자 '+length+'개를 입력하세요.'),form=el('form',{},el('label',{for:'lock-input'},'내가 생각한 코드'),input,el('button',{type:'submit',class:'button'},'코드 확인'));form.addEventListener('submit',event=>{event.preventDefault();const v=input.value;if(v.length!==length||!/^[0-9]+$/.test(v)||new Set(v).size!==length){state.textContent='0~9 중 서로 다른 숫자 '+length+'개를 입력하세요. 첫 자리는 0도 가능합니다.';return;}tries++;if(v===p.answer.join('')){api.duel.measure(tries);result('자물쇠를 열었습니다!',day+' 논리 퍼즐 · '+tries+'번 확인 · 정답 '+v);}else if(!api.duel.active&&difficulty!=='hard'){
 const k=p.clues.findIndex(c=>{const f=feedback([...v].map(Number),c.guess);return f.exact!==c.exact||f.misplaced!==c.misplaced;});
 [...clues.children].forEach((li,i)=>li.classList.toggle('clue-conflict',i===k));
 state.textContent=v+'는 '+(k+1)+'번째 단서와 맞지 않아요. 노란 줄과 비교해 보세요.';
}else state.textContent=v+'는 모든 단서를 만족하지 않습니다. '+tries+'번 확인했습니다.';});replace(heading(length+'자리 자물쇠'),el('p',{id:'lock-rule'},'숫자와 위치가 맞으면 제자리, 숫자만 맞으면 다른 자리예요.'),...(difficulty==='easy'?[msg('첫 숫자 도움: '+p.answer[0])]:[]),clues,form,state,msg(api.duel.active?'친구와 같은 단서를 사용합니다.':'매번 새 문제입니다. 설명 페이지의 공통 풀이 예시는 실제 게임과 다른 문제입니다.','small-note'));}
function dailySolution(){const target=document.querySelector('[data-daily-solution]');if(!target)return;const p=lockPuzzle(day);const details=el('details',{},el('summary',{},`${day} 공통 풀이 예시 · 실제 게임과 다른 문제`),el('p',{},'정답: '+p.answer.join('')),el('ol',{},...p.clues.map(c=>el('li',{},`${c.guess.join('')} · 제자리 ${c.exact} / 다른 자리 ${c.misplaced}: ${c.before}개 후보 → ${c.after}개 후보`))),el('p',{},`모든 단서를 적용한 남은 코드는 ${solveClues(p.clues)[0].join('')} 하나입니다. 후보는 0~9에서 서로 다른 세 숫자를 고르는 720개로 시작합니다.`));target.append(details);}
if(root){try{const id=root.dataset.game,gameApi={root,quickRules,nextGame,personalBest,el,btn,msg,status,replace,result,share,day,onReset:fn=>{currentReset=fn;},setCleanup:fn=>{cleanup=fn;}};currentDuel=gameApi.duel=createDuel(games.find(g=>g.id===id),gameApi);if(levelGames[id])mountLevel(id,gameApi);else if(games.find(g=>g.id===id)?.kind==='test')mountExtra(id,gameApi);else mountGameDifficulty(id,gameApi,api=>{if(islandIds.includes(id))mountIsland(id,api);else if(api.duel?.active&&isMission(id))mission(id,api);else if(Object.hasOwn(stories,id))story(id,api);else if(['room-maker','profile-card'].includes(id))maker(id,api);else if(id==='number-rush')numbers(api);else if(id==='daily-lock')lock(api);else if(!mountMore(id,api))mountExtra(id,api);});document.querySelector('[data-reset]')?.addEventListener('click',()=>{cleanup();rankCancel();currentReset?.();});}catch(error){console.error(error);replace(heading('게임을 시작하지 못했어요'),msg('페이지를 새로고침하거나 다른 게임을 이용해 주세요.'),btn('다시 불러오기',()=>location.reload()));}}
dailySolution();
import {discover} from './discover.mjs';
discover(games,day,root?.dataset.game);
const randomGameIds=games.filter(g=>g.kind!=='test').map(g=>g.id);
let changingRandom=false;
function goRandom(event){
 if(changingRandom)return;
 const button=event.currentTarget;
 const ids=button.hasAttribute('data-surprise')&&button.dataset.gamesOnly!=='true'
  ?Array.from(document.querySelectorAll('[data-game-card]:not([hidden])'),c=>c.dataset.gameCard)
  :randomGameIds;
 if(!ids.length)return;
 changingRandom=true;button.disabled=true;button.setAttribute('aria-busy','true');
 const full=ids.length===randomGameIds.length&&ids.every(id=>randomGameIds.includes(id));
 const next=randomDestination(full?randomGameIds:ids,location.search,root?.dataset.game||'');
 location.assign(full?next.url:'/games/'+next.id+'/');
}
document.querySelector('[data-surprise]')?.addEventListener('click',goRandom);
document.querySelector('[data-random-next]')?.addEventListener('click',goRandom);
window.addEventListener('pageshow',()=>{
 changingRandom=false;
 for(const b of document.querySelectorAll('[aria-busy=true][data-surprise],[aria-busy=true][data-random-next]')){
  b.removeAttribute('aria-busy');b.disabled=b.hasAttribute('data-surprise')&&!document.querySelector('[data-game-card]:not([hidden])');
 }
});
document.querySelector('[data-share-link]')?.addEventListener('click',()=>share(document.title+'\n'+gameLink(location)));

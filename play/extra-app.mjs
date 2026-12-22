import {choiceOrder,postcards} from './taste-round.mjs';
import {lightRoute,slideRoute,neighborsOfBlank} from './puzzle-help.mjs';
import {gradedMaze} from './balance.mjs';
import {roll as duelRoll,legacyDuel} from './duel.mjs';
import {fresh,quizRound,quizBank} from './replay.mjs';
import {shuffle} from './core.mjs';
import * as D from './difficulty-generators.mjs';
import {readTop,writeTop,inviteTop} from './play-notes.mjs';
import {preferenceDetails,preferenceReport} from './preference-details.mjs';
import {newPreferenceTests} from './new-preferences.mjs';
import {pairDeck,slideBoard,slideMove,slideSolved,lightPuzzle,toggleLights,sudokuPuzzle,validSudoku,mathQuestions,sequenceQuestions,mazePuzzle,mazeMove,mazeRoute,wordQuestions,colorQuestions,preferenceResult,NEW_GAME_IDS} from './extra-core.mjs';
import {extraGames,preferenceTests} from './extra-content.mjs';
// Build the file before the tap so the system share sheet opens in the user gesture.
function cardShareData(blob,name){
 try{
  if(!blob||typeof navigator.share!=='function'||typeof navigator.canShare!=='function')return null;
  const data={files:[new File([blob],name,{type:'image/png'})]};
  return navigator.canShare(data)?data:null;
 }catch{return null;}
}
function cardShareButton(data,tip){
 const share=document.createElement('button');
 share.type='button';share.className='button secondary';share.textContent='이미지 공유';
 share.addEventListener('click',async()=>{
  if(share.disabled)return;
  share.disabled=true;
  try{
   await navigator.share(data);
   tip.textContent='저장 위치는 공유 메뉴에서 선택한 앱을 확인해 주세요.';
  }catch(error){
   tip.textContent=error.name==='AbortError'?'공유를 취소했어요. PNG 다운로드도 가능해요.':'공유 메뉴가 열리지 않으면 PNG 다운로드를 누르거나 그림을 길게 눌러 보세요.';
  }finally{share.disabled=false;}
 });
 return share;
}
// Draw the public-facing result only. The six individual answers stay off the image.
async function saveTasteCard(test,report,art,feedback,button,preview,openPreview,setCleanup){
 let url=null;
 button.disabled=true;
 try{
  await art.decode();
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext('2d'),ink='#191a32';
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const write=(str,x,y,size,width,c=ink)=>{
   ctx.fillStyle=c;ctx.textAlign='center';ctx.font='900 '+size+'px system-ui, sans-serif';
   ctx.fillText(str,x,y,width);
  };
  rect(0,0,1080,1350,ink);rect(20,20,1040,1310,'#fff9e9');
  write(test.name,540,110,46,940);
  const n=report.names.length;
  const w=n===3?720:n===2?840:928,height=Math.round(w*5/8),x=(1080-w)/2;
  rect(x-6,155,w+12,height+12,ink);ctx.drawImage(art,x,161,w,height);
  const labelY=height+230;
  write(n===1?'나의 취향':'함께 나온 취향 '+n+'가지',540,labelY,36,910,'#5346bf');
  report.names.forEach((name,i)=>{
   const mid=n===3?778+143*i:n===2?872+170*i:981;
   write(name,540,mid,n===1?80:n===2?62:52,930);
   write(postcards[test.id].lines[report.winners[i]],540,mid+(n===1?68:53),n===1?43:39,936,'#45445d');
  });
  for(let x=70;x<993;x+=31)rect(x,1154,16,4,ink);
  write('피코노리   /   취향 테스트',540,1255,40,850);
  const blob=typeof canvas.toBlob==='function'
   ?await new Promise(resolve=>canvas.toBlob(resolve,'image/png')):null;
  if(!button.isConnected)return;
  const name='피코노리-'+test.id+'.png';
  const link=document.createElement('a');
  if(blob?.size&&URL.createObjectURL)url=URL.createObjectURL(blob);
  link.href=url||canvas.toDataURL('image/png');
  link.download=name;link.textContent='PNG 다운로드';link.className='button';
  const image=new Image();
  image.src=link.href;image.alt=test.name+' 결과 카드 · '+report.names.join(', ');
  await image.decode();
  if(!button.isConnected)return;
  const tip=document.createElement('p');
  tip.setAttribute('role','status');
  const data=cardShareData(blob,name);
  tip.textContent=data?'그림을 길게 누르거나 이미지 공유 메뉴에서 저장 방법을 선택하세요.':'휴대폰에서는 그림을 길게 눌러 저장할 수도 있어요.';
  link.addEventListener('click',()=>{
   tip.textContent='다운로드 목록을 확인해 주세요. 파일이 없으면 위 그림을 길게 눌러 저장해 보세요.';
  });
  preview.replaceChildren(image,tip,link);
  if(data)preview.append(cardShareButton(data,tip));
  if(url){
   const fileURL=url;
   setCleanup(()=>URL.revokeObjectURL(fileURL));
   url=null;
  }
  openPreview();
 }catch{feedback.textContent='그림을 만들지 못했어요. 카드 저장을 다시 눌러 보세요.';}
 finally{if(url)URL.revokeObjectURL(url);button.disabled=false;}
}
export function mountExtra(id,api){
 const {el,btn,msg,status,replace,result,share,day,setCleanup}=api,difficulty=api.difficulty||'normal',root=api.root;
 const h=text=>el('h2',{},text),note=text=>msg(text,'small-note'),grid=(size,cls='')=>el('div',{class:'play-grid '+cls,'data-size':size,style:`--size:${size}`}),key=id+':'+difficulty;
 const again=()=>api.restart?api.restart():mountExtra(id,api);api.onReset(again);
 const intro=(title,text,fn)=>api.skipIntro?fn():replace(h(title),msg(text),btn('시작하기',fn));
 const test=[...newPreferenceTests,...preferenceTests].find(t=>t.id===id);
 if(test){
  let index=0,answers=[],order=[],editing=false;
  const card=postcards[id];
  const related=[...newPreferenceTests,...preferenceTests].find(t=>t.id===card.next);
  function beginTest(){
   index=0;answers=[];order=choiceOrder();editing=false;clearShare();show();
  }
  const total=test.questions.length;
  const friend=inviteTop(location.hash);
  const nameOf=i=>test.profiles[i].name;
  function restore(top){
   return {winners:top,names:top.map(nameOf),primary:top.map(i=>({name:nameOf(i),...preferenceDetails[id][i]})),secondary:[]};
  }
  function comparison(top){
   if(!friend.length)return null;
   const common=friend.filter(i=>top.includes(i)).map(nameOf);
   return el('section',{class:'taste-match'},el('h3',{},common.length?'우리 둘의 공통 취향':'서로 다른 취향이 나왔어요'),
    common.length?el('strong',{},common.join(' · ')):null,el('p',{},'친구  ·  '+friend.map(nameOf).join(' · ')),
    el('p',{},'나  ·  '+top.map(nameOf).join(' · ')),
    el('small',{},card.ask));
  }
  const artSrc=root.closest('#game-panel').querySelector('.cart-sleeve img').getAttribute('src');
  const picture=(cls='taste-art')=>el('img',{class:cls,src:artSrc,width:320,height:200,alt:''});
  const action=(label,fn,cls='button')=>btn(label,fn,cls);
  const scrollStage=target=>{
   target.tabIndex=-1;target.focus({preventScroll:true});
   root.scrollIntoView({block:'start',behavior:'instant'});
  };
  function clearShare(){
   const box=document.querySelector('[data-share-output]');
   if(box){box.hidden=true;box.value='';}
   const status=document.querySelector('[data-share-status]');
   if(status)status.textContent='';
  }
  function start(){
   index=0;answers=[];editing=false;clearShare();
   const top=readTop(id);
   const cover=el('div',{class:'taste-cover'},picture(),el('div',{class:'taste-copy'},
    el('div',{class:'taste-kicker'},total+'문항 · '+test.time),h(test.name),msg(test.desc),
    friend.length?el('p',{class:'taste-invite'},'친구가 비교 링크를 보냈어요. 결과에서 겹치는 취향을 확인하세요.'):null,
    action('테스트 시작',beginTest,'button taste-start'),
    top.length?action('보관한 결과 보기',()=>finish(restore(top)),'button secondary taste-reopen'):null,
    note('답변은 이 화면에서만 사용하고 저장하지 않아요.')));
   replace(cover);
  }
  function show(){
   if(index===total)return finish();
   const q=test.questions[index],prompt=h(q.prompt);
   const current=index;
   const meter=el('div',{class:'taste-meter',role:'progressbar','aria-label':'현재 질문','aria-valuemin':'1','aria-valuemax':total,'aria-valuenow':index+1},
    ...test.questions.map((_,i)=>el('span',{class:i===index?'current':i<index||editing?'filled':'','aria-hidden':'true'})));
   const counter=el('span',{class:'taste-index'},el('b',{},String(index+1).padStart(2,'0')),' / '+String(total).padStart(2,'0'));
   const opts=el('div',{class:'taste-choices'},...order[index].map((direction,i)=>{
    const text=q.options[direction];
    const key=el('span',{'aria-hidden':'true',class:'taste-letter'},String.fromCharCode(65+i));
    const b=action('',()=>{
     if(!b.isConnected||current!==index)return;
     answers[current]=direction;
     if(editing){editing=false;index=total;return finish();}
     index++;show();
    },'taste-answer');
    b.append(key,el('span',{},text));b.setAttribute('aria-pressed',String(direction===answers[index]));b.setAttribute('aria-label',text);
    return b;
   }));
   const back=editing?action('수정 취소',()=>{editing=false;index=total;finish();},'taste-prev')
    :action('이전 질문',()=>{index--;show();},'taste-prev');
   back.disabled=!editing&&!index;back.setAttribute('aria-label',back.textContent);
   const body=el('section',{class:'taste-question'},
    el('div',{class:'taste-caption'},picture('taste-mini'),el('strong',{},test.name),counter),
    meter,prompt,opts,el('div',{class:'taste-foot'},back,note(editing?'고르면 결과가 다시 계산돼요.':index===total-1?'선택하면 결과가 나와요.':'하나를 고르면 다음으로 넘어가요.')));
   replace(body);scrollStage(prompt);
  }
  function finish(kept=null){
   const report=kept||preferenceReport(test,answers),names=report.names.join(' · ');
   const invite=location.origin+location.pathname+'#taste='+report.winners.join('');
   const title=h(names),art=picture();
   const caption=report.winners.length===1?el('p',{class:'taste-line'},card.lines[report.winners[0]]):null;
   const subtitle=kept?'이 기기에 보관한 유형이에요.':report.primary.length>1?
    '여섯 답에서 '+report.primary.length+'가지 취향이 '+report.primary[0].count+'번씩 나란히 나왔어요.':
    report.primary[0].count===total?'여섯 번 모두 같은 취향을 골랐어요.':
    '여섯 번 중 '+report.primary[0].count+'번 골랐어요.'+(report.secondary.length===1?' 그다음은 ‘'+report.secondary[0].name+'’ 취향을 '+report.secondary[0].count+'번 골랐어요.':'');
   const evidenceList=items=>el('ul',{class:'result-evidence'},...items.map(e=>el('li',{},el('p',{},e.question),el('blockquote',{},e.answer))));
   const directions=report.primary.map((p,i)=>el('article',{class:'result-direction'},
    el('div',{class:'result-direction-title'},el('h3',{},p.name),kept?null:el('span',{},p.count+' / '+total+'회')),
    report.primary.length>1?el('p',{class:'taste-line'},card.lines[report.winners[i]]):null,
    msg(p.meaning),el('p',{class:'result-scene'},p.scene),
    el('h4',{},'오늘 해볼 두 가지'),el('ol',{class:'result-ideas'},...p.ideas.map(text=>el('li',{},text))),
    kept?null:el('details',{class:'taste-fold'},el('summary',{},'이 취향으로 이어진 답 '+p.evidence.length+'개'),evidenceList(p.evidence))));
   const secondary=report.secondary.length?el('section',{class:'result-secondary'},
    el('h3',{},'함께 나타난 다른 취향'),...report.secondary.map(p=>el('article',{},
     el('h4',{},p.name+' · '+p.count+' / '+total+'회'),
     el('p',{},'‘'+p.evidence[0].question+'’에 고른 답은 ‘'+p.evidence[0].answer+'’입니다.'),
     el('p',{class:'result-secondary-idea'},p.idea)))):null;
   const counts=kept?null:el('ul',{class:'taste-counts'},...report.distribution.map((p,i)=>
    el('li',{class:report.winners.includes(i)?'primary':''},el('span',{},p.name),
     el('div',{'aria-hidden':'true'},...test.questions.map((_,j)=>el('i',{class:j<p.count?'hit':''}))),
     el('strong',{},p.count+'회'))));
   const choices=kept?null:el('details',{class:'taste-fold result-all-answers'},
    el('summary',{},'답 확인 · 한 문항만 수정하기'),
    el('ol',{class:'taste-review'},...report.evidence.map((e,i)=>{
     const b=action('',()=>{editing=true;index=i;show();},'taste-edit');
     b.append(el('span',{},(i+1)+'. '+e.question),el('strong',{},e.answer),
      el('small',{},'→ '+nameOf(e.direction)),el('b',{},'수정'));
     return el('li',{},b);
    })),
    note('각 답에 해당하는 취향에 1점씩 더해요. 동점은 모두 표시하고, 0회는 이번에 고르지 않았다는 뜻이에요. 수정해도 보관한 유형과 보낸 링크는 바뀌지 않아요.'));
   const shareResult=async()=>{await share(test.name+'\n내 취향은 '+names+'!\n여섯 가지를 고르고 나랑 비교해 봐요.\n'+invite);
    const status=document.querySelector('[data-share-status]')?.textContent||'';
    feedback.textContent=status;
    if(status.includes('직접 복사'))document.querySelector('[data-share-output]')?.scrollIntoView({block:'center'});
   };
   const preview=el('div',{class:'taste-print',hidden:'',id:'taste-print'});
   const feedback=el('p',{class:'taste-feedback',role:'status'}),save=action('카드 저장',()=>{
    if(preview.hidden){
     if(preview.childElementCount)return openPreview();
     return saveTasteCard(test,report,art,feedback,save,preview,openPreview,setCleanup);
    }
    preview.hidden=true;save.textContent='카드 저장';save.setAttribute('aria-expanded','false');
   },'button secondary');
   function openPreview(){
    preview.hidden=false;save.textContent='카드 닫기';save.setAttribute('aria-expanded','true');
    feedback.textContent='';
    preview.scrollIntoView({block:'nearest',behavior:'instant'});
   }
   save.setAttribute('aria-controls','taste-print');save.setAttribute('aria-expanded','false');
   const isKept=()=>readTop(id).join('')===report.winners.join('');
   const keepButton=action('',()=>{
    const removing=isKept();
    if(!writeTop(id,removing?[]:report.winners)){
     keepNote.textContent='브라우저 저장이 제한되어 있어요. 카드 저장을 이용해 주세요.';return;
    }
    updateKeep();
    keepNote.textContent=removing?'보관을 해제했어요.':'이 브라우저에 유형만 보관했어요. 테스트 목록에서 다시 볼 수 있어요.';
   },'taste-keep');
   function updateKeep(){
    const on=isKept();
    keepButton.textContent=on?'보관 해제':readTop(id).length?'이 결과로 교체':'이 기기에 보관';
    keepButton.setAttribute('aria-pressed',String(on));
   }
   updateKeep();
   const keepNote=el('small',{role:'status'},'이 브라우저에 유형만 남아요. 개별 답은 저장하지 않아요.');
   const keepRow=el('div',{class:'taste-keep-row'},keepButton,keepNote);
   const overview=el('header',{class:'taste-outcome'},art,el('div',{class:'taste-summary'},note(test.name+' · 나의 취향'),title,
    caption,msg(subtitle),
    el('div',{class:'actions'},action('결과 공유',shareResult),save),feedback,preview,
    el('p',{class:'taste-hint'},'친구에게는 대표 취향만 공유돼요. 개별 답은 보이지 않아요.')));
   const block=el('div',{class:'preference-report'},overview,
    el('div',{class:'taste-reading'},comparison(report.winners),choices,keepRow,
     kept?null:el('section',{class:'taste-score'},el('h3',{},'내가 고른 여섯 답'),counts),
     ...directions,secondary,
     friend.length?null:el('section',{class:'taste-conversation'},el('h3',{},'친구와 이야기해 봐요'),el('p',{},card.ask)),
     note('이번에 고른 답으로 즐기는 취향 놀이예요. 성격이나 능력을 진단하지 않아요.'),
     el('div',{class:'actions'},action('다시 해보기',beginTest,'button secondary'),
      el('a',{class:'button',href:'/?type=test#games'},'다른 테스트 보기')),
     el('a',{class:'taste-next',href:'/games/'+related.id+'/'},
      el('span',{},el('small',{},'이어서 해볼 테스트'),el('strong',{},related.name)),el('b',{'aria-hidden':'true'},'→'))));
   replace(block);scrollStage(title);
  }
  api.onReset(()=>{start();scrollStage(root.querySelector('h2'));});start();return true;
 }
 if(!NEW_GAME_IDS.includes(id))return false;
 if(id==='reaction-signal'){
 const rounds=D.choose(difficulty,3,4,5),windowMs=D.choose(difficulty,2500,1500,800);let records=[];const begin=()=>{records=[];wait();};function wait(){let timer,expiry,ready=0,phase='waiting';const state=status('준비 중… 초록 신호와 “지금!”을 기다리세요.'),target=btn('기다리세요',()=>{if(phase==='waiting'){phase='early';clearTimeout(timer);target.disabled=true;state.textContent='신호보다 먼저 눌렀어요. 이번 기록은 세지 않습니다.';retry.hidden=false;}else if(phase==='ready'){const ms=Math.round(performance.now()-ready);if(windowMs&&ms>windowMs){phase='early';clearTimeout(expiry);target.disabled=true;state.textContent='이번 반응 창이 끝났어요. 다시 도전하세요.';retry.hidden=false;return;}clearTimeout(expiry);records.push(ms);phase='done';target.disabled=true;state.textContent=`이번 기록 ${ms}ms`;next.hidden=false;}},'reaction-target waiting');const retry=btn('다시 기다리기',wait),next=btn(records.length===rounds-1?'전체 기록 보기':'다음 신호',()=>{if(records.length===rounds){const average=Math.round(records.reduce((a,b)=>a+b,0)/rounds);api.duel.measure(average);result(`평균 ${average}ms`, `기록: ${records.join(' · ')}ms. 화면·입력 환경이 포함된 오락 기록입니다.`,begin);}else wait();});retry.hidden=true;next.hidden=true;replace(h(`초록 신호 · ${records.length+1}/${rounds}`),state,target,retry,next);timer=setTimeout(()=>{if(phase!=='waiting')return;phase='ready';target.textContent='지금!';target.className='reaction-target ready';ready=performance.now();state.textContent='초록 신호입니다. 지금 버튼을 누르세요.';if(windowMs)expiry=setTimeout(()=>{if(phase==='ready'){phase='early';target.disabled=true;state.textContent='반응 시간이 지났어요. 다시 기다려 보세요.';retry.hidden=false;}},windowMs);},fresh(key,()=>1200+Math.floor(duelRoll()*1800)));const hidden=()=>{if(document.hidden){replace(h('신호 도전을 멈췄어요'),msg('다른 화면으로 이동했습니다. 처음부터 다시 시작할 수 있습니다.'),btn('처음부터 다시',again));}};document.addEventListener('visibilitychange',hidden);setCleanup(()=>{clearTimeout(timer);clearTimeout(expiry);document.removeEventListener('visibilitychange',hidden);});}intro('초록 신호를 기다려요','신호 뒤 큰 버튼을 눌러 평균 반응 시간을 확인합니다.',begin);return true;
 }
 if(id==='matching-pairs'){
 let cards,opened=[],matched=new Set(),moves=0,busy=false,timer;function begin(){cards=fresh(key,s=>D.pairs(s,difficulty),cards=>[cards.map(c=>c.value)]);opened=[];matched=new Set();moves=0;busy=false;draw();}function draw(){const board=grid(4),state=status(`찾은 짝 ${matched.size/2}/${cards.length/2} · 선택 ${moves}회`);cards.forEach((card,i)=>{const b=btn(matched.has(i)||opened.includes(i)?card.value:'?',()=>{if(busy||matched.has(i)||opened.includes(i))return;opened.push(i);b.textContent=card.value;b.setAttribute('aria-label',`${i+1}번 카드 ${card.value}`);b.classList.add('chosen');if(opened.length===2){moves++;busy=true;const[a,c]=opened;if(cards[a].value===cards[c].value){matched.add(a);matched.add(c);opened=[];busy=false;if(matched.size===cards.length)return api.duel.measure(moves),result((cards.length/2)+'쌍을 모두 찾았어요',`${moves}회 선택으로 완료했습니다. 같은 두 장을 고르면 한 번으로 셉니다.`,begin);draw();}else{state.textContent=`다른 카드예요. 선택 ${moves}회`;timer=setTimeout(()=>{opened=[];busy=false;draw();},D.choose(difficulty,1500,1000,600));}}},'tile pair-card');b.setAttribute('aria-label',matched.has(i)?`${i+1}번 카드 ${card.value} 완성`:`${i+1}번 닫힌 카드`);if(matched.has(i)){b.disabled=true;b.classList.add('done');}board.append(b);});replace(h('기억하며 짝을 찾아요'),state,board);setCleanup(()=>clearTimeout(timer));}intro('열두 장, 여섯 쌍','두 장씩 뒤집어 같은 글자끼리 연결하세요.',begin);return true;
 }
 if(id==='slide-eight'||id==='lights-out'){
  const slide=id==='slide-eight',assisted=!api.duel?.active&&difficulty!=='hard';
  let board,puzzle,history=[],moves=0,hints=0;
  function begin(){
   puzzle=slide?{board:fresh(key,s=>D.slide(s,difficulty))}:fresh(key,s=>D.lights(s,difficulty),p=>[p.board]);
   board=[...puzzle.board];history=[];moves=0;hints=0;draw();
  }
  function draw(){
   const panel=grid(3,slide?'slide-puzzle':'lights-puzzle'),legal=slide?neighborsOfBlank(board):[];
   const info=status(slide?'이동 '+moves+'회 · 빈칸 옆 숫자를 눌러요.':'선택 '+moves+'회 · 켜진 불 '+board.filter(Boolean).length+'개');
   function play(i){
    if(slide&&!legal.includes(i)){info.textContent='빈칸과 변을 맞댄 숫자를 고르세요.';return;}
    if(assisted)history.push(slide?board:i);
    board=slide?slideMove(board,i):toggleLights(board,i);
    moves++;
    if(slide?slideSolved(board):board.every(v=>!v)){
     api.duel.measure(moves);
     const best=slide?slideRoute(puzzle.board).length:puzzle.moves.length;
     const detail=(moves===best?'최소 횟수로 성공! ':'완성! ')+moves+'회 · 최단 '+best+'회'+(hints?' · 힌트 '+hints+'회':'');
     return result(slide?'숫자를 제자리에!':'아홉 불빛을 모두 껐어요',detail,begin);
    }
    draw();
   }
   board.forEach((v,i)=>{
    const cls=slide?'number-tile'+(!v?' blank':legal.includes(i)?' movable':''):'light-tile '+(v?'on':'off');
    const b=btn(slide?(v?String(v):''):(v?'●':'○'),()=>play(i),'tile '+cls);
    b.disabled=slide&&!v;
    b.setAttribute('aria-label',slide?(v?'숫자 '+v:'빈칸'):(i+1)+'번 칸 '+(v?'켜짐':'꺼짐'));
    panel.append(b);
   });
   const controls=[];
   if(assisted){
    const undo=btn('한 수 되돌리기',()=>{
     if(!history.length)return;
     board=slide?history.pop():toggleLights(board,history.pop());moves--;draw();
    },'button secondary');
    undo.disabled=!history.length;
    const hint=btn('한 수 힌트',()=>{
     const route=slide?slideRoute(board):lightRoute(puzzle.moves,history);
     const pos=slide?board.indexOf(route[0]):route[0];
     panel.children[pos].classList.add('move-hint');
     info.textContent=(slide?'빈칸으로 옮길 숫자 '+board[pos]:(Math.floor(pos/3)+1)+'행 '+(pos%3+1)+'열을 눌러요.')+' · 남은 최단 '+route.length+'회';
     hint.disabled=true;hints++;
    },'button secondary');
    controls.push(undo,hint);
   }
   if(!api.duel?.active)controls.push(btn('새 배치',again,'button secondary'));
   replace(h(slide?'1 · 2 · 3 / 4 · 5 · 6 / 7 · 8 · 빈칸':'누른 칸과 상하좌우를 뒤집어요'),info,panel,controls.length?el('div',{class:'actions puzzle-tools'},...controls):null,
    slide?el('details',{},el('summary',{},'목표 배치 보기'),msg('1 2 3\n4 5 6\n7 8 빈칸')):null);
  }
  begin();return true;
 }
 if(id==='mini-sudoku'){
 let puzzle,values,hints;function begin(){puzzle=fresh(key,s=>sudokuPuzzle(s,D.choose(difficulty,4,7,10)),p=>[p.board]);values=[...puzzle.board];hints=0;draw();}function draw(){const panel=grid(4,'sudoku-board'),state=status(`1~4를 한 번씩 채우세요. 힌트 ${hints}회 사용`);values.forEach((v,i)=>{const box=el('div',{class:'sudoku-cell'+(puzzle.board[i]?' given':'')});if(puzzle.board[i])box.append(el('span',{},String(v)));else{const input=el('input',{type:'text',inputmode:'numeric',maxlength:'1',value:v?String(v):'','aria-label':`${Math.floor(i/4)+1}행 ${i%4+1}열`});input.addEventListener('input',()=>{input.value=input.value.replace(/[^1-4]/g,'');values[i]=Number(input.value)||0;});box.append(input);}panel.append(box);});replace(h('가로·세로·작은 상자에 1~4'),panel,state,el('div',{class:'actions'},btn('정답 확인',()=>{if(validSudoku(values))result('작은 스도쿠 완성',`규칙을 모두 만족했습니다. 힌트 ${hints}회 사용.`,begin);else state.textContent=values.includes(0)?'아직 빈칸이 있습니다.':'겹치는 숫자가 있습니다. 가로·세로·2×2 상자를 다시 보세요.';}),btn('한 칸 힌트',()=>{const i=values.findIndex((v,i)=>v!==puzzle.solution[i]);if(i<0){state.textContent='모든 칸이 채워졌습니다. 정답 확인을 눌러 보세요.';return;}values[i]=puzzle.solution[i];hints++;draw();},'button secondary')));}intro('작지만 제대로 된 스도쿠','가로·세로·2×2 상자마다 1~4가 한 번씩 들어갑니다.',begin);return true;
 }
 if(['arithmetic-pick','pattern-next','color-rule'].includes(id)){
 let items,index=0,score=0;function begin(){items=quizRound(key,s=>id==='arithmetic-pick'?D.math(s,difficulty):id==='pattern-next'?D.sequences(s,difficulty):D.colorRules(s,difficulty));index=0;score=0;draw();}function draw(){const q=items[index],state=status('보기 하나를 골라 주세요.'),options=el('div',{class:'quiz-options'});let prompt,why;if(id==='arithmetic-pick'){prompt=h(q.prompt+' = ?');why=q.prompt+' = '+q.answer;}else if(id==='pattern-next'){prompt=el('div',{},note(difficulty==='easy'?'규칙 범위: 같은 수 더하기':difficulty==='hard'?'규칙 범위: 세제곱수에 같은 수 더하기 / 두 수를 번갈아 더하기':'규칙 범위: 같은 수 더하기 / 두 배 / 제곱수에 같은 수 더하기'),h(q.values.join(' · ')+' · ?'));why=q.why+' 다음 수는 '+q.answer+'입니다.';}else{prompt=el('div',{},el('p',{class:'rule-badge'},q.rule==='ink'?'이번 기준: 잉크 색':'이번 기준: 글자 뜻'),el('p',{class:'color-word',style:`color:${q.ink.css}`},q.word));why=`글자 뜻은 ${q.word}, 잉크 색은 ${q.ink.name}입니다. 이번 기준의 정답은 ${q.answer}입니다.`;}const next=btn('다음 문제',()=>{index++;if(index===items.length){api.duel.measure(score);result(`${score} / ${items.length}문제 정답`,'각 문제의 안내 기준으로 확인한 오락용 기록입니다.',begin);}else draw();});next.hidden=true;let answered=false;q.choices.forEach(c=>options.append(btn(String(c),()=>{if(answered)return;answered=true;const ok=c===q.answer;if(ok)score++;for(const b of options.children)b.disabled=true;state.textContent=(ok?'맞았습니다. ':'다른 답이에요. ')+why;next.hidden=false;},'button secondary')));replace(note(`${index+1} / ${items.length}문제`),prompt,options,state,next);}intro(extraGames.find(g=>g.id===id).name,'규칙을 읽고 보기 하나를 고르세요. 정답 뒤에는 이유가 나옵니다.',begin);return true;
 }
 if(id==='maze-path'){
 let puzzle,position,moves,showHint=false;function begin(){puzzle=fresh(key,s=>(legacyDuel()?mazePuzzle:gradedMaze)(s,D.choose(difficulty,4,5,7)),p=>[p.walls]);reset();}function reset(){position=0;moves=0;showHint=false;draw();}function move(d){const to=mazeMove(puzzle,position,d);if(to===position){const s=root.querySelector('[role=status]');s.textContent='벽으로 막힌 방향입니다.';return;}position=to;moves++;if(position===puzzle.size*puzzle.size-1)return api.duel.measure(moves),result('미로를 통과했어요',`${moves}칸 이동했습니다.${showHint?' 경로 힌트를 사용했습니다.':''}`,begin);draw();}function draw(){const panel=grid(puzzle.size,'maze-board'),route=mazeRoute(puzzle);panel.setAttribute('tabindex','0');panel.setAttribute('aria-label','미로 판. 화살표 키로 이동할 수 있습니다.');puzzle.walls.forEach((walls,i)=>{const c=el('div',{class:'maze-cell'+(i===position?' player':'')+(showHint&&route.includes(i)?' route':''),style:weights(walls),'aria-label':`${i+1}번 칸${i===position?' 현재 위치':''}${i===puzzle.size*puzzle.size-1?' 도착점':''}`},i===position?'●':i===puzzle.size*puzzle.size-1?'★':'');panel.append(c);});const directions=el('div',{class:'dpad'},...[[0,'↑ 위'],[3,'← 왼쪽'],[2,'↓ 아래'],[1,'→ 오른쪽']].map(([d,t])=>btn(t,()=>move(d),'button secondary')));replace(h('왼쪽 위에서 오른쪽 아래로'),status(`현재 ${position+1}번 칸 · 이동 ${moves}회`),panel,directions,el('div',{class:'actions'},btn('새 미로',again,'button secondary'),btn(showHint?'힌트 숨기기':'길 힌트 보기',()=>{showHint=!showHint;draw();},'button secondary')),showHint?note('출발점부터의 경로: '+route.map(n=>n+1).join(' → ')):note('모바일은 방향 버튼, 키보드는 미로 판을 선택한 뒤 화살표를 사용하세요.'));const key=e=>{const d={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key];if(d===undefined||document.activeElement!==panel)return;e.preventDefault();move(d);root.querySelector('.maze-board')?.focus();};document.addEventListener('keydown',key);setCleanup(()=>document.removeEventListener('keydown',key));}function weights(walls){return walls.map((v,i)=>`border-${['top','right','bottom','left'][i]}: ${v?'3px solid #39324e':'1px solid #eee9f4'}`).join(';');}intro('작은 미로의 출구','벽을 피하고 별이 있는 오른쪽 아래 칸에 도착하세요.',begin);return true;
 }
 if(id==='word-pieces'){
 let items,index,chosen,checks,take;function begin(){items=Array(D.choose(difficulty,3,5,7));take=quizBank(key,D.wordBank(difficulty));index=0;chosen=[];checks=0;draw();}function draw(){if(!items[index]){
     const [answer,hint]=take(index),pieces=shuffle([...answer].map((value,id)=>({value,id})),duelRoll);
     if(pieces.map(p=>p.value).join('')===answer)pieces.push(pieces.shift());
     items[index]={answer,hint,pieces};
    }
    const q=items[index],tiles=el('div',{class:'word-pieces'}),answer=el('p',{class:'word-answer','aria-live':'polite'},chosen.map(i=>q.pieces[i].value).join('')||'조각을 골라 주세요'),state=status('힌트를 읽고 순서대로 고릅니다.');q.pieces.forEach((piece,i)=>{const b=btn(piece.value,()=>{chosen.push(i);draw();},'button secondary');b.disabled=chosen.includes(i);b.setAttribute('aria-label',`${i+1}번 조각 ${piece.value}`);tiles.append(b);});const check=btn('단어 확인',()=>{checks++;const text=chosen.map(i=>q.pieces[i].value).join('');if(text!==q.answer){if(difficulty==='hard'||api.duel?.active){state.textContent='순서가 달라요. 조각을 다시 놓아 보세요.';}else{const keep=[...q.answer].findIndex((v,i)=>v!==[...text][i]);chosen=chosen.slice(0,keep);draw();root.querySelector('[role=status]').textContent=keep?'앞 '+keep+'글자는 맞았어요. 남은 조각을 다시 골라요.':'첫 글자부터 다시 골라 보세요.';}return;}index++;chosen=[];if(index===items.length){api.duel.measure(checks);result(items.length+'단어를 완성했어요',`총 ${checks}번 확인했습니다.`,begin);}else draw();});check.disabled=chosen.length!==q.pieces.length;replace(note(`${index+1} / ${items.length}단어`),h(q.hint),answer,tiles,state,el('div',{class:'actions'},btn('한 조각 되돌리기',()=>{chosen.pop();draw();},'button secondary'),btn('조각 다시 놓기',()=>{chosen=[];draw();},'button secondary'),check));}intro('한글 조각을 연결해요','힌트가 가리키는 단어를 순서대로 완성하세요.',begin);return true;
 }
 return false;
}

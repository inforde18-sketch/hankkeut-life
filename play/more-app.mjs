import {soloGoals,ladderNext,knightNext} from './first-play.mjs';
import {towerRoute} from './puzzle-help.mjs';
import {pressure,resolveDraw} from './balance.mjs';
import {pipeGame} from './pipe-game.mjs';
import {snakeMs,roll as duelRoll} from './duel.mjs';
import {fresh,drawOne,quizBank} from './replay.mjs';
import {newPuzzle} from './rounds.mjs';
import * as D from './difficulty-generators.mjs';
import * as C from './more-core.mjs';
import {moreGames} from './more-content.mjs';
import {random} from './core.mjs';
export function mountMore(id,api){
 const key=id+':'+(api.difficulty||'normal'),nextPuzzle=()=>newPuzzle(id,api.difficulty||'normal');
 const opening=options=>drawOne(key,[null,...options]);
 const meta=moreGames.find(g=>g.id===id);if(!meta)return false;
 const{el,btn,msg,status,replace,result,setCleanup}=api,root=api.root,difficulty=api.difficulty||'normal';
 const h=t=>el('h2',{},t),note=t=>msg(t,'small-note'),again=()=>api.restart?api.restart():mountMore(id,api);api.onReset(again);
 const grid=(n,values,action,label,cls='')=>{const g=el('div',{class:'more-grid '+cls,style:'--cols:'+n,'data-size':n,'aria-label':label});values.forEach((v,i)=>{const b=btn(String(v),()=>action(i),'more-cell');const piece={'○':'ring','●':'disc','×':'cross'}[v];if(id==='binary-balance'||id==='mine-field'||id==='pawn-race')b.dataset.face=String(v);if(piece)b.setAttribute('data-piece',piece);b.setAttribute('aria-label',label+' '+(i+1)+'번 칸 '+String(v));g.append(b);});return g;};
 const actions=(...buttons)=>el('div',{class:'actions more-actions'},...buttons);
 const modern=!api.duel?.active||api.duel.version>=3;
 const battle=(win,done,points,labels,metric,current,sideValue=points[0],versusBot=false)=>{
  const tie=done&&!win&&modern,side=tie?resolveDraw(points):0,winner=win||side;
  const playerLabel=i=>(versusBot?(i===0?'나 ':'컴퓨터 '):'')+labels[i];
  const report=done?(winner?playerLabel(winner-1)+' 승리':'무승부')+(tie?' · '+metric+' '+points.join(' : '):''):current;
  return doneStatus(winner===1?2:winner?0:1,done,report,sideValue);
 };
 const showLine=(grid,values,w,h,k)=>{
  for(const i of C.winningLine(values,w,h,k)){
   const tile=grid.children[i];tile.classList.add('winning-piece');
   tile.setAttribute('aria-label',tile.getAttribute('aria-label')+' · 승리한 줄');
  }
 };
 const pressureNote=points=>modern?note('연결 없이 끝나면 전술 점수로 결정 · '+points.join(' : ')+' · 다음 수에 이길 자리마다 1점, 상대 승리를 막으며 만들면 추가 2점'):null;
 const doneStatus=(value,done,text,secondary=0)=>{if(done)api.duel?.measure(value,secondary);api.complete?.(done);return status(text);};
 const finish=(title,detail)=>result(title,detail,again);
 const intro=run=>api.skipIntro?run():replace(h(meta.name),msg(meta.desc),note(meta.how.join(' ')),btn('게임 시작',run));
 const undo=(history,restore)=>{const b=btn('한 수 되돌리기',()=>{if(history.length)restore(history.pop());},'button secondary');b.disabled=b.disabled||!history.length;return b;};
 const dpad=move=>el('div',{class:'more-dpad'},...[[0,'↑ 위'],[3,'← 왼쪽'],[2,'↓ 아래'],[1,'→ 오른쪽']].map(([d,t])=>btn(t,()=>move(d),'button secondary')));
 const keyboard=(target,move)=>{target.tabIndex=0;target.setAttribute('aria-label',(target.getAttribute('aria-label')||'게임판')+' · 선택 후 화살표로 조작');const fn=e=>{const d={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key];if(d===undefined||document.activeElement!==target)return;e.preventDefault();move(d);root.querySelector('[data-keyboard-board]')?.focus({preventScroll:true});};target.dataset.keyboardBoard='';document.addEventListener('keydown',fn);setCleanup(()=>document.removeEventListener('keydown',fn));};
 if(id==='three-in-row'){
  let points=[0,0];
  function place(i,p){
   const before=b.slice();b[i]=p;
   if(modern&&!C.lineWinner(b,3,3,3))points[p-1]+=pressure(before,b,p);
  }
  let b=Array(9).fill(0),turn=1,mode='bot',ended=false,history=[];function start(){points=[0,0];history=[];b=Array(9).fill(0);turn=1;const i=mode==='bot'?opening([...b.keys()]):null;if(i!==null)b[i]=2;draw();}function draw(){const win=C.lineWinner(b,3,3,3);ended=!!win||b.every(Boolean);const board=grid(3,b.map(v=>['·','○','×'][v]),i=>{if(ended||b[i])return;history.push({b:[...b],turn,points:points.slice()});place(i,turn);if(mode==='bot'){if(!C.lineWinner(b,3,3,3)&&b.includes(0))place(D.ticMove(b,difficulty),2);}else turn=3-turn;draw();},'세 칸 판');[...board.children].forEach((bt,i)=>bt.disabled=ended||!!b[i]);if(win)showLine(board,b,3,3,3);replace(h('세 칸 나란히'),battle(win,ended,points,['○','×'],'전술 점수',mode==='bot'?'내 차례 · 나는 ○ / 컴퓨터는 ×':(turn===1?'○':'×')+' 차례',points[0],mode==='bot'),board,ended?null:pressureNote(points),actions(undo(history,v=>{b=v.b;turn=v.turn;points=v.points;draw();}),!ended?btn('새 판',()=>{api.resetClock?.();start();},'button secondary'):null,btn(mode==='bot'?'같은 기기 2인으로':'컴퓨터 대전으로',()=>{api.resetClock?.();mode=mode==='bot'?'two':'bot';start();},'button secondary')));}intro(start);return true;
 }
 if(id==='four-in-row'){

 let points=[0,0],b=Array(42).fill(0),turn=1,history=[],mode='bot',timer;
 function commit(col){const n=C.dropDisc(b,col,turn);if(!n)return;if(mode==='two'||turn===1)history.push({b:[...b],turn,points:points.slice()});if(modern&&!C.lineWinner(n,7,6,4))points[turn-1]+=pressure(b,n,turn);b=n;turn=3-turn;draw();}
 function reset(){api.resetClock?.();points=[0,0];b=Array(42).fill(0);turn=1;history=[];const col=mode==='bot'?opening([0,1,2,3,4,5,6]):null;if(col!==null)b=C.dropDisc(b,col,2);draw();}
 function draw(){const win=C.lineWinner(b,7,6,4),done=!!win||b.every(Boolean),row=actions(...Array.from({length:7},(_,c)=>{const bt=btn(String(c+1),()=>{if(!done&&(mode==='two'||turn===1))commit(c);},'more-drop');bt.setAttribute('aria-label',(c+1)+'열에 놓기');bt.disabled=done||!!b[c]||mode==='bot'&&turn===2;return bt;})),board=grid(7,b.map(v=>['·','●','○'][v]),()=>{},'쌓인 돌','more-connect');board.querySelectorAll('button').forEach(x=>x.disabled=true);
 if(win)showLine(board,b,7,6,4);replace(h('네 개 이어 놓기'),battle(win,done,points,mode==='bot'?['나 (주황)','컴퓨터 (노랑)']:['주황','노랑'],'전술 점수',mode==='bot'?(turn===1?'내 차례 · 주황 돌 놓기':'컴퓨터 차례 · 노랑 돌'):(turn===1?'주황':'노랑')+' 차례 · 2인'),done?null:row,board,done?null:pressureNote(points),undo(history,v=>{b=v.b;turn=v.turn;points=v.points;draw();}),btn(mode==='bot'?'같은 기기 2인으로':'컴퓨터 대전으로',()=>{api.resetClock?.();mode=mode==='bot'?'two':'bot';reset();},'button secondary'));
 if(!done&&mode==='bot'&&turn===2){timer=setTimeout(()=>commit(D.connectMove(b,difficulty)),220);setCleanup(()=>clearTimeout(timer));}}
 intro(reset);return true;
 }
 if(id==='flip-discs'){

 let b=C.reverseStart(),turn=1,history=[],message='',mode='bot',timer;
 function start(){b=C.reverseStart();turn=1;message='';history=[];
  const i=mode==='bot'?opening(C.reverseMoves(b,2)):null;
  if(i!==null){for(const k of C.reverseFlips(b,i,2))b[k]=2;b[i]=2;}draw();}
 function commit(i){if(!C.reverseMoves(b,turn).includes(i))return;if(mode==='two'||turn===1)history.push({b:[...b],turn});for(const k of C.reverseFlips(b,i,turn))b[k]=turn;b[i]=turn;turn=3-turn;message='';draw();}
 function draw(){let legal=C.reverseMoves(b,turn),other=C.reverseMoves(b,3-turn);if(!legal.length&&other.length){turn=3-turn;legal=other;message='둘 곳이 없어 차례를 넘겼습니다.';}const done=!legal.length,count=[b.filter(v=>v===1).length,b.filter(v=>v===2).length],board=grid(6,b.map((v,i)=>v===1?'●':v===2?'○':legal.includes(i)?'+':''),i=>{if(mode==='two'||turn===1)commit(i);},'돌 뒤집기','more-reverse');[...board.children].forEach((bt,i)=>bt.disabled=!legal.includes(i)||mode==='bot'&&turn===2);
 const corners=[1,2].map(p=>[0,5,30,35].filter(k=>b[k]===p).length);
 replace(h('뒤집는 돌판 · 6×6'),battle(resolveDraw(count),done,corners,['●','○'],'모서리',mode==='bot'?(turn===1?'내 차례 · 검은 돌':'컴퓨터 차례 · 흰 돌'):(turn===1?'●':'○')+' 차례 · 2인',count[0],mode==='bot'),modern?note('돌 수가 같으면 모서리 수로 결정 · '+corners.join(' : ')):null,note('● '+count[0]+'개 / ○ '+count[1]+'개 '+message),board,undo(history,v=>{b=v.b;turn=v.turn;message='';draw();}),btn(mode==='bot'?'같은 기기 2인으로':'컴퓨터 대전으로',()=>{api.resetClock?.();mode=mode==='bot'?'two':'bot';start();},'button secondary'));
 if(!done&&mode==='bot'&&turn===2){timer=setTimeout(()=>commit(D.reverseMove(b,difficulty)),220);setCleanup(()=>clearTimeout(timer));}}
 intro(start);return true;
 }
 if(id==='dots-boxes'){

 let state=C.boxesStart(),history=[],mode='bot',timer;
 function start(){state=C.boxesStart();history=[];
  const i=mode==='bot'?opening([...state.edges.keys()]):null;
  if(i!==null)state=C.boxMove({...state,turn:2},i);draw();}
 function commit(i){const n=C.boxMove(state,i);if(n){if(mode==='two'||state.turn===1)history.push(C.clone(state));state=n;draw();}}
 function draw(){const done=state.edges.every(Boolean),board=el('div',{class:'dots-board','aria-label':'4×4 점과 선'});for(let y=0;y<7;y++)for(let x=0;x<7;x++){if(!(x%2)&&!(y%2))board.append(el('span',{class:'dot'},'•'));else if(x%2&&y%2){const owner=state.owners[Math.floor(y/2)*3+Math.floor(x/2)];board.append(el('span',{class:'box-owner p'+owner},owner?'P'+owner:''));}else{const i=y%2?12+Math.floor(y/2)*4+x/2:y/2*3+Math.floor(x/2),bt=btn(state.edges[i]?'━':'+',()=>commit(i),'dot-edge '+(x%2?'horizontal':'vertical')+' p'+state.edges[i]);bt.setAttribute('aria-label',(i+1)+'번 선');bt.disabled=!!state.edges[i]||done||mode==='bot'&&state.turn===2;board.append(bt);}}
 const a=state.owners.filter(v=>v===1).length,b=state.owners.filter(v=>v===2).length;replace(h('점 잇고 땅 따기'),doneStatus(a===b?1:a>b?2:0,done,done?(a===b?'무승부':a>b?(mode==='bot'?'나 (P1) 승리':'P1 승리'):(mode==='bot'?'컴퓨터 (P2) 승리':'P2 승리')):'P'+state.turn+' 차례 · '+(mode==='bot'?'컴퓨터 대전':'같은 기기 2인'),a),note('P1 '+a+'칸 / P2 '+b+'칸 · 사각형을 만들면 한 번 더'),board,undo(history,v=>{state=v;draw();}),btn(mode==='bot'?'같은 기기 2인으로':'컴퓨터 대전으로',()=>{api.resetClock?.();mode=mode==='bot'?'two':'bot';start();},'button secondary'));
 if(!done&&mode==='bot'&&state.turn===2){timer=setTimeout(()=>commit(D.dotsMove(state,difficulty)),220);setCleanup(()=>clearTimeout(timer));}}
 intro(start);return true;
 }
 if(id==='pawn-race'){

 let b=C.pawnStart(),turn=1,selected=-1,history=[],mode='bot',timer;
 function start(){b=C.pawnStart();turn=1;selected=-1;history=[];
  const move=mode==='bot'?opening(C.pawnMoves(b,2)):null;
  if(move){b[move[0]]=0;b[move[1]]=2;}draw();}
 function commit(from,to){if(mode==='two'||turn===1)history.push({b:[...b],turn});b[to]=turn;b[from]=0;turn=3-turn;selected=-1;draw();}
 function draw(){const win=C.pawnWinner(b,turn),targets=C.pawnMoves(b,turn).filter(m=>m[0]===selected).map(m=>m[1]),board=grid(3,b.map((v,i)=>v===1?'♙':v===2?'♟':targets.includes(i)?'+':''),i=>{if(win||mode==='bot'&&turn===2)return;if(b[i]===turn){selected=i;draw();}else if(targets.includes(i))commit(selected,i);},'폰 체스');[...board.children].forEach((bt,i)=>{if(i===selected)bt.classList.add('selected');bt.disabled=!!win||mode==='bot'&&turn===2;});
 replace(h('작은 폰 체스'),doneStatus(win===1?2:0,!!win,win?(mode==='bot'?(win===1?'나 (백)':'컴퓨터 (흑)'):(win===1?'백':'흑'))+' 승리':(turn===1?'백 ↑':'흑 ↓')+' 차례 · '+(mode==='bot'?'컴퓨터 대전':'같은 기기 2인')),board,undo(history,v=>{b=v.b;turn=v.turn;selected=-1;draw();}),btn(mode==='bot'?'같은 기기 2인으로':'컴퓨터 대전으로',()=>{api.resetClock?.();mode=mode==='bot'?'two':'bot';start();},'button secondary'));
 if(!win&&mode==='bot'&&turn===2){timer=setTimeout(()=>{const m=D.pawnMove(b,difficulty);if(m)commit(...m);},220);setCleanup(()=>clearTimeout(timer));}}
 intro(start);return true;
 }
 if(id==='peg-jump'){
  const puzzle=nextPuzzle();let b=puzzle.board,from=-1,history=[],notice='';function draw(){const left=b.filter(v=>v===1).length,moves=C.pegMoves(b),board=grid(5,b.map(v=>v===-1?'':v?'●':'○'),i=>{if(b[i]===1){from=i;notice='점프할 빈 구멍을 고르세요.';draw();return;}const n=C.pegMove(b,from,i);if(n){history.push([...b]);b=n;from=-1;notice='';draw();}},'구슬 판');[...board.children].forEach((bt,i)=>{bt.disabled=b[i]===-1||left===1||!moves.length;if(i===from)bt.classList.add('selected');if(b[i]===-1)bt.classList.add('void');});replace(h('구슬 하나 남기기'),doneStatus(left,left===1||!moves.length,left===1?'구슬 하나만 남겼습니다!':moves.length?'남은 구슬 '+left+'개':'더 점프할 곳이 없습니다 · '+left+'개 남음'),board,left!==1&&moves.length&&difficulty==='easy'?note('처음 배치의 풀이 순서: '+puzzle.solution.map(([a,b])=>(a+1)+'→'+(b+1)).join(' · ')):null,left===1||!moves.length?null:note(notice||'구슬을 고른 뒤 상하좌우 두 칸 떨어진 빈 곳을 누르세요.'),undo(history,s=>{b=s;from=-1;notice='되돌렸습니다.';draw();}));}intro(draw);return true;
 }
 if(id==='tower-hanoi'){
  const [source,goal]=nextPuzzle(),count=D.choose(difficulty,3,4,5),best=2**count-1;
  const history=[],help=difficulty!=='hard'&&!api.duel?.active;
  let s=[[],[],[]],from=-1,hint=null,used=false,notice='';
  s[source]=Array.from({length:count},(_,i)=>count-i);
  function chooseTower(i){
   if(s[goal].length===count)return;
   notice='';
   if(from<0){
    if(!s[i].length)notice='빈 기둥이에요. 원반이 있는 곳을 먼저 눌러요.';
    else {from=i;if(hint&&hint[0]!==i)hint=null;}
   }else if(from===i){from=-1;}
   else{
    const next=C.hanoiMove(s,from,i);
    if(next){history.push(s);s=next;from=-1;hint=null;}
    else notice='큰 원반은 작은 원반 위에 놓을 수 없어요. 다른 기둥을 고르세요.';
   }
   draw();
  }
  function draw(){
   const moves=history.length,done=s[goal].length===count;
   const towers=el('div',{class:'hanoi-towers'});
   s.forEach((tower,i)=>{
    const legal=from>=0&&!!C.hanoiMove(s,from,i);
    const bt=btn('',()=>chooseTower(i),'hanoi-tower'+(from===i?' selected':''));
    bt.disabled=done;
    bt.classList.toggle('destination',i===goal);
    bt.classList.toggle('legal-drop',legal);
    bt.classList.toggle('move-hint',!!hint&&hint[from===hint[0]?1:0]===i);
    bt.setAttribute('aria-pressed',String(from===i));
    bt.setAttribute('aria-label',(i+1)+'번 기둥'+(i===goal?' 목표':'')+(legal?' 이동 가능':'')+(tower.length?' 아래부터 '+tower.join(','):' 비어 있음'));
    bt.append(el('span',{class:'tower-name'},(i+1)+'번'+(i===goal?' 목표':'')),
     el('span',{class:'tower-rod'}),el('span',{class:'tower-disks'},...tower.slice().reverse().map(d=>el('span',{class:'disk','data-disc':d,style:'width:'+(30+d*12)+'%'},String(d)))));
    towers.append(bt);
   });
   const buttons=[];
   if(help&&!done)buttons.push(undo(history,v=>{s=v;from=-1;hint=null;notice='';draw();}),
     btn('한 수 힌트',()=>{hint=towerRoute(s,goal)[0];used=true;from=-1;notice='';draw();},'button secondary'));
   if(!api.duel?.active&&!done)buttons.push(btn('새 배치',again,'button secondary'));
   const guide=hint&&from<0? (hint[0]+1)+'번 → '+(hint[1]+1)+'번으로 옮겨 보세요.':
    from<0?'원반이 있는 기둥을 먼저 눌러요.':(from+1)+'번 선택 · 화살표로 옮기거나 한 번 더 눌러 취소';
   replace(h((goal+1)+'번 기둥에 원반 '+count+'개 모으기'),
    doneStatus(moves,done,done?(moves===best?'최소 이동 성공! ':'완성! ')+moves+'회'+(moves>best?' · 최소보다 '+(moves-best)+'회 더 이동':'')+(used?' · 힌트 사용':''):'이동 '+moves+'회 · 최소 '+best+'회'),
    towers,done?null:msg(notice||guide,'puzzle-coach'),actions(...buttons));
  }
  intro(draw);return true;
 }
 if(id==='river-cargo'){
  const goal=nextPuzzle();let s=Array(4).fill(1-goal),moves=0,history=[],text='';const names=['농부','늑대','염소','양배추'];function draw(){const done=s.every(v=>v===goal),banks=el('div',{class:'river-banks','data-bank':s[0]},...['왼쪽','오른쪽'].map((name,k)=>el('section',{},el('h3',{},name),...names.map((v,i)=>s[i]===k?el('p',{'data-cargo':i},v):null))));function go(c){if(done)return;const n=C.cargoMove(s,c);if(!n){text='농부 없이 먹고 먹히는 조합이 남습니다. 다른 이동을 고르세요.';draw();return;}history.push([...s]);s=n;moves++;text='';draw();}replace(h((goal?'오른쪽':'왼쪽')+' 강가로 모두 건너기'),doneStatus(moves,done,done?moves+'번 만에 모두 건넜습니다.':'배는 '+(s[0]?'오른쪽':'왼쪽')+' · 이동 '+moves+'회'),banks,actions(btn('혼자 건너기',()=>go(-1),'button secondary'),...names.slice(1).map((name,j)=>{const bt=btn(name+'와 건너기',()=>go(j+1),'button secondary');bt.disabled=done||s[j+1]!==s[0];return bt;})),difficulty==='easy'&&!done?note('추천 다음 이동: '+(D.shortest(s,v=>v.every(x=>x===goal),v=>[-1,1,2,3].map(a=>[a,C.cargoMove(v,a)]))?.[0]===-1?'혼자 건너기':names[D.shortest(s,v=>v.every(x=>x===goal),v=>[-1,1,2,3].map(a=>[a,C.cargoMove(v,a)]))?.[0]]+'와 건너기')):null,note(text||'배에는 농부와 짐 하나까지만 탑니다.'),undo(history,v=>{s=v;moves--;text='';draw();}));}intro(draw);return true;
 }
 if(id==='water-jugs'){

 const {caps,goal}=nextPuzzle();let state=[0,0],moves=0,history=[];const opts=[['fill0',caps[0]+'L 채우기'],['fill1',caps[1]+'L 채우기'],['empty0',caps[0]+'L 비우기'],['empty1',caps[1]+'L 비우기'],['pour01',caps[0]+'L → '+caps[1]+'L'],['pour10',caps[1]+'L → '+caps[0]+'L']];
 function draw(){const done=state.includes(goal);function go(action){if(done)return;const n=D.jugStep(state,action,caps);if(n.join()===state.join())return;history.push([...state]);state=n;moves++;draw();}const route=!done&&difficulty!=='hard'&&!api.duel?.active?D.shortest(state,v=>v.includes(goal),v=>opts.map(([a])=>[a,D.jugStep(v,a,caps)])):null;
 replace(h('물병으로 '+goal+'리터'),doneStatus(moves,done,done?moves+'번 만에 목표를 만들었습니다.':caps[0]+'리터 병 '+state[0]+'L / '+caps[1]+'리터 병 '+state[1]+'L · '+moves+'회'),el('div',{class:'jugs'},...caps.map((cap,i)=>el('div',{class:'jug',style:'--unit:'+100/cap+'%'},el('span',{class:'jug-water',style:'height:'+(state[i]/cap*100)+'%'}),el('strong',{},state[i]+' / '+cap+' L')))),el('div',{class:'jug-commands'},...opts.map(([a,t])=>{const b=btn(t,()=>go(a),'button secondary');b.disabled=done||D.jugStep(state,a,caps).join()===state.join();if(difficulty==='easy'&&route?.[0]===a)b.classList.add('move-hint');return b;})),route?.length?(difficulty==='easy'?note('다음 이동 도움: '+opts.find(([a])=>a===route[0])[1]):el('details',{class:'step-aid'},el('summary',{},'다음 이동 힌트'),note(opts.find(([a])=>a===route[0])[1]))):null,undo(history,v=>{state=v;moves--;draw();}));}intro(draw);return true;
 }
 if(id==='river-team'){

 const{count,capacity}=nextPuzzle(),options=[];for(let a=0;a<=capacity;a++)for(let b=0;b<=capacity-a;b++)if(a+b)options.push([a,b]);let state=[count,count,0],moves=0,history=[],text='';
 function draw(){const done=state[0]===0&&state[1]===0;function go(a,b){if(done)return;const n=D.teamStep(state,a,b,count,capacity);if(!n){text='배 인원이나 강가의 팀 수를 확인하세요.';draw();return;}history.push([...state]);state=n;moves++;text='';draw();}const route=(difficulty==='easy'||(!api.duel?.active&&difficulty==='normal'))&&!done?D.shortest(state,v=>v[0]===0&&v[1]===0,v=>options.map(([a,b])=>[[a,b],D.teamStep(v,a,b,count,capacity)])):null;
 replace(h('두 팀 강 건너기'),doneStatus(moves,done,done?moves+'회 이동으로 전원 도착':'배: '+(state[2]?'오른쪽':'왼쪽')+' · 배 정원 '+capacity+'명 · '+moves+'회'),el('div',{class:'river-banks','data-bank':state[2]},el('section',{},el('h3',{},'왼쪽'),msg('A '+state[0]+'명 · B '+state[1]+'명')),el('section',{},el('h3',{},'오른쪽'),msg('A '+(count-state[0])+'명 · B '+(count-state[1])+'명'))),actions(...options.map(([a,b])=>{
  const btt=btn('A '+a+'명 + B '+b+'명',()=>go(a,b),'button secondary');
  if(!api.duel?.active&&difficulty!=='hard'){
   btt.disabled=done||!D.teamStep(state,a,b,count,capacity);
   if(difficulty==='easy'&&route?.[0]?.[0]===a&&route[0][1]===b)btt.classList.add('move-hint');
  }
  return btt;
 })),note(text||'A가 있는 강가에서 A 수는 B 수 이상이어야 합니다.'),route?.length?(difficulty==='easy'?note('다음 이동 도움: A '+route[0][0]+'명 + B '+route[0][1]+'명'):el('details',{class:'step-aid'},el('summary',{},'다음 배 힌트'),note('A '+route[0][0]+'명 + B '+route[0][1]+'명으로 건너세요.'))):null,undo(history,v=>{state=v;moves--;text='';draw();}));}intro(draw);return true;
 }
 if(id==='last-stone'){
  let left=nextPuzzle(),wonByMe=false,text='내 차례 · 마지막 돌을 가져가면 승리',done=false;function draw(){replace(h('마지막 돌 가져가기'),doneStatus(wonByMe?2:0,done,left+'개 남음 · '+text),el('div',{class:'stone-pile grouped-stones','aria-hidden':'true'},...Array.from({length:Math.ceil(left/4)},(_,i)=>el('div',{},...Array.from({length:Math.min(4,left-4*i)},()=>el('span',{},'●'))))),actions(...[1,2,3].map(n=>{const bt=btn(n+'개 가져가기',()=>{if(done||n>left)return;left-=n;if(!left){done=true;wonByMe=true;text='내가 마지막 돌을 가져갔습니다!';draw();return;}const bot=difficulty==='easy'?1:difficulty==='hard'?C.nimBest(left):1+Math.floor(duelRoll()*Math.min(3,left));left-=bot;text='나 '+n+'개 · 컴퓨터 '+bot+'개 · '+(left?'내 차례':'컴퓨터 승리');if(!left)done=true;draw();});bt.disabled=done||n>left;return bt;})),done&&!api.duel?.active?note('서로 고른 돌이 합쳐서 4개가 되게 해 보세요. 상대에게 4의 배수를 남기면 유리해요.'):null,done?null:btn('다시 시작',again,'button secondary'));}intro(draw);return true;
 }
 if(id==='pour-colors'){
  const puzzle=nextPuzzle();let s=puzzle.board,from=-1,history=[],text='';const names=['빨강','파랑','노랑','초록'];function draw(){const solved=C.pourSolved(s);const bottles=el('div',{class:'bottles','data-count':s.length},...s.map((b,i)=>{const bt=btn('',()=>{if(solved)return;if(from<0){if(b.length){from=i;text='도착 병을 고르세요.';draw();}return;}const n=C.pourMove(s,from,i);if(n){history.push(C.clone(s));s=n;text='';}else text='같은 색 위 또는 빈 병으로만 부을 수 있습니다.';from=-1;draw();},'bottle'+(from===i?' selected':''));bt.setAttribute('aria-label',(i+1)+'번 병 아래부터 '+b.map(v=>names[v]).join(' '));for(let j=3;j>=0;j--)bt.append(el('span',{class:b[j]===undefined?'liquid empty':'liquid liquid-'+b[j]},b[j]===undefined?'':String(b[j]+1)));return bt;}));replace(h('색 물병 정리'),doneStatus(history.length,solved,solved?'모든 색을 모았습니다!':history.length+'회 이동'),bottles,!solved&&difficulty==='easy'?note('처음 배치 풀이: '+puzzle.solution.map(([a,b])=>(a+1)+'→'+(b+1)).join(' · ')):null,solved?null:note(text||'출발 병과 도착 병을 차례로 누르세요. 1=빨강 2=파랑 3=노랑 4=초록'),undo(history,v=>{s=v;from=-1;text='';draw();}));}intro(draw);return true;
 }
 if(id==='double-tiles'){
  const goal=soloGoals(id,difficulty,api.duel?.active),spawn=board=>{let phase=0;return C.addMergeTile(board,()=>difficulty==='easy'&&phase++%2===1?.1:duelRoll());};let b=Array(16).fill(0),score=0,won=false,history=[];b=fresh(key,()=>{const start=spawn(spawn(Array(16).fill(0)));return difficulty==='hard'?spawn(spawn(start)):start;});function move(d){if(won||!C.mergeCanMove(b))return;const r=C.mergeMove(b,C.mergeDirection(d));if(!r.changed)return;history.push({b:[...b],score});b=spawn(r.board);score+=r.points;won=b.some(v=>v>=goal);draw();}function draw(){const board=grid(4,b.map(v=>v||''),()=>{},'숫자 합치기','merge-board');[...board.children].forEach((bt,i)=>{bt.disabled=true;bt.dataset.value=b[i];});replace(h('두 배로 합치기 · 목표 '+goal),doneStatus(score,won||!C.mergeCanMove(b),score+'점 · 최고 '+Math.max(...b)+(won?' · '+goal+' 달성!':'')+(!C.mergeCanMove(b)?' · 더 움직일 수 없습니다.':'')),board,won||!C.mergeCanMove(b)?null:dpad(move),modern&&!won&&C.mergeCanMove(b)&&score>0?btn('현재 점수로 마치기',()=>{
    const stop=btn('점수 확정',()=>{api.duel.measure(score);finish('합치기 완료',score+'점 · 최고 '+Math.max(...b));});
    replace(h('현재 점수로 마칠까요?'),status(score+'점 · 최고 '+Math.max(...b)),actions(stop,btn('계속하기',draw,'button secondary')));
   },'button secondary'):null,won||!C.mergeCanMove(b)?null:note('판을 쓸거나 방향 버튼·화살표 키로 움직여요.'),undo(history,s=>{b=s.b;score=s.score;won=b.some(v=>v>=goal);draw();}));keyboard(board,move);
   let start;
   board.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    start=[e.clientX,e.clientY];board.setPointerCapture(e.pointerId);
   });
   board.addEventListener('pointercancel',()=>{start=null;});
   board.addEventListener('pointerup',e=>{
    if(!start||!e.isPrimary)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;
    move(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));
   });
  }intro(draw);return true;
 }
 // Timed and continuous games mount their own canvas or target area below.
 if(['snake-trail','brick-bounce','paddle-rally','tap-target','moving-target'].includes(id)){mountArcade(id,api,meta);return true;}
 if(id==='typing-line'){
  const count=D.choose(difficulty,2,3,5),pool=difficulty==='easy'?['오늘은 맑은 날이다.','작은 별이 반짝인다.','노을이 참 예쁘다.','바람이 분다.','산책을 가자.']:difficulty==='hard'?['서랍 속에서 발견한 메모에는, 잊고 있던 약속이 적혀 있었다.','횡단보도 앞에서는 신호를 확인하고 천천히 주변을 살펴보자.','따뜻한 햇빛이 창가에 내려앉자 고양이가 조용히 눈을 감았다.','기록을 남길 때는 날짜와 제목, 그리고 확인한 내용을 함께 적자.','낯선 골목을 지나 돌아오는 길에 작은 책방을 발견했다.','비가 그치자 기다렸다는 듯이 아이들이 운동장으로 뛰어나갔다.','새로 산 노트의 첫 장에는 올해 꼭 배우고 싶은 것들을 적었다.']:C.typingLines;let item=quizBank(key,pool),index=0,start=0,errors=0;function draw(){const input=el('input',{type:'text',class:'typing-input',autocomplete:'off',autocapitalize:'off',spellcheck:'false','aria-label':'문장 입력'}),state=status((index+1)+' / '+count+' 문장');function check(){if(input.value.trim()!==item(index)){errors++;state.textContent='문장과 다릅니다. 띄어쓰기·마침표를 확인하세요.';return;}index++;if(index===count){const time=Math.round((performance.now()-start)/10);api.duel.measure(time);return finish(count+'문장 완료',(time/100).toFixed(2)+'초 · 틀린 확인 '+errors+'회');}draw();}const form=el('form',{class:'typing-form'},input,el('button',{type:'submit',class:'button'},'문장 확인'));form.addEventListener('submit',e=>{e.preventDefault();check();});input.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.isComposing)e.preventDefault();});replace(h('한 줄 받아쓰기'),state,el('blockquote',{class:'typing-prompt'},item(index)),form,note('입력 내용은 저장하거나 서버로 보내지 않습니다.'));input.focus({preventScroll:true});}intro(()=>{start=performance.now();draw();});return true;
 }
 if(id==='initial-quiz'){
  const item=quizBank(key,C.initialWords),count=D.choose(difficulty,5,10,15);let index=0,correct=0,revealed=false;function draw(){if(index===count){api.duel.measure(correct);return finish(count+'문제 완료',correct+' / '+count+' 정답');}const[word,hint]=item(index),input=el('input',{type:'text',class:'typing-input',autocomplete:'off','aria-label':'정답 낱말'}),state=status((index+1)+' / '+count+' · 맞힌 수 '+correct);const form=el('form',{},input,el('button',{type:'submit',class:'button'},'정답 확인'));form.addEventListener('submit',e=>{e.preventDefault();if(input.value.trim()===word){if(!revealed)correct++;index++;revealed=false;draw();}else state.textContent='다른 단어입니다. 힌트와 초성을 다시 보세요.';});replace(h(C.initialConsonants(word)),msg(hint),difficulty==='easy'?note('첫 글자 도움: '+word[0]):null,state,form,btn(revealed?'다음 문제':'정답 보기',()=>{if(revealed){index++;revealed=false;draw();}else{revealed=true;state.textContent='정답: '+word;root.querySelector('[data-reveal]').textContent='다음 문제';}},'button secondary'));[...root.querySelectorAll('.button.secondary')].at(-1).dataset.reveal='';}intro(draw);return true;
 }
 if(id==='word-ladder'){
  const puzzle=nextPuzzle();let path=[puzzle.start];function draw(){const input=el('input',{type:'text',maxlength:'4',class:'typing-input',autocomplete:'off',autocapitalize:'characters',placeholder:'영단어 직접 입력','aria-label':'다음 영단어'}),state=status('목표 '+puzzle.goal+' · '+(path.length-1)+'번 이동'),form=el('form',{},input,el('button',{type:'submit',class:'button'},'다음 단어'));function chooseWord(word){if(!C.ladderLegal(path.at(-1),word,puzzle.words)){state.textContent='목록 안의 단어이며 한 글자만 달라야 합니다.';return;}path.push(word);if(word===puzzle.goal){api.duel.measure(path.length-1);return finish(puzzle.goal+'에 도착했습니다',path.join(' → ')+' · '+(path.length-1)+'번 이동');}draw();}
  form.addEventListener('submit',e=>{e.preventDefault();chooseWord(input.value.trim().toUpperCase());});
  const now=path.at(-1),help=!api.duel?.active&&difficulty!=='hard';
  const next=help?ladderNext(now,puzzle.goal,puzzle.words):null;
  const choices=help?el('div',{class:'ladder-picks'},...puzzle.words.filter(w=>C.ladderLegal(now,w,puzzle.words)).map(w=>{
   const b=btn(w,()=>chooseWord(w),'button secondary');
   if(difficulty==='easy'&&w===next){b.classList.add('move-hint');b.append(el('small',{},'추천'));}
   return b;
  })):null;
  replace(h(now+' → '+puzzle.goal),state,msg(path.join(' → ')),help?note('한 글자만 바뀌는 단어를 누르거나 직접 입력하세요.'):null,choices,form,el('details',{},el('summary',{},'사용할 수 있는 단어'),msg(puzzle.words.join(' · '))),btn('한 단어 되돌리기',()=>{if(path.length>1){path.pop();draw();}},'button secondary'));}intro(draw);return true;
 }
 if(id==='binary-balance'){
  const puzzle=nextPuzzle(),fixed=puzzle.fixed;let b=puzzle.answer.map((v,i)=>fixed.has(i)?v:-1),checks=0;function draw(){const board=grid(4,b.map(v=>v<0?'·':v),i=>{if(fixed.has(i))return;b[i]=b[i]===-1?0:b[i]===0?1:-1;draw();},'0과 1 균형판');[...board.children].forEach((bt,i)=>{if(fixed.has(i)){bt.disabled=true;bt.classList.add('fixed');}});const state=status('각 줄에 0과 1 두 개씩 · 같은 줄 중복 금지');replace(h('0과 1 균형판'),board,state,btn('정답 확인',()=>{checks++;if(C.binaryValid(b)){api.duel.measure(checks);finish('균형판 완성',checks+'번 확인했습니다.');}else state.textContent='빈칸·0과 1 개수·세 칸 연속·중복 줄을 확인하세요.';}));}intro(draw);return true;
 }
 if(id==='picture-logic'){

 const puzzle=nextPuzzle(),{size,answer,clues}=puzzle,fixed=puzzle.fixed;let b=Array(size*size).fill(0);for(const i of fixed)b[i]=answer[i]?1:2;
 function draw(){const board=el('div',{class:'nonogram',style:'grid-template-columns:30px repeat('+size+',minmax(0,1fr))','aria-label':size+'×'+size+' 그림 퍼즐'});board.append(el('span'));for(const line of clues.cols)board.append(el('span',{class:'nonogram-clue'},line.join(' ')));for(let y=0;y<size;y++){board.append(el('span',{class:'nonogram-clue'},clues.rows[y].join(' ')));for(let x=0;x<size;x++){const i=y*size+x,bt=btn(b[i]===1?'■':b[i]===2?'×':'',()=>{if(!fixed.has(i)){b[i]=(b[i]+1)%3;draw();}},'more-cell'+(b[i]===1?' filled':'')+(fixed.has(i)?' fixed':''));bt.disabled=fixed.has(i);bt.setAttribute('aria-label',(y+1)+'행 '+(x+1)+'열 '+['미정','색칠','X'][b[i]]);board.append(bt);}}const state=status('색칠 → X → 빈칸 순서로 바뀝니다.');replace(h(size+'×'+size+' 그림 논리 퍼즐'),board,state,btn('그림 확인',()=>{if(C.pictureValid(b,clues))finish('그림 퍼즐 완성','모든 행·열의 묶음이 단서와 일치합니다.');else state.textContent='행·열의 연속 색칠 칸 수를 대조하세요.';}),btn('모두 지우기',()=>{b.fill(0);for(const i of fixed)b[i]=answer[i]?1:2;draw();},'button secondary'));}intro(draw);return true;
 }
 if(id==='mine-field'){

 const size=D.choose(difficulty,5,6,8),mines=D.choose(difficulty,3,6,12),goal=size*size-mines,seed=crypto.randomUUID();let board=null,open=new Set(),flags=new Set(),flagMode=false,dead=false;
 if(api.duel.active){const center=Math.floor(size/2)*(size+1);board=C.mineBoard(center,api.duel.seed,size,mines);open=C.mineReveal(board,open,flags,center);}
 function draw(){const done=!!board&&open.size===goal&&!dead,g=grid(size,Array.from({length:size*size},(_,i)=>flags.has(i)?'⚑':open.has(i)?(board[i]===-1?'✹':board[i]||'·'):dead&&board[i]===-1?'✹':''),i=>{if(dead||done)return;if(flagMode){if(open.has(i))return;if(flags.has(i))flags.delete(i);else if(flags.size<mines)flags.add(i);draw();return;}if(flags.has(i))return;if(!board)board=fresh(key,s=>C.mineBoard(i,s,size,mines),b=>[b],seed);open=C.mineReveal(board,open,flags,i);if(board[i]===-1)dead=true;else api.duel.mark();draw();},'지뢰 찾기','mine-board');[...g.children].forEach((bt,i)=>{bt.disabled=open.has(i)||dead||done;if(open.has(i))bt.classList.add('opened');if(dead&&board[i]===-1){bt.classList.add('revealed-mine');if(open.has(i))bt.classList.add('exploded');}});replace(h(size+'×'+size+' 지뢰 찾기'),doneStatus(open.size-(dead?1:0),dead||done,dead?'지뢰를 열었습니다.':done?'안전한 '+goal+'칸을 모두 열었습니다!':'안전한 칸 '+open.size+' / '+goal+' · 깃발 '+flags.size+' / '+mines),g,dead||done?null:btn(flagMode?'모드: 깃발 놓기 (열기로 바꾸기)':'모드: 칸 열기 (깃발로 바꾸기)',()=>{flagMode=!flagMode;draw();},'button secondary'),dead||done?null:note(api.duel.active?'두 사람 모두 같은 중앙 칸을 열고 시작합니다.':'첫 칸만 안전합니다. 추측이 필요한 판도 있을 수 있습니다.'));}intro(draw);return true;
 }
 if(id==='word-search'){
  const puzzle=nextPuzzle();let first=-1,found=new Set(),text='';function draw(){const lit=new Set([...found].flatMap(n=>puzzle.words[n].path)),board=grid(puzzle.size,puzzle.board,i=>{if(first<0){first=i;text='마지막 글자를 고르세요.';draw();return;}const path=C.straightPath(first,i,puzzle.size),word=path.map(n=>puzzle.board[n]).join(''),j=puzzle.words.findIndex(o=>o.word===word||o.word===[...word].reverse().join(''));if(j>=0){found.add(j);text=puzzle.words[j].word+' 발견';}else text='목록에 있는 단어가 아닙니다.';first=-1;if(found.size===puzzle.words.length)return finish(puzzle.words.length+'개 단어를 찾았습니다',puzzle.words.map(w=>w.word).join(' · '));draw();},'낱말 글자판');[...board.children].forEach((bt,i)=>{if(lit.has(i))bt.classList.add('found');if(i===first)bt.classList.add('selected');});replace(h('숨어 있는 단어 찾기'),msg(puzzle.words.map((w,i)=>(found.has(i)?'✓ ':'')+w.word).join(' · ')),board,status(text||'단어의 첫 칸과 마지막 칸을 누르세요.'));}intro(draw);return true;
 }
 if(id==='make-twentyfour'){
  function draw(){
   const q=nextPuzzle(),input=el('input',{type:'text',class:'expression-input',maxlength:'120',autocomplete:'off','aria-label':'24가 되는 식',placeholder:'직접 입력하거나 아래 버튼을 누르세요'});
   const prompt='네 수를 각각 한 번씩 사용하세요.',state=status(prompt);
   const pad=el('div',{class:'math-keys',role:'group','aria-label':'수식 버튼'});
   function used(){
    const left=(input.value.match(/\d+/g)||[]).map(Number);
    for(const [i,n] of q.nums.entries()){
     const pos=left.indexOf(n);pad.children[i].disabled=pos>=0;
     if(pos>=0)left.splice(pos,1);
    }
    state.textContent=prompt;
   }
   function insert(value){
    if(input.value.length+value.length>120)return;
    const a=input.selectionStart??input.value.length,b=input.selectionEnd??a;
    if(/^\d/.test(value)&&(/\d\s*$/.test(input.value.slice(0,a))||/^\s*\d/.test(input.value.slice(b)))){
     state.textContent='숫자 사이에 연산자를 넣어 주세요.';return;
    }
    input.setRangeText(value,a,b,'end');used();
   }
   q.nums.forEach(n=>pad.append(btn(String(n),()=>insert(String(n)),'math-num')));
   for(const op of ['+','−','×','÷','(',')'])pad.append(btn(op,()=>insert(op),'math-op'));
   pad.append(btn('지우기',()=>{
    let a=input.selectionStart,b=input.selectionEnd;
    if(a===b)a-=input.value.slice(0,a).match(/\d+$|.$/)?.[0].length||0;
    input.setRangeText('',a,b,'end');used();
   },'math-op'),btn('초기화',()=>{input.value='';used()},'math-op'));
   input.addEventListener('input',used);
   const form=el('form',{class:'math-form'},input,pad,el('button',{type:'submit',class:'button'},'식 확인'));
   form.addEventListener('submit',e=>{e.preventDefault();const r=C.evaluate24(input.value,q.nums);state.textContent=r.message;if(r.ok)finish('24를 만들었습니다',input.value+' = 24');});
   replace(h(q.nums.join(' · ')+' → 24'),form,state,el('details',{},el('summary',{},'한 가지 풀이 보기'),msg(q.answer+' = 24')),btn('다른 문제',()=>{api.resetClock?.();draw()},'button secondary'));
  }intro(draw);return true;
 }
 if(id==='pipe-route'){intro(()=>pipeGame(api,nextPuzzle()));return true;}
 if(id==='color-code'){

 const puzzle=nextPuzzle(),{answer,length,colors,tries}=puzzle,names=['빨강','파랑','노랑','초록','보라','주황'];let guess=Array(length).fill(0),history=[];
 function draw(){const done=history.some(v=>v.result.exact===length)||history.length===tries,board=el('div',{class:'code-picker',style:'grid-template-columns:repeat('+length+',minmax(0,1fr))'},...guess.map((v,i)=>{const bt=btn((v+1)+'\n'+names[v],()=>{if(!done){guess[i]=(v+1)%colors;draw();}},'code-peg peg-'+v);bt.setAttribute('aria-label',(i+1)+'번째 색 '+(v+1)+' '+names[v]);bt.disabled=done;return bt;}));replace(h(length+'자리 색 암호'),doneStatus(history.at(-1)?.result.exact===length?history.length:0,done,done?(history.at(-1).result.exact===length?'암호를 맞혔습니다!':tries+'번 종료 · 정답 '+answer.map(v=>v+1).join(' ')):(history.length+1)+' / '+tries+' 시도'),board,done?null:btn('이 조합 확인',()=>{if(done)return;history.push({guess:[...guess],result:C.codeFeedback(answer,guess)});draw();}),el('ol',{class:'code-history'},...history.map(v=>el('li',{},v.guess.map(v=>v+1).join(' ')+' — 제자리 '+v.result.exact+' / 다른 자리 '+v.result.misplaced))),note('각 칸을 눌러 1~'+colors+' 색을 바꿉니다. '+(difficulty==='easy'?'정답에는 중복 색이 없습니다.':'같은 색이 여러 번 나올 수 있습니다.')));}intro(draw);return true;
 }
 if(id==='box-pusher'){
  let level=0,s=C.warehouseParse(C.warehouseLevels[0]),history=[],moves=0;function move(d){if(C.warehouseSolved(s))return;const n=C.warehouseMove(s,d);if(n){history.push(C.clone(s));s=n;moves++;draw();}}function draw(){const solved=C.warehouseSolved(s),board=grid(s.w,Array.from({length:s.w*s.h},(_,i)=>s.walls.has(i)?'':s.player===i?'●':s.boxes.has(i)?'■':s.goals.has(i)?'◎':''),()=>{},'창고 판','warehouse');[...board.children].forEach((bt,i)=>{bt.disabled=true;if(s.walls.has(i))bt.classList.add('wall');if(s.goals.has(i))bt.classList.add('goal');if(s.boxes.has(i))bt.classList.add('crate');});replace(h('상자 밀어 넣기 · '+(level+1)+' / 3'),status(solved?'모든 상자가 목표에 도착했습니다.':moves+'회 이동 · ◎가 목표'),board,dpad(move),actions(undo(history,v=>{s=v;moves--;draw();}),btn(solved?'다음 판':'판 바꾸기',()=>{level=(level+1)%3;s=C.warehouseParse(C.warehouseLevels[level]);history=[];moves=0;draw();},'button secondary')));keyboard(board,move);}intro(draw);return true;
 }
 if(id==='knight-path'){
  const goal=soloGoals(id,difficulty,api.duel?.active);let path=[nextPuzzle()];function draw(){const legal=path.length?C.knightMoves(path.at(-1),path):Array.from({length:25},(_,i)=>i),board=grid(5,Array.from({length:25},(_,i)=>path.includes(i)?String(path.indexOf(i)+1):legal.includes(i)&&difficulty!=='hard'?'+':''),i=>{if(!legal.includes(i))return;path.push(i);if(path.length===goal)return finish(goal+'칸 완주', '같은 칸을 다시 밟지 않고 나이트 경로를 만들었습니다.');draw();},'나이트 경로');[...board.children].forEach((bt,i)=>{bt.disabled=!legal.includes(i);if(path.includes(i))bt.classList.add('visited');if(i===path.at(-1))bt.classList.add('rider');});const help=!api.duel?.active&&difficulty!=='hard';
  const next=help?knightNext(path,goal):undefined;
  if(next!==undefined&&difficulty==='easy'){
   const target=board.children[next];target.classList.add('move-hint');target.textContent='★';
   target.setAttribute('aria-label',target.getAttribute('aria-label')+' 추천');
  }
  replace(h('나이트로 한 바퀴'),status(path.length+' / '+goal+'칸'+(path.length&&!legal.length?' · 막혔습니다. 다시 시작하거나 허용된 되돌리기를 사용하세요.':'')),board,help?(next===undefined?note('여기서 완주 경로를 찾지 못했어요. 한 수 되돌려 보세요.'):difficulty==='easy'?note('★는 추천 칸이에요. +가 있는 칸으로도 갈 수 있어요.'):el('details',{class:'step-aid'},el('summary',{},'한 수 힌트'),note((Math.floor(next/5)+1)+'행 '+(next%5+1)+'열로 움직여 보세요.'))):null,path.length>1?btn('한 수 되돌리기',()=>{path.pop();draw();},'button secondary'):null,note('말이 있는 칸에서 가로 2칸·세로 1칸 또는 그 반대로 이동해요.'));}intro(draw);return true;
 }
 return false;
}

function mountArcade(id,api,meta){
 const key=id+':'+api.difficulty;
 const{el,btn,msg,status,replace,result,setCleanup}=api,root=api.root,difficulty=api.difficulty||'normal',again=()=>api.restart?api.restart():mountArcade(id,api,meta);api.onReset(again);
 const finish=(title,detail)=>result(title,detail,again);
 const intro=fn=>api.skipIntro?fn():replace(el('h2',{},meta.name),msg(meta.desc),btn('게임 시작',fn));
 if(id==='tap-target'){const dwell=api.duel?.active?D.choose(difficulty,1600,1000,600):D.choose(difficulty,2100,1300,600);
  function begin(){let hits=0,miss=0,target=drawOne(key,[0,1,2,3,4,5,6,7,8]),active=true,next=null,end=null;const start=()=>{const now=performance.now();next=now+dwell;end=now+30000;};if(api.duel.active&&api.duel.version<4)start();const s=status('30초 남음 · 정답 0 / 실수 0'),board=el('div',{class:'more-grid tap-board',style:'--cols:3'});const cells=Array.from({length:9},(_,i)=>btn('',()=>{if(!active)return;if(end===null){start();api.duel.startClock();}if(performance.now()>=end)return;if(i===target){hits++;api.duel.mark();target=(target+1+Math.floor(duelRoll()*8))%9;next=performance.now()+dwell;}else miss++;paint();},'more-cell'));board.append(...cells);function paint(){cells.forEach((b,i)=>{b.textContent=i===target?'●':'';b.setAttribute('aria-label',(i+1)+'번 칸'+(i===target?' 목표':''));});s.textContent=end===null?'첫 칸을 누르면 30초가 시작돼요.':Math.max(0,Math.ceil((end-performance.now())/1000))+'초 · 정답 '+hits+' / 실수 '+miss;}replace(el('h2',{},meta.name),s,board);const timer=setInterval(()=>{if(end===null)return;if(performance.now()>=end){active=false;api.duel.measure(hits,miss);finish('30초 종료',hits+'개 정답 · 실수 '+miss+'회');return;}if(performance.now()>=next){target=(target+1+Math.floor(duelRoll()*8))%9;next=performance.now()+dwell;}paint();},100);const hide=()=>{if(document.hidden){active=false;replace(el('h2',{},'게임을 중단했습니다'),msg('다른 화면으로 이동해 시간을 중단했습니다.'),btn('다시 시작',again));}};document.addEventListener('visibilitychange',hide);setCleanup(()=>{active=false;clearInterval(timer);document.removeEventListener('visibilitychange',hide);});paint();}intro(begin);return;
 }
 if(id==='moving-target'){const goal=D.choose(difficulty,6,10,15);
  function begin(){let hits=0,miss=0,start=api.duel.active?performance.now():null,active=true;const s=status('0 / '+goal+' · 실수 0'),arena=el('div',{class:'aim-arena'}),target=btn('◎',e=>{e.stopPropagation();if(!active)return;start??=performance.now();hits++;if(hits===goal){active=false;const time=Math.round((performance.now()-start)/10);api.duel.measure(time,miss);finish('표적 '+goal+'개 완료',(time/100).toFixed(2)+'초 · 빗나감 '+miss+'회');return;}place();},'aim-target');arena.append(target);function place(){const size=Math.max(D.choose(difficulty,72,44,44),D.choose(difficulty,120,80,64)-hits*4);target.style.width=size+'px';target.style.height=size+'px';const [x,y]=fresh(key+(hits?':move':':start'),()=>[duelRoll(),duelRoll()],p=>[p.map(v=>Math.floor(v*10))]);target.style.left=(4+x*Math.max(0,arena.clientWidth-size-8))+'px';target.style.top=(4+y*Math.max(0,arena.clientHeight-size-8))+'px';target.setAttribute('aria-label',(hits+1)+'번째 표적');s.textContent=hits+' / '+goal+' · 실수 '+miss;}arena.addEventListener('click',()=>{if(active){start??=performance.now();api.countPlay?.();miss++;s.textContent=hits+' / '+goal+' · 실수 '+miss;}});replace(el('h2',{},meta.name),s,arena,msg(api.duel.active?'표적을 클릭하거나 터치하세요.':'게임판을 처음 누를 때부터 시간을 재요.'));const resize=new ResizeObserver(()=>{if(!active)return;for(const [axis,max] of [['left',arena.clientWidth-target.offsetWidth],['top',arena.clientHeight-target.offsetHeight]])target.style[axis]=Math.max(0,Math.min(parseFloat(target.style[axis])||0,max-4))+'px';});resize.observe(arena);const hide=()=>{if(document.hidden){active=false;replace(el('h2',{},'게임을 중단했습니다'),btn('다시 시작',again));}};document.addEventListener('visibilitychange',hide);setCleanup(()=>{active=false;resize.disconnect();document.removeEventListener('visibilitychange',hide);});place();}intro(begin);return;
 }
 function begin(){
  const relaxed=!api.duel?.active&&difficulty!=='hard';
  const stepMs=()=>relaxed?(difficulty==='easy'?460:Math.max(210,290-10*Math.floor(score/5))):snakeMs(difficulty,score,api.duel?.active?api.duel.version:2);
  const paddleSize=relaxed?D.choose(difficulty,156,116,72):id==='paddle-rally'?D.choose(difficulty,120,90,65):D.choose(difficulty,130,100,72),speed=relaxed?D.choose(difficulty,.62,.88,1.35):D.choose(difficulty,.8,1,1.35),initialLives=D.choose(difficulty,5,3,2),botSpeed=relaxed?D.choose(difficulty,70,110,195):D.choose(difficulty,85,125,195);
  const canvas=el('canvas',{width:'480',height:'480',class:'arcade-canvas',tabindex:'0','aria-label':meta.name+' 경기장. 아래 방향 버튼 또는 선택 후 화살표 키로 조작하세요.'}),ctx=canvas.getContext('2d'),s=status('준비'),controls=el('div',{class:'more-dpad'}),held=new Set();let running=true,ready=true,paused=false,raf=0,last=performance.now(),acc=0,score=0,lives=initialLives,paddle=200,bot=200,ball=id==='snake-trail'?null:drawOne(key,[-1,1].flatMap(sign=>[240,270,300,330].map(y=>({x:240,y,vx:sign*130*speed,vy:-160*speed})))),body=[65,64,63],dir=1,pending=1,food=id==='snake-trail'?fresh(key,s=>C.nextFood(body,random(s))):0,mine=0,theirs=0,bricks=Array.from({length:24},(_,i)=>({x:12+(i%6)*77,y:30+Math.floor(i/6)*28,w:70,h:20,on:true}));
  const axis=id==='paddle-rally'?['↑','↓']:['←','→'];for(const text of(id==='snake-trail'?['↑','←','↓','→']:axis)){const step=()=>{if(paused||!running)return;startMotion();if(id==='snake-trail')setDir({'↑':0,'→':1,'↓':2,'←':3}[text]);else paddle=Math.max(0,Math.min(480-paddleSize,paddle+(text==='←'||text==='↑'?-35:35)));},b=btn(text,e=>{if(e.detail===0)step();},'button secondary');b.setAttribute('aria-label',{'↑':'위로 이동','↓':'아래로 이동','←':'왼쪽으로 이동','→':'오른쪽으로 이동'}[text]);const key={'↑':'ArrowUp','↓':'ArrowDown','←':'ArrowLeft','→':'ArrowRight'}[text];b.addEventListener('pointerdown',e=>{if(paused||!running)return;e.preventDefault();step();held.add(key);b.setPointerCapture?.(e.pointerId);});for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>held.delete(key));controls.append(b);}
  const tip=id==='snake-trail'?'방향 버튼이나 화살표 키, 화면 쓸기로 출발하세요.':'경기장에서 막대를 끌거나 방향 버튼, 화살표 키로 시작하세요.';
  s.textContent=tip;
  const pause=btn('일시정지',()=>{setPaused(!paused);if(!paused)canvas.focus({preventScroll:true});},'button secondary');
  pause.disabled=true;pause.setAttribute('aria-pressed','false');
  const note=msg('다른 화면으로 이동하면 자동으로 멈춥니다.','small-note');
  replace(el('h2',{},meta.name),s,canvas,controls,pause,note);
  canvas.focus({preventScroll:true});
  function startMotion(){
   if(!ready)return;
   api.countPlay?.();ready=false;last=performance.now();pause.disabled=false;
  }
  function setPaused(value){
   if(ready||!running)return;
   paused=value;held.clear();drag=null;
   pause.textContent=paused?'계속하기':'일시정지';pause.setAttribute('aria-pressed',String(paused));last=performance.now();
  }
  const setDir=d=>{if(d!==((dir+2)%4))pending=d;};
  const arrows=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
  const onArrow=e=>{
   if(paused||!running||!arrows.includes(e.key)||!(document.activeElement===canvas||controls.contains(document.activeElement)))return;
   e.preventDefault();
   const d=arrows.indexOf(e.key);
   if(id!=='snake-trail'&&d%2!==(id==='paddle-rally'?0:1))return;
   startMotion();
   if(id==='snake-trail'){setDir(d);return;}
   if(!e.repeat)paddle=Math.max(0,Math.min(480-paddleSize,paddle+(d===0||d===3?-18:18)));
   held.add(e.key);
  };
  let drag=null;
  function steer(e){
   if(!drag||e.pointerId!==drag.id||paused||!running)return;
   if(id==='snake-trail'){
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<14)return;
    setDir(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));
    drag.x=e.clientX;drag.y=e.clientY;
   }else{
    const r=canvas.getBoundingClientRect();
    const p=id==='paddle-rally'?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width;
    paddle=Math.max(0,Math.min(480-paddleSize,480*p-paddleSize/2));
   }
   startMotion();
  }
  canvas.addEventListener('pointerdown',e=>{
   if(paused||!running||!e.isPrimary)return;
   canvas.focus({preventScroll:true});canvas.setPointerCapture?.(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY};steer(e);
  });
  canvas.addEventListener('pointermove',steer);
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,e=>{if(e.pointerId===drag?.id)drag=null});
  const up=e=>held.delete(e.key),blur=()=>{held.clear();drag=null;},hide=()=>{if(document.hidden)setPaused(true);};
  document.addEventListener('keydown',onArrow);document.addEventListener('keyup',up);
  window.addEventListener('blur',blur);document.addEventListener('visibilitychange',hide);
  setCleanup(()=>{running=false;cancelAnimationFrame(raf);document.removeEventListener('keydown',onArrow);document.removeEventListener('keyup',up);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',hide);});
  function setStatus(text){if(ready)text=tip;if(s.textContent!==text)s.textContent=text;}
  function end(title,detail){if(!running)return;running=false;api.duel.measure(id==='paddle-rally'?5+mine-theirs:score);finish(title,detail);}
  const trail=[],particles=[],reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const brickInks=['#ff90b8','#ff804c','#ffdb45','#54e3d2'];
  function fill(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
  function block(x,y,w,h,color){
   fill(x,y,w,h,color);
   fill(x+2,y+1,w-4,3,'#ffffff70');
   fill(x,y+h-3,w,3,'#11153655');
   fill(x,y,3,h,'#ffffff45');if(w>38){fill(x+6,y+4,8,2,'#ffffff96');fill(x+w-4,y+2,4,h-4,'#14123238');}
  }
  function scenery(){
   fill(0,0,480,480,id==='snake-trail'?'#14343c':id==='brick-bounce'?'#221e4b':'#151e46');
   if(id==='snake-trail'){
    for(let row=0;row<12;row++)for(let col=row%2;col<12;col+=2)fill(col*40,row*40,40,40,'#183f46');
   }else if(id==='paddle-rally'){
    for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(240,240,58+i*7,0,2*Math.PI);ctx.strokeStyle='#303762';ctx.lineWidth=2;ctx.stroke();}
    for(const x of [10,466])for(let i=0;i<12;i++)fill(x,10+i*40,4,20,x===10?'#504e91':'#654476');
   }else{
    for(let i=0;i<6;i++){fill(18+i*82,180,35,2,'#343060');fill(18+i*82,394,35,2,'#343060');}
   }
   if(id!=='snake-trail')for(let i=1;i<=94;i++){
    const x=i*113%480,y=i*i*29%479;
    fill(x,y,2,2,i%9?'#404178':'#9899d7');
    if(i%17===0){fill(x-3,y,8,2,'#7879b2');fill(x,y-3,2,8,'#7879b2');}
   }
  }
  function frame(now){if(!running)return;const dt=Math.max(0,Math.min(id==='snake-trail'?.1:.025,(now-last)/1000));last=now;scenery();
   if(id==='snake-trail'){
    if(!paused&&!ready){acc+=dt;const period=stepMs()/1000;if(acc>=period){acc-=period;dir=pending;const step=C.snakeStep(body,dir,food);if(step.dead)return end('꼬리 피하기 종료',score+'개 먹이를 먹었습니다.');body=step.body;if(step.eat){score++;api.duel.mark();food=C.nextFood(body,duelRoll);if(food<0)return end('판을 모두 채웠습니다!',score+'개 먹이를 먹었습니다.');}}}ctx.strokeStyle='#1e4549';for(let i=0;i<=12;i++){ctx.beginPath();ctx.moveTo(i*40,0);ctx.lineTo(i*40,480);ctx.moveTo(0,i*40);ctx.lineTo(480,i*40);ctx.stroke();}body.forEach((v,i)=>{
     const x=v%12*40,y=Math.floor(v/12)*40;
     block(x+2,y+2,36,36,i?(i%2?'#97e35c':'#a6ed74'):'#daf869');
     if(!i){ctx.save();ctx.translate(x+20,y+20);ctx.rotate(dir*Math.PI/2);for(const d of [-11,5])fill(d,-11,6,8,'#121b32');ctx.restore();}
    });
    const fx=food%12*40,fy=Math.floor(food/12)*40;
    fill(fx+10,fy+11,20,23,'#ff6555');fill(fx+6,fy+15,28,15,'#ff6555');fill(fx+11,fy+15,5,5,'#fffcdc');fill(fx+20,fy+4,8,6,'#91ed60');
    setStatus((paused?'일시정지 · ':'')+'먹이 '+score+'개 · 한 칸 '+stepMs()/1000+'초');
   }else{
    if(!paused&&!ready){const negative=id==='paddle-rally'?'ArrowUp':'ArrowLeft',positive=id==='paddle-rally'?'ArrowDown':'ArrowRight';paddle+=((held.has(positive)?1:0)-(held.has(negative)?1:0))*320*dt;paddle=Math.max(0,Math.min(480-paddleSize,paddle));ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
     if(id==='brick-bounce'){
      if(ball.x<7){ball.x=7;ball.vx=Math.abs(ball.vx);}if(ball.x>473){ball.x=473;ball.vx=-Math.abs(ball.vx);}if(ball.y<7){ball.y=7;ball.vy=Math.abs(ball.vy);}if(ball.vy>0&&ball.y>=442&&ball.y<=457&&ball.x>=paddle-5&&ball.x<=paddle+paddleSize+5){ball.y=441;ball.vy=-Math.abs(ball.vy);const offset=(ball.x-(paddle+paddleSize/2))*3;ball.vx=Math.abs(offset)<35?(Math.sign(ball.vx)||1)*35:offset;}
      for(const b of bricks)if(b.on&&ball.x>=b.x-6&&ball.x<=b.x+b.w+6&&ball.y>=b.y-6&&ball.y<=b.y+b.h+6){b.on=false;score++;api.duel.mark();ball.vy=-ball.vy;
       if(!reduce)for(let i=-3;i<=3;i++)particles.push({x:b.x+35,y:b.y+10,v:i*45,t:0,c:brickInks[(b.y-30)/28]});break;}
      if(score===24)return end('벽돌을 모두 깼습니다!', '공을 놓친 횟수 '+(initialLives-lives)+'회');if(ball.y>490){trail.length=0;lives--;if(!lives)return end('벽돌 깨기 종료',score+' / 24개 제거');ball={x:paddle+paddleSize/2,y:400,vx:120*speed,vy:-160*speed};}
     }else{
      const target=ball.y-45;bot+=Math.sign(target-bot)*Math.min(Math.abs(target-bot),botSpeed*dt);bot=Math.max(0,Math.min(390,bot));if(ball.y<7){ball.y=7;ball.vy=Math.abs(ball.vy);}if(ball.y>473){ball.y=473;ball.vy=-Math.abs(ball.vy);}if(ball.vx<0&&ball.x<=29&&ball.x>=15&&ball.y>=paddle-5&&ball.y<=paddle+paddleSize+5){ball.x=30;Object.assign(ball,C.rallyReturn(ball.vx,ball.y-paddle-paddleSize/2,paddleSize));}if(ball.vx>0&&ball.x>=451&&ball.x<=465&&ball.y>=bot-5&&ball.y<=bot+95){ball.x=450;ball.vx=-Math.abs(ball.vx)*1.025;ball.vy=(ball.y-bot-45)*4;}ball.vx=Math.max(-330,Math.min(330,ball.vx));if(ball.x<0||ball.x>480){trail.length=0;if(ball.x<0)theirs++;else{mine++;api.duel.mark();}if(mine===5||theirs===5)return end(mine===5?'막대 탁구 승리':'컴퓨터 승리',mine+' : '+theirs);ball={x:240,y:240,vx:(ball.x<0?150:-150)*speed,vy:100*speed};}
     }
    }
    if(id==='brick-bounce'){
     for(const b of bricks)if(b.on)block(b.x,b.y,b.w,b.h,brickInks[(b.y-30)/28]);
     for(let i=particles.length-1;i>=0;i--){
      const a=particles[i];if(!paused)a.t+=dt;
      if(a.t>.32){particles.splice(i,1);continue;}
      fill(a.x+a.v*a.t,a.y-115*a.t+590*a.t*a.t,5,5,a.c);
     }
     block(paddle,449,paddleSize,12,'#ff704b');
     block(paddle+14,449,paddleSize-28,12,'#fffce4');
     setStatus((paused?'일시정지 · ':'')+'벽돌 '+score+' / 24 · 남은 공 '+lives);}else{block(16,paddle,12,paddleSize,'#54e3d2');block(452,bot,12,90,'#ff804c');ctx.strokeStyle='#7d7ebe';ctx.setLineDash([6,8]);ctx.beginPath();ctx.moveTo(240,0);ctx.lineTo(240,480);ctx.stroke();ctx.setLineDash([]);setStatus((paused?'일시정지 · ':'')+'나 '+mine+' : '+theirs+' 컴퓨터');}if(!reduce&&!ready){
     if(!paused){trail.push([ball.x,ball.y]);if(trail.length>9)trail.shift();}
     trail.forEach(([x,y],i)=>{const r=1+i*.55;fill(x-r,y-r,2*r,2*r,'#988cff99')});
    }
    ctx.fillStyle='#171932';ctx.beginPath();ctx.arc(ball.x,ball.y,9,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fffce6';ctx.beginPath();ctx.arc(ball.x,ball.y,7,0,Math.PI*2);ctx.fill();
   }
   if(paused){fill(0,0,480,480,'#11112899');fill(213,203,18,74,'#ffda47');fill(249,203,18,74,'#ffda47');}
   raf=requestAnimationFrame(frame);
  }raf=requestAnimationFrame(frame);
 }
 intro(begin);
}

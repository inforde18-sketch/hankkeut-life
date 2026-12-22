import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {mountMore} from './more-app.mjs';
import * as C from './more-core.mjs';
import {moreGames} from './more-content.mjs';
assert.equal(moreGames.length,30);assert.equal(new Set(moreGames.map(g=>g.id)).size,30);
for(const g of moreGames){assert(g.how.length===3&&g.explain.length>=2&&g.example.length);assert((await readFile(new URL('./previews/'+g.id+'.svg',import.meta.url),'utf8')).includes('<svg'));}
assert.equal(C.lineWinner([1,1,1,0,2,0,2,0,0],3,3,3),1);assert.equal(C.lineWinner([1,2,1,2,1,2,2,1,2],3,3,3),0);
let ticLeaves=0;function challengeBot(b){assert.notEqual(C.lineWinner(b,3,3,3),1,'Optimal bot lost');if(C.lineWinner(b,3,3,3)||b.every(Boolean)){ticLeaves++;return;}for(let i=0;i<9;i++)if(!b[i]){const a=[...b];a[i]=1;if(C.lineWinner(a,3,3,3)===1)assert.fail('Bot allowed a winning reply');if(a.includes(0))a[C.ticBest(a)]=2;challengeBot(a);}}challengeBot(Array(9).fill(0));assert(ticLeaves>100);
let connect=Array(42).fill(0);for(let c=0;c<4;c++)connect=C.dropDisc(connect,c,1);assert.equal(C.lineWinner(connect,7,6,4),1);let full=Array(42).fill(1);assert.equal(C.dropDisc(full,0,2),null);
let rev=C.reverseStart(),turn=1,revTurns=0;assert.equal(C.reverseMoves(rev,1).length,4);while(revTurns<40){let moves=C.reverseMoves(rev,turn);if(!moves.length){turn=3-turn;moves=C.reverseMoves(rev,turn);if(!moves.length)break;}const i=moves[0],old=rev.filter(Boolean).length,flips=C.reverseFlips(rev,i,turn);assert(flips.length);rev[i]=turn;for(const k of flips)rev[k]=turn;assert.equal(rev.filter(Boolean).length,old+1);turn=3-turn;revTurns++;}assert(revTurns>20);
let boxes=C.boxesStart();for(const i of[0,3,12])boxes=C.boxMove(boxes,i);const before=boxes.turn;boxes=C.boxMove(boxes,13);assert.equal(boxes.owners[0],before);assert.equal(boxes.turn,before);assert.equal(C.boxMove(boxes,13),null);for(let i=0;i<24;i++)if(!boxes.edges[i])boxes=C.boxMove(boxes,i);assert(boxes.owners.every(Boolean));
assert.deepEqual(C.pawnMoves(C.pawnStart(),1),[[6,3],[7,4],[8,5]]);assert.equal(C.pawnWinner([1,0,0,0,0,0,0,0,2],2),1);
const peg=C.pegStart(),pm=C.pegMoves(peg);assert(pm.length);const afterPeg=C.pegMove(peg,pm[0][0],pm[0][1]);assert.equal(afterPeg.filter(v=>v===1).length,peg.filter(v=>v===1).length-1);assert.equal(C.pegMove(peg,0,24),null);
for(const n of[3,4,5]){let towers=[Array.from({length:n},(_,i)=>n-i),[],[]],moves=0;function move(k,from,to,spare){if(!k)return;move(k-1,from,spare,to);towers=C.hanoiMove(towers,from,to);assert(towers);moves++;move(k-1,spare,to,from);}move(n,0,2,1);assert.equal(moves,2**n-1);assert.equal(towers[2].length,n);}assert.equal(C.hanoiMove([[2],[1],[]],0,1),null);
function shortest(start,next,goal,key=JSON.stringify,limit=100000){const q=[[start,[]]],seen=new Set([key(start)]);for(let pos=0;pos<q.length&&pos<limit;pos++){const[s,path]=q[pos];if(goal(s))return path;for(const[action,n]of next(s)){if(!n)continue;const k=key(n);if(!seen.has(k)){seen.add(k);q.push([n,[...path,action]]);}}}return null;}
const cargo=shortest([0,0,0,0],s=>[-1,1,2,3].map(i=>[i,C.cargoMove(s,i)]),s=>s.every(v=>v===1));assert.equal(cargo.length,7);assert.equal(C.cargoMove([0,0,0,0],1),null);
const jugs=shortest([0,0],s=>['fill3','fill5','empty3','empty5','3to5','5to3'].map(a=>[a,C.jugMove(s,a)]),s=>s[1]===4);assert(jugs&&jugs.length<=8);
const team=shortest([3,3,0],s=>[[1,0],[2,0],[0,1],[0,2],[1,1]].map(([a,b])=>[[a,b],C.teamMove(s,a,b)]),s=>s[0]===0&&s[1]===0);assert.equal(team.length,11);assert.equal(C.teamMove([3,3,0],1,0),null);
for(let n=1;n<22;n++){const b=C.nimBest(n);assert(b>=1&&b<=3&&b<=n);if(n%4)assert.equal((n-b)%4,0);}
const pour=shortest(C.pourStart(),s=>s.flatMap((_,i)=>s.map((_,j)=>[[i,j],C.pourMove(s,i,j)])).filter(([,n])=>n),C.pourSolved,s=>s.map(b=>b.join('')).sort().join('|'),200000);assert(pour,'Color bottles must be solvable');
assert.deepEqual(C.mergeLine([2,2,2,2]),{line:[4,4,0,0],score:8});assert.deepEqual(C.mergeLine([4,4,8,0]),{line:[8,8,0,0],score:8});assert.equal(C.mergeCanMove([2,4,2,4,4,2,4,2,2,4,2,4,4,2,4,2]),false);assert.equal(C.mergeMove(Array(16).fill(0),0).changed,false);
assert(C.snakeStep([0,1,2],3,10).dead);assert(C.snakeStep([13,14,26,25],1,90).dead);assert.equal(C.snakeStep([13,14,26,25],2,90).dead,false);assert.equal(C.nextFood(Array.from({length:144},(_,i)=>i)),-1);
assert.equal(C.initialConsonants('사과'),'ㅅㄱ');assert.equal(C.initialConsonants('도서관'),'ㄷㅅㄱ');assert.equal(C.typingLines.length>=3,true);assert(C.initialWords.length>=10);
for(const[a,b]of[['COLD','CORD'],['CORD','CARD'],['CARD','WARD'],['WARD','WARM']])assert(C.ladderLegal(a,b));assert(!C.ladderLegal('COLD','WARM'));
assert(C.binaryValid(C.binarySolution));assert(!C.binaryValid(Array(16).fill(0)));assert(!C.binaryValid(C.binarySolution.map((v,i)=>i===0?1:v)));
for(const b of C.picturePatterns){assert.equal(b.length,25);const clue=C.pictureClues(b);assert(C.pictureValid(b,clue));assert(!C.pictureValid(Array(25).fill(0),clue));}assert.deepEqual(C.runs([1,1,0,1,0]),[2,1]);
for(let first=0;first<36;first++){const b=C.mineBoard(first,'test'+first);assert.equal(b.filter(v=>v===-1).length,6);assert(b[first]>=0);for(let i=0;i<36;i++)if(b[i]>=0)assert.equal(b[i],C.mineNeighbors(i).filter(n=>b[n]===-1).length);assert(!C.mineReveal(b,new Set(),new Set([first]),first).has(first));if(!b[first])assert([...C.mineReveal(b,new Set(),new Set(),first)].every(i=>b[i]!==-1));}
const search=C.searchPuzzle();for(const{word,path}of search.words){assert.equal(path.map(i=>search.board[i]).join(''),word);assert.deepEqual(C.straightPath(path[0],path.at(-1)),path);}assert.deepEqual(C.straightPath(0,9),[]);
for(const q of C.twentyfour)assert(C.evaluate24(q.answer,q.nums).ok,q.answer);assert(!C.evaluate24('1+23',[1,2,3,4]).ok);assert(!C.evaluate24('globalThis.alert(1)',[1,2,3,4]).ok);assert(!C.evaluate24('1/(2-2)+3',[1,2,2,3]).ok);assert(!C.evaluate24('1.5*16',[1,5,1,6]).ok);
for(let seed=0;seed<20;seed++){const p=C.pipePuzzle(String(seed));assert(C.pipeValid(p.solution));for(let i=0;i<16;i++){let m=p.board[i];let matches=false;for(let n=0;n<4;n++){if(m===p.solution[i])matches=true;m=C.rotateMask(m);}assert(matches);}}
assert.deepEqual(C.codeFeedback([0,0,1,2],[0,0,0,0]),{exact:2,misplaced:0});assert.deepEqual(C.codeFeedback([0,0,1,2],[2,1,0,0]),{exact:0,misplaced:4});
const warehousePaths=[];for(const level of C.warehouseLevels){const path=shortest(C.warehouseParse(level),s=>[0,1,2,3].map(d=>[d,C.warehouseMove(s,d)]),C.warehouseSolved,s=>s.player+':'+[...s.boxes].sort((a,b)=>a-b).join(','));assert(path,'Warehouse level must be solvable');warehousePaths.push(path);}
let tour=null;function knight(path){if(path.length===25){tour=path;return true;}const options=C.knightMoves(path.at(-1),path).sort((a,b)=>C.knightMoves(a,[...path,a]).length-C.knightMoves(b,[...path,b]).length);for(const n of options)if(knight([...path,n]))return true;return false;}assert(knight([0]));assert.equal(new Set(tour).size,25);assert.deepEqual(C.knightMoves(0).sort((a,b)=>a-b),[7,11]);
for(const name of['more-app.mjs','more-core.mjs']){const text=await readFile(new URL(name,import.meta.url),'utf8');assert(!/\bfetch\(|XMLHttpRequest|localStorage|sessionStorage|innerHTML|eval\(/.test(text),'New games must remain local and avoid arbitrary code execution');}
assert(C.evaluate24('8÷(3−8÷3)',[3,3,8,8]).ok);
assert(C.evaluate24('1×2×3×4',[1,2,3,4]).ok);
assert(!C.evaluate24('1.*2*3*4',[1,2,3,4]).ok);
// From near the top, the hard CPU can cover a central hit, but a tip shot can score.
function opponentMisses(offset,fps){
 const {vx,vy}=C.rallyReturn(-180,offset,65);
 let y=68,bot=23;
 for(let x=30;x<451;x+=vx/fps){
  y+=vy/fps;
  bot+=Math.max(-195/fps,Math.min(195/fps,y-45-bot));
 }
 return y>bot+95;
}
for(const fps of [40,60,120]){
 assert(!opponentMisses(0,fps));
 assert(opponentMisses(32.5,fps));
}
assert.equal(C.rallyReturn(-180,-32.5,65).vy,-250);
assert.equal(C.rallyReturn(-330,0,65).vx,330);
// Exercise initialization through the first board render without a DOM or animation loop.
for(const id of ['snake-trail','brick-bounce','paddle-rally']){
 const el=tag=>Object.assign(new EventTarget(),{tag,children:[],getContext:()=>({}),append(...xs){this.children.push(...xs)},setAttribute(){}});
 const rendered=Symbol('board rendered');
 for(const difficulty of ['easy','normal','hard']){
  const api={difficulty,skipIntro:true,el,btn:()=>el('button'),msg:()=>el('p'),status:()=>el('p'),onReset(){},
   replace(...nodes){
    assert(nodes.some(n=>n.tag==='canvas'));
    assert(nodes.some(n=>n.children.length===(id==='snake-trail'?4:2)));
    throw rendered;
   }};
  assert.throws(()=>mountMore(id,api),e=>e===rendered,id+' '+difficulty);
 }
}
console.log('30-game checks passed: unbeatable tic-tac-toe, reversible board moves, solvable river/jug/team/bottles/warehouse, Hanoi minima, merge-once semantics, safe mines, clue validation, code duplicates, safe 24 parser and knight tour.');

for(const [w,h,k] of [[3,3,3],[7,6,4]]){
 for(const delta of [1,w,w+1,w-1]){
  const start=delta===w-1?k-1:0;
  const ids=Array.from({length:k},(_,i)=>start+delta*i);
  const board=Array(w*h).fill(0);
  for(const i of ids)board[i]=2;
  assert.deepEqual(C.winningLine(board,w,h,k),ids);
  assert.equal(C.lineWinner(board,w,h,k),2);
 }
 const wrapped=Array(w*h).fill(0);wrapped.fill(1,w-1,w-1+k);
 assert.deepEqual(C.winningLine(wrapped,w,h,k),[]);
}

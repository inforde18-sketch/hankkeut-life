import {random,shuffle} from './core.mjs';
export {MORE_GAME_IDS} from './more-content.mjs';
export const clone=x=>structuredClone(x);
export const directions=[[0,-1],[1,0],[0,1],[-1,0]];
export const inside=(x,y,w,h=w)=>x>=0&&y>=0&&x<w&&y<h;
export function winningLine(board,w,h,k){
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const start=y*w+x;
  if(!board[start])continue;
  for(const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]){
   if(!inside(x+dx*(k-1),y+dy*(k-1),w,h))continue;
   let n=1;
   while(n<k&&board[start+n*(dy*w+dx)]===board[start])n++;
   if(n===k)return Array.from({length:k},(_,i)=>start+i*(dy*w+dx));
  }
 }
 return [];
}
export function lineWinner(board,w,h,k){return board[winningLine(board,w,h,k)[0]]||0;}
export function ticBest(b,player=2){function score(a,p){const win=lineWinner(a,3,3,3);if(win)return win===player?10:-10;if(a.every(Boolean))return 0;const values=[];for(let i=0;i<9;i++)if(!a[i]){a[i]=p;values.push(score(a,3-p));a[i]=0;}return p===player?Math.max(...values):Math.min(...values);}let best=-Infinity,index=-1;for(let i=0;i<9;i++)if(!b[i]){const a=[...b];a[i]=player;const v=score(a,3-player);if(v>best){best=v;index=i;}}return index;}
export function dropDisc(b,col,p){const a=[...b];if(col<0||col>6)return null;for(let r=5;r>=0;r--)if(!a[r*7+col]){a[r*7+col]=p;return a;}return null;}
export function reverseStart(){const b=Array(36).fill(0);b[14]=b[21]=2;b[15]=b[20]=1;return b;}
export function reverseFlips(b,i,p){if(b[i])return[];const x=i%6,y=Math.floor(i/6),out=[];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if(dx||dy){let xx=x+dx,yy=y+dy,line=[];while(inside(xx,yy,6)&&b[yy*6+xx]===3-p){line.push(yy*6+xx);xx+=dx;yy+=dy;}if(line.length&&inside(xx,yy,6)&&b[yy*6+xx]===p)out.push(...line);}return out;}
export const reverseMoves=(b,p)=>b.map((_,i)=>i).filter(i=>reverseFlips(b,i,p).length);
export function boxesStart(){return{edges:Array(24).fill(0),owners:Array(9).fill(0),turn:1};}
export function boxEdges(i){const x=i%3,y=Math.floor(i/3);return[y*3+x,(y+1)*3+x,12+y*4+x,12+y*4+x+1];}
export function boxMove(s,i){if(s.edges[i]||i<0||i>=24)return null;const n=clone(s);n.edges[i]=s.turn;let gained=0;for(let j=0;j<9;j++)if(!n.owners[j]&&boxEdges(j).every(k=>n.edges[k])){n.owners[j]=s.turn;gained++;}if(!gained)n.turn=3-s.turn;return n;}
export const pawnStart=()=>[2,2,2,0,0,0,1,1,1];
export function pawnMoves(b,p){const out=[],dy=p===1?-1:1;for(let i=0;i<9;i++)if(b[i]===p){const x=i%3,y=Math.floor(i/3),yy=y+dy;if(!inside(x,yy,3))continue;if(!b[yy*3+x])out.push([i,yy*3+x]);for(const dx of[-1,1])if(inside(x+dx,yy,3)&&b[yy*3+x+dx]===3-p)out.push([i,yy*3+x+dx]);}return out;}
export function pawnWinner(b,next){if(b.slice(0,3).includes(1)||!b.includes(2))return 1;if(b.slice(6).includes(2)||!b.includes(1))return 2;if(!pawnMoves(b,next).length)return 3-next;return 0;}
export const pegStart=()=>Array.from({length:25},(_,i)=>{const x=i%5,y=Math.floor(i/5);return(x>=1&&x<=3)||(y>=1&&y<=3)?(i===12?0:1):-1;});
export function pegMoves(b){const out=[];for(let i=0;i<25;i++)if(b[i]===1)for(const[dx,dy]of directions){const x=i%5,y=Math.floor(i/5),xx=x+dx*2,yy=y+dy*2;if(inside(xx,yy,5)&&b[(y+dy)*5+x+dx]===1&&b[yy*5+xx]===0)out.push([i,yy*5+xx,(y+dy)*5+x+dx]);}return out;}
export function pegMove(b,from,to){const m=pegMoves(b).find(m=>m[0]===from&&m[1]===to);if(!m)return null;const a=[...b];a[from]=0;a[m[2]]=0;a[to]=1;return a;}
export function hanoiMove(s,from,to){if(from===to||!s[from]?.length||!s[to])return null;const disk=s[from].at(-1);if(s[to].length&&s[to].at(-1)<disk)return null;const n=clone(s);n[to].push(n[from].pop());return n;}
export const cargoSafe=s=>!((s[1]===s[2]&&s[0]!==s[1])||(s[2]===s[3]&&s[0]!==s[2]));
export function cargoMove(s,cargo=-1){if(cargo>=1&&s[cargo]!==s[0])return null;const n=[...s];n[0]=1-n[0];if(cargo>=1)n[cargo]=1-n[cargo];return cargoSafe(n)?n:null;}
export function jugMove(s,action){const n=[...s];if(action==='fill3')n[0]=3;if(action==='fill5')n[1]=5;if(action==='empty3')n[0]=0;if(action==='empty5')n[1]=0;if(action==='3to5'){const q=Math.min(n[0],5-n[1]);n[0]-=q;n[1]+=q;}if(action==='5to3'){const q=Math.min(n[1],3-n[0]);n[1]-=q;n[0]+=q;}return n;}
export const teamSafe=(a,b)=>(a===0||a>=b)&&(3-a===0||3-a>=3-b);
export function teamMove(s,a,b){if(a+b<1||a+b>2||a<0||b<0)return null;const d=s[2]===0?-1:1,aa=s[0]+d*a,bb=s[1]+d*b;if(aa<0||bb<0||aa>3||bb>3||!teamSafe(aa,bb))return null;return[aa,bb,1-s[2]];}
export const nimBest=n=>n%4||Math.min(3,n);
export const pourStart=()=>[[0,1,2,0],[1,2,0,1],[2,0,1,2],[],[]];
export function pourMove(s,from,to){if(from===to||!s[from]?.length||!s[to]||s[to].length===4)return null;const c=s[from].at(-1);if(s[to].length&&s[to].at(-1)!==c)return null;const n=clone(s);let count=0;for(let j=n[from].length-1;j>=0&&n[from][j]===c;j--)count++;count=Math.min(count,4-n[to].length);for(let j=0;j<count;j++)n[to].push(n[from].pop());return n;}
export const pourSolved=s=>s.every(b=>!b.length||(b.length===4&&b.every(v=>v===b[0])));
export function mergeLine(line){const a=line.filter(Boolean),out=[],score={value:0};for(let i=0;i<a.length;i++){if(a[i]===a[i+1]){out.push(a[i]*2);score.value+=a[i]*2;i++;}else out.push(a[i]);}while(out.length<4)out.push(0);return{line:out,score:score.value};}
export function mergeMove(board,dir){const out=[...board];let points=0;for(let n=0;n<4;n++){const ids=Array.from({length:4},(_,k)=>dir===0?n*4+k:dir===1?k*4+n:dir===2?n*4+3-k:(3-k)*4+n);const r=mergeLine(ids.map(i=>board[i]));points+=r.score;ids.forEach((i,k)=>out[i]=r.line[k]);}return{board:out,points,changed:out.some((v,i)=>v!==board[i])};}
export const mergeCanMove=b=>b.includes(0)||[0,1,2,3].some(d=>mergeMove(b,d).changed);
export function addMergeTile(board,rng=Math.random){const a=[...board],empty=a.map((v,i)=>v===0?i:-1).filter(i=>i>=0);if(empty.length)a[empty[Math.floor(rng()*empty.length)]]=rng()<.9?2:4;return a;}
export function snakeStep(body,dir,food,size=12){const h=body[0],x=h%size,y=Math.floor(h/size),[dx,dy]=directions[dir],xx=x+dx,yy=y+dy,to=yy*size+xx,eat=to===food;if(!inside(xx,yy,size)||body.slice(0,eat?undefined:-1).includes(to))return{body,dead:true,eat:false};return{body:[to,...(eat?body:body.slice(0,-1))],dead:false,eat};}
export const nextFood=(body,rng=Math.random,size=12)=>{const empty=Array.from({length:size*size},(_,i)=>i).filter(i=>!body.includes(i));return empty.length?empty[Math.floor(rng()*empty.length)]:-1;};
export const initialConsonants=text=>[...text].map(ch=>{const n=ch.charCodeAt(0)-44032;return n>=0&&n<11172?'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor(n/588)]:ch;}).join('');
export const initialWords=[['사과','가을에 익는 빨간 과일'],['우산','비 오는 날 펼쳐 쓰는 물건'],['도서관','책을 빌리거나 읽는 곳'],['자전거','페달을 밟아 움직이는 두 바퀴 탈것'],['무지개','비가 그친 뒤 하늘의 여러 색 띠'],['기차','레일 위를 달리는 긴 탈것'],['연필','흑연 심으로 종이에 쓰는 도구'],['바다','소금기가 있는 넓은 물'],['눈사람','겨울에 눈을 뭉쳐 만드는 모양'],['소나무','겨울에도 푸른 침엽수'],['풍선','공기를 넣으면 부푸는 얇은 주머니'],['계단','높은 곳으로 한 칸씩 오르는 길'],['달팽이','등에 둥근 집을 지고 천천히 가는 동물'],['우체통','편지를 넣어 보내는 통'],['비행기','날개로 하늘을 나는 탈것']];
export const typingLines=['오래된 책에서 작은 메모를 찾았다.','비가 그치면 동네를 한 바퀴 걸어야지.','따뜻한 차 한 잔을 책상 위에 놓았다.','창문을 열자 시원한 바람이 들어왔다.','오늘 할 일은 종이에 한 줄씩 적어 보자.'];
export const ladderWords=['COLD','CORD','CARD','WARD','WARM','WORD','WORM','WORK','CORK','CART','WART','HARD','HARM'];
export const ladderLegal=(from,to,words=ladderWords)=>words.includes(to)&&from.length===to.length&&[...from].filter((c,i)=>c!==to[i]).length===1;
export const binarySolution=[0,0,1,1,0,1,0,1,1,0,1,0,1,1,0,0];
export function binaryValid(b){if(b.length!==16||b.some(v=>v!==0&&v!==1))return false;const rows=[],cols=[];for(let n=0;n<4;n++){rows.push(b.slice(n*4,n*4+4));cols.push([0,1,2,3].map(y=>b[y*4+n]));}for(const line of[...rows,...cols])if(line.reduce((a,b)=>a+b,0)!==2||line.some((v,i)=>i<2&&v===line[i+1]&&v===line[i+2]))return false;return new Set(rows.map(r=>r.join(''))).size===4&&new Set(cols.map(r=>r.join(''))).size===4;}
export function runs(line){const out=[];let n=0;for(const v of[...line,0]){if(v===1)n++;else if(n){out.push(n);n=0;}}return out.length?out:[0];}
export const picturePatterns=[[0,0,1,0,0,0,1,1,1,0,1,1,1,1,1,0,0,1,0,0,0,0,1,0,0],[1,1,0,1,1,1,1,1,1,1,0,1,1,1,0,0,0,1,0,0,0,0,1,0,0],[1,0,0,0,1,0,1,0,1,0,0,0,1,0,0,0,1,0,1,0,1,0,0,0,1]];
export const pictureClues=(b,size=5)=>({rows:Array.from({length:size},(_,i)=>runs(b.slice(i*size,i*size+size))),cols:Array.from({length:size},(_,i)=>runs(Array.from({length:size},(_,y)=>b[y*size+i])))});
export const pictureValid=(b,clues)=>JSON.stringify(pictureClues(b.map(v=>v===1?1:0),clues.rows.length))===JSON.stringify(clues);
export function mineBoard(first,seed='mines',size=6,mines=6){const rng=random(seed),places=shuffle(Array.from({length:size*size},(_,i)=>i).filter(i=>i!==first),rng).slice(0,mines);return Array.from({length:size*size},(_,i)=>places.includes(i)?-1:mineNeighbors(i,size).filter(n=>places.includes(n)).length);}
export function mineNeighbors(i,size=6){const out=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&inside(i%size+dx,Math.floor(i/size)+dy,size))out.push(i+dy*size+dx);return out;}
export function mineReveal(board,revealed,flags,i){const size=Math.sqrt(board.length),open=new Set(revealed);if(flags.has(i)||open.has(i))return open;const todo=[i];while(todo.length){const n=todo.pop();if(open.has(n)||flags.has(n))continue;open.add(n);if(board[n]===0)for(const k of mineNeighbors(n,size))if(!open.has(k)&&board[k]!==-1)todo.push(k);}return open;}
export function searchPuzzle(seed='word'){const rng=random(seed),b=Array.from({length:49},()=>shuffle([...('가나다라마바사아자차카타파하')],rng)[0]);const list=[['바다',[0,1]],['자전거',[7,8,9]],['도서관',[21,28,35]],['우산',[40,41]],['소나무',[16,24,32]]];for(const[word,path]of list)[...word].forEach((c,i)=>b[path[i]]=c);return{board:b,words:list.map(([word,path])=>({word,path}))};}
export function straightPath(a,b,w=7){const ax=a%w,ay=Math.floor(a/w),bx=b%w,by=Math.floor(b/w),dx=Math.sign(bx-ax),dy=Math.sign(by-ay);if(ax!==bx&&ay!==by&&Math.abs(ax-bx)!==Math.abs(ay-by))return[];const length=Math.max(Math.abs(bx-ax),Math.abs(by-ay));return Array.from({length:length+1},(_,i)=>(ay+dy*i)*w+ax+dx*i);}
export function evaluate24(text,nums){text=text.replaceAll('×','*').replaceAll('÷','/').replaceAll('−','-');if(text.length>120||/[^\d\s+*/()-]/.test(text))return{ok:false,message:'숫자·사칙연산·괄호만 사용하세요.'};const tokens=text.match(/\d+|[()+*/-]/g)||[],used=[];let i=0;function atom(){if(tokens[i]==='('){i++;const x=expr();if(tokens[i++]!==')')throw Error('괄호를 확인하세요.');return x;}const n=tokens[i++];if(!/^\d+$/.test(n||''))throw Error('주어진 정수 네 개를 사용하세요.');used.push(+n);return+n;}function term(){let v=atom();while(tokens[i]==='*'||tokens[i]==='/'){const op=tokens[i++],b=atom();if(op==='/'&&b===0)throw Error('0으로 나눌 수 없습니다.');v=op==='*'?v*b:v/b;}return v;}function expr(){let v=term();while(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++],b=term();v=op==='+'?v+b:v-b;}return v;}try{const value=expr();if(i!==tokens.length||used.sort((a,b)=>a-b).join(',')!==[...nums].sort((a,b)=>a-b).join(','))return{ok:false,message:'주어진 네 수를 정확히 한 번씩 사용하세요.'};return{ok:Math.abs(value-24)<1e-8,value,message:'계산 결과: '+value};}catch(e){return{ok:false,message:e.message};}}
export const twentyfour=[{nums:[1,2,3,4],answer:'1*2*3*4'},{nums:[3,3,8,8],answer:'8/(3-8/3)'},{nums:[1,5,5,5],answer:'5*(5-1/5)'},{nums:[2,2,2,3],answer:'2*2*2*3'}];
export const rotateMask=m=>((m<<1)&15)|(m>>3);
export function pipePuzzle(seed='pipes',size=4){if(![2,4,6].includes(size))throw Error('Pipe size');const path=Array.from({length:size},(_,r)=>Array.from({length:size},(_,c)=>r*size+(r%2?size-1-c:c))).flat(),solution=Array(size*size).fill(0),end=(size-1)*size;for(let k=0;k<path.length;k++){const i=path[k];for(const j of[path[k-1],path[k+1]])if(j!==undefined){const d=j===i-size?0:j===i+1?1:j===i+size?2:3;solution[i]|=1<<d;}}solution[0]|=8;solution[end]|=8;const rng=random(seed),board=solution.map(m=>{for(let k=Math.floor(rng()*4);k;k--)m=rotateMask(m);return m;});return{board,solution,start:0,end};}
export function pipeValid(b){const size=Math.sqrt(b.length),end=(size-1)*size;if(!Number.isInteger(size))return false;for(let i=0;i<b.length;i++)for(let d=0;d<4;d++){const[dx,dy]=directions[d],x=i%size+dx,y=Math.floor(i/size)+dy,on=!!(b[i]&(1<<d));if(!inside(x,y,size)){if(on&&!((i===0||i===end)&&d===3))return false;}else if(on!==!!(b[y*size+x]&(1<<((d+2)%4))))return false;}const seen=new Set([0]),todo=[0];while(todo.length){const i=todo.pop();for(let d=0;d<4;d++)if(b[i]&(1<<d)){const[dx,dy]=directions[d],x=i%size+dx,y=Math.floor(i/size)+dy,j=y*size+x;if(inside(x,y,size)&&!seen.has(j)){seen.add(j);todo.push(j);}}}return seen.size===b.length&&!!(b[0]&8)&&!!(b[end]&8);}
export function codeFeedback(answer,guess){const exact=answer.filter((v,i)=>v===guess[i]).length,a=[],g=[];answer.forEach((v,i)=>{if(v!==guess[i]){a.push(v);g.push(guess[i]);}});let misplaced=0;for(const v of g){const j=a.indexOf(v);if(j>=0){misplaced++;a.splice(j,1);}}return{exact,misplaced};}
export const warehouseLevels=[['######','# .  #','# $  #','# @  #','######'],['#######','# . . #','# $ $ #','#  @  #','#######'],['#######','#  .  #','#  $  #','# .$@ #','#     #','#######']];
export function warehouseParse(lines){const w=lines[0].length,cells=lines.join(''),walls=new Set(),goals=new Set(),boxes=new Set();let player=0;[...cells].forEach((c,i)=>{if(c==='#')walls.add(i);if(c==='.')goals.add(i);if(c==='$')boxes.add(i);if(c==='@')player=i;});return{w,h:lines.length,walls,goals,boxes,player};}
export function warehouseMove(s,d){const[dx,dy]=directions[d],x=s.player%s.w+dx,y=Math.floor(s.player/s.w)+dy;if(!inside(x,y,s.w,s.h))return null;const to=y*s.w+x;if(s.walls.has(to))return null;const n=clone(s);if(s.boxes.has(to)){const xx=x+dx,yy=y+dy,next=yy*s.w+xx;if(!inside(xx,yy,s.w,s.h)||s.walls.has(next)||s.boxes.has(next))return null;n.boxes.delete(to);n.boxes.add(next);}n.player=to;return n;}
export const warehouseSolved=s=>[...s.boxes].every(i=>s.goals.has(i));
export function knightMoves(i,visited=[]){const out=[];for(const[dx,dy]of[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]){const x=i%5+dx,y=Math.floor(i/5)+dy,j=y*5+x;if(inside(x,y,5)&&!visited.includes(j))out.push(j);}return out;}

// dpad: up/right/down/left; merge engine: left/up/right/down.
export const mergeDirection=direction=>[1,2,3,0][direction];
// Normalize the strike by paddle length so a narrow paddle can still hit a sharp return.
export function rallyReturn(vx, offset, size) {
 const edge=Math.max(-1,Math.min(1,2*offset/size));
 const power=Math.abs(edge);
 return {vx:Math.min(330,Math.max(Math.abs(vx)*1.025,280*power)),vy:250*edge};
}

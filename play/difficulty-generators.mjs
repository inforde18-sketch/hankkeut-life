import {gradedPour} from './balance.mjs';
import {roll as duelRoll,legacyDuel} from './duel.mjs';
import * as R from './random-puzzles.mjs';
import {random,shuffle,feedback,lockPuzzle} from './core.mjs';
import * as C from './more-core.mjs';
import * as E from './extra-core.mjs';
export const choose=(difficulty,easy,normal,hard)=>difficulty==='easy'?easy:difficulty==='hard'?hard:normal;
export function pairs(seed,difficulty){const count=choose(difficulty,4,6,8),names=['달','별','꽃','잎','해','눈','산','비'];return shuffle(names.slice(0,count).flatMap((value,pair)=>[{id:pair*2,value},{id:pair*2+1,value}]),random(seed));}
// Each legal shuffle gives an upper bound, Manhattan distance a lower bound.
export function slide(seed,difficulty){
 const [low,high]=choose(difficulty,[4,6],[10,14],[18,26]),rng=random(seed);
 for(let attempt=0;attempt<120;attempt++){
  const board=[1,2,3,4,5,6,7,8,0];let blank=8,last=-1;
  const desired=low+Math.floor(rng()*(difficulty==='hard'?3:high-low+1));
  for(let k=1;k<=high;k++){
   const legal=[blank-3,blank+3,blank-1,blank+1].filter(i=>i!==last&&i>=0&&i<9&&E.adjacent(i,blank,3));
   const to=legal[Math.floor(rng()*legal.length)];
   board[blank]=board[to];board[to]=0;last=blank;blank=to;
   if(k<desired)continue;
   const min=board.reduce((n,v,i)=>n+(v?Math.abs(Math.floor(i/3)-Math.floor((v-1)/3))+Math.abs(i%3-(v-1)%3):0),0);
   if(min>=low)return board;
  }
 }
 return choose(difficulty,[1,2,3,5,0,6,4,7,8],[0,5,3,2,7,6,1,4,8],[5,8,7,4,0,3,2,6,1]);
}
export function lights(seed,difficulty){if(difficulty==='normal')return E.lightPuzzle(seed);const moves=shuffle([...Array(9).keys()],random(seed)).slice(0,difficulty==='easy'?2:7);let board=Array(9).fill(false);for(const i of moves)board=E.toggleLights(board,i);return{board,moves};}
function choices(answer,rng){const set=new Set([answer]);while(set.size<4)set.add(answer+Math.floor(rng()*19)-9);return shuffle([...set],rng);}
export function math(seed,difficulty){if(difficulty==='normal'){
 const list=E.mathQuestions(seed);if(legacyDuel())return list;
 const rng=random(seed+':division');
 for(const i of [3,7]){
  const a=2+Math.floor(rng()*8),b=2+Math.floor(rng()*8);
  list[i]={prompt:a*b+' ÷ '+b,answer:a,choices:shuffle([a,a+1,a+2,a-1],rng)};
 }
 return list;
}const rng=random(seed);return Array.from({length:10},(_,i)=>{let a=1+Math.floor(rng()*(difficulty==='easy'?9:70)),b=1+Math.floor(rng()*(difficulty==='easy'?9:30)),prompt,answer;if(difficulty==='easy'){if(i%2){if(a<b)[a,b]=[b,a];prompt=a+' − '+b;answer=a-b;}else{prompt=a+' + '+b;answer=a+b;}}else{const c=2+Math.floor(rng()*8);prompt=i%2?'('+a+' + '+b+') × '+c:a+' + '+b+' × '+c;answer=i%2?(a+b)*c:a+b*c;}return{prompt,answer,choices:choices(answer,rng)};});}
export function sequences(seed,difficulty){if(difficulty==='normal')return E.sequenceQuestions(seed);const rng=random(seed);return Array.from({length:6},(_,i)=>{const a=1+Math.floor(rng()*8),k=difficulty==='hard'&&!legacyDuel()?[1,3,4,5][Math.floor(rng()*4)]:1+Math.floor(rng()*4);let values,answer,why;if(difficulty==='easy'){values=[0,1,2,3].map(n=>a+n*k);answer=a+4*k;why=k+'씩 더합니다.';}else if(i%2){values=[1,2,3,4].map(n=>n*n*n+a);answer=125+a;why='1·2·3·4·5의 세제곱에 '+a+'을 더합니다.';}else{values=[a,a+k,a+k+2,a+k+2+k,a+k+2+k+2];answer=values.at(-1)+k;why=k+'와 2를 번갈아 더합니다.';}return{values,answer,why,choices:choices(answer,rng)};});}
const longWords=[['도깨비방망이','옛이야기 속 도깨비가 들고 다니는 신기한 방망이'],['초콜릿우유','초콜릿 맛을 넣은 우유'],['아이스크림','차갑게 얼려 먹는 달콤한 디저트'],['횡단보도','사람이 길을 건너도록 표시한 줄무늬 길'],['지하철역','지하철을 타고 내리는 곳'],['해수욕장','바닷물에서 물놀이를 즐기는 해변'],['구름다리','높은 곳의 양쪽을 이어 놓은 다리']];
export function wordBank(difficulty){return difficulty==='normal'?E.words:difficulty==='easy'?[['사과','가을에 익는 빨간 과일'],['우산','비 오는 날 펼쳐 쓰는 물건'],['나무','뿌리와 줄기, 잎이 있는 식물'],['기차','철길 위를 달리는 긴 탈것'],['연필','흑연 심으로 글씨를 쓰는 도구']]:longWords;}
export function words(seed,difficulty){const rng=random(seed),list=shuffle(wordBank(difficulty),rng).slice(0,choose(difficulty,3,5,7));return list.map(([answer,hint])=>({answer,hint,pieces:shuffle([...answer].map((value,id)=>({value,id})),rng)}));}
export function colorRules(seed,difficulty){if(difficulty==='normal')return E.colorQuestions(seed);const base=E.colorQuestions(seed),rng=random(seed);return Array.from({length:difficulty==='easy'?6:12},(_,i)=>{const q={...base[i%base.length]},ink=q.ink.name,word=q.word;q.rule=difficulty==='easy'?'ink':rng()<.5?'ink':'word';q.answer=q.rule==='ink'?ink:word;return q;});}
export function jugSettings(difficulty){return choose(difficulty,{caps:[2,3],goal:1},{caps:[3,5],goal:4},{caps:[5,8],goal:6});}
export function jugStep(s,action,caps){const n=[...s];if(action==='fill0')n[0]=caps[0];if(action==='fill1')n[1]=caps[1];if(action==='empty0')n[0]=0;if(action==='empty1')n[1]=0;if(action==='pour01'){const q=Math.min(n[0],caps[1]-n[1]);n[0]-=q;n[1]+=q;}if(action==='pour10'){const q=Math.min(n[1],caps[0]-n[0]);n[1]-=q;n[0]+=q;}return n;}
export function teamSettings(difficulty){return choose(difficulty,{count:2,capacity:2},{count:3,capacity:2},{count:5,capacity:3});}
export function teamStep(s,a,b,count,capacity){if(a+b<1||a+b>capacity||a<0||b<0)return null;const sign=s[2]?-1:1,aa=s[0]-sign*a,bb=s[1]-sign*b;if(aa<0||bb<0||aa>count||bb>count||(aa>0&&aa<bb)||(count-aa>0&&count-aa<count-bb))return null;return[aa,bb,1-s[2]];}
export function shortest(start,goal,next,key=JSON.stringify){const queue=[{s:start,path:[]}],seen=new Set([key(start)]);for(let i=0;i<queue.length;i++){const{s,path}=queue[i];if(goal(s))return path;for(const[action,n]of next(s))if(n&&!seen.has(key(n))){seen.add(key(n));queue.push({s:n,path:[...path,action]});}}return null;}
export function pegPuzzle(seed,difficulty){const count=choose(difficulty,5,9,legacyDuel()?13:13+Math.floor(random(seed+':pegs')()*3)),rng=random(seed),valid=C.pegStart().map(v=>v<0?-1:0);valid[12]=1;const seen=new Set();function build(b,path){if(b.filter(v=>v===1).length===count)return{board:b,solution:path.slice().reverse()};if(seen.has(b.join()))return null;seen.add(b.join());const moves=[];for(let i=0;i<25;i++)if(b[i]===1)for(const[dx,dy]of C.directions){const x=i%5,y=Math.floor(i/5),xx=x+dx*2,yy=y+dy*2;if(C.inside(xx,yy,5)&&b[(y+dy)*5+x+dx]===0&&b[yy*5+xx]===0)moves.push([i,yy*5+xx,(y+dy)*5+x+dx]);}for(const[from,to,over]of shuffle(moves,rng)){const n=[...b];n[from]=0;n[to]=n[over]=1;const result=build(n,[...path,[to,from]]);if(result)return result;}return null;}const result=build(valid,[]);if(!result)throw Error('구슬 시작 판을 만들지 못했습니다.');return result;}
export function pourPuzzle(seed,difficulty){
 return legacyDuel()?mixBottles(seed,difficulty):gradedPour(seed,difficulty,mixBottles);
}
function mixBottles(seed,difficulty){const colors=choose(difficulty,2,3,4),rng=random(seed),steps=choose(difficulty,7,14,28),start=Array.from({length:colors},(_,i)=>Array(4).fill(i));start.push([],[]);let s=C.clone(start),solution=[];for(let k=0;k<steps;k++){const moves=[];for(let from=0;from<s.length;from++){const b=s[from],c=b.at(-1);if(!b.length||b.length>1&&b.at(-2)!==c)continue;for(let to=0;to<s.length;to++)if(to!==from&&s[to].length<4&&s[to].at(-1)!==c)moves.push([from,to]);}if(!moves.length)break;const[from,to]=moves[Math.floor(rng()*moves.length)];s[to].push(s[from].pop());solution.unshift([to,from]);}return{board:s,solution,colors};}
export const extendedLadder=[...C.ladderWords,'BOLD','BOLT','BOAT','COAT','CHAT','THAT','THAN','THIN','THIS'];
export function ladderSettings(difficulty,seed){if(seed)return R.ladder(seed,difficulty,difficulty==='hard'?extendedLadder:C.ladderWords);return choose(difficulty,{start:'CARD',goal:'WARM',words:C.ladderWords},{start:'COLD',goal:'WARM',words:C.ladderWords},{start:'COLD',goal:'THIS',words:extendedLadder});}
export function picture(seed,difficulty){return R.picture(seed,difficulty); }
export function search(seed,difficulty){return R.search(seed,difficulty); }
export function codePuzzle(seed,difficulty){const rng=random(seed),length=choose(difficulty,3,4,5),colors=choose(difficulty,4,6,6),tries=choose(difficulty,12,10,8);return{answer:difficulty==='easy'?shuffle([...Array(colors).keys()],rng).slice(0,length):Array.from({length},()=>Math.floor(rng()*colors)),length,colors,tries};}
export function lockChallenge(day,difficulty){if(difficulty!=='hard')return{...lockPuzzle(day),length:3};const rng=random(day+':hard-lock'),answer=shuffle([...Array(10).keys()],rng).slice(0,4),codes=[];for(let a=0;a<10;a++)for(let b=0;b<10;b++)for(let c=0;c<10;c++)for(let d=0;d<10;d++)if(new Set([a,b,c,d]).size===4)codes.push([a,b,c,d]);let remaining=codes,clues=[];for(const guess of shuffle(codes,rng)){if(guess.join()===answer.join())continue;const f=feedback(answer,guess),filtered=remaining.filter(code=>{const r=feedback(code,guess);return r.exact===f.exact&&r.misplaced===f.misplaced;});if(filtered.length>=remaining.length)continue;clues.push({guess,...f,before:remaining.length,after:filtered.length});remaining=filtered;if(remaining.length===1)break;}if(remaining.length!==1)throw Error('자물쇠 단서를 확인해 주세요.');return{day,answer,clues,length:4};}
export function ticMove(board,difficulty){const empty=shuffle(board.flatMap((v,i)=>v?[]:[i]),duelRoll);if(difficulty==='easy')return empty[Math.floor(duelRoll()*empty.length)];for(const player of[2,1])for(const i of empty){const b=[...board];b[i]=player;if(C.lineWinner(b,3,3,3)===player)return i;}return difficulty==='hard'?R.bestTic(board):empty[Math.floor(duelRoll()*empty.length)];}
export function connectMove(board,difficulty){const legal=shuffle([0,1,2,3,4,5,6].filter(c=>!board[c]),duelRoll);if(difficulty==='easy')return legal[Math.floor(duelRoll()*legal.length)];for(const p of[2,1])for(const c of legal)if(C.lineWinner(C.dropDisc(board,c,p),7,6,4)===p)return c;if(difficulty==='normal')return legal.sort((a,b)=>Math.abs(3-a)-Math.abs(3-b))[0];function value(b,turn,depth,alpha=-Infinity,beta=Infinity){const win=C.lineWinner(b,7,6,4);if(win)return win===2?10000+depth:-10000-depth;const moves=[3,2,4,1,5,0,6].filter(c=>!b[c]);if(!depth||!moves.length)return b.reduce((v,p,i)=>v+(p?(p===2?1:-1)*(4-Math.abs(3-i%7)):0),0);let best=turn===2?-Infinity:Infinity;for(const c of moves){const n=value(C.dropDisc(b,c,turn),3-turn,depth-1,alpha,beta);best=turn===2?Math.max(best,n):Math.min(best,n);if(turn===2)alpha=Math.max(alpha,best);else beta=Math.min(beta,best);if(beta<=alpha)break;}return best;}return shuffle(legal,duelRoll).map(c=>[c,value(C.dropDisc(board,c,2),1,3)]).sort((a,b)=>b[1]-a[1])[0][0];}
export function reverseMove(board,difficulty){const legal=C.reverseMoves(board,2);if(difficulty==='easy')return legal[Math.floor(duelRoll()*legal.length)];return shuffle(legal,duelRoll).map(i=>{const n=[...board];for(const k of C.reverseFlips(board,i,2))n[k]=2;n[i]=2;const corner=[0,5,30,35].includes(i)?100:0,risk=[1,4,6,7,10,11,24,25,28,29,31,34].includes(i)?-15:0;return[i,C.reverseFlips(board,i,2).length+(difficulty==='hard'?corner+risk-C.reverseMoves(n,1).length*3:0)];}).sort((a,b)=>b[1]-a[1])[0]?.[0];}
export function dotsMove(state,difficulty){const legal=state.edges.flatMap((v,i)=>v?[]:[i]);if(difficulty==='easy')return legal[Math.floor(duelRoll()*legal.length)];return shuffle(legal,duelRoll).map(i=>{const n=C.boxMove(state,i),gained=n.owners.filter(Boolean).length-state.owners.filter(Boolean).length,third=Array.from({length:9},(_,k)=>!n.owners[k]&&C.boxEdges(k).filter(e=>n.edges[e]).length===3).filter(Boolean).length;return[i,gained*100-(difficulty==='hard'?third*10:0)];}).sort((a,b)=>b[1]-a[1])[0]?.[0];}
export function pawnMove(board,difficulty){const moves=C.pawnMoves(board,2);if(difficulty==='easy')return moves[Math.floor(duelRoll()*moves.length)];const apply=(b,m,p)=>{const n=[...b];n[m[1]]=p;n[m[0]]=0;return n;};if(difficulty==='normal')return shuffle(moves,duelRoll).map(m=>[m,(C.pawnWinner(apply(board,m,2),1)===2?100:0)+(board[m[1]]?10:0)]).sort((a,b)=>b[1]-a[1])[0]?.[0];function score(b,p){const win=C.pawnWinner(b,p);if(win)return win===2?1:-1;const values=C.pawnMoves(b,p).map(m=>score(apply(b,m,p),3-p));return p===2?Math.max(...values):Math.min(...values);}return shuffle(moves,duelRoll).map(m=>[m,score(apply(board,m,2),1)]).sort((a,b)=>b[1]-a[1])[0]?.[0];}

export const binary=(seed,difficulty)=>R.binary(seed,difficulty);
export const pipes=(seed,difficulty)=>R.pipes(seed,difficulty);
export const twentyfour=(seed,difficulty)=>R.twentyfour(seed,difficulty);

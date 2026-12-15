import {roll as duelRoll} from './duel.mjs';
import {random,shuffle} from './core.mjs';
import * as C from './more-core.mjs';
import {random24Bank} from './random-24-bank.mjs';
const pick=(rng,list)=>list[Math.floor(rng()*list.length)];
const storyOrders=new Map();
export function storyChoices(id,node,choices,seed){const key=id+':'+node,rng=random(seed+key),ordered=shuffle(choices,rng),signature=ordered.map(v=>v[1]).join('|');if(ordered.length>1&&storyOrders.get(key)===signature){const j=1+Math.floor(rng()*(ordered.length-1));[ordered[0],ordered[j]]=[ordered[j],ordered[0]];}storyOrders.set(key,ordered.map(v=>v[1]).join('|'));return ordered;}
export function twentyfour(seed,difficulty){const rng=random(seed+':24');return shuffle(random24Bank[difficulty],rng).map(q=>({...q,nums:shuffle(q.nums,rng)}));}
export function maker(seed,isRoom){const rng=random(seed+':maker'),create=()=>Object.fromEntries(['palette','object','poster','avatar'].map(k=>[k,Math.floor(rng()*3)])),initial=create(),target=create();if(initial.palette===target.palette&&(isRoom?initial.object===target.object&&initial.poster===target.poster:initial.avatar===target.avatar))target.palette=(target.palette+1)%3;return{initial,target};}
export function bestTic(board){const turns=Math.floor(duelRoll()*4),mirror=duelRoll()<.5,map=Array.from({length:9},(_,i)=>{let x=i%3,y=Math.floor(i/3);if(mirror)x=2-x;for(let k=0;k<turns;k++)[x,y]=[2-y,x];return y*3+x;}),transformed=Array(9).fill(0);board.forEach((v,i)=>transformed[map[i]]=v);return map.indexOf(C.ticBest(transformed));}
let binaryBoards;
export function binary(seed,difficulty){
 if(!binaryBoards){binaryBoards=[];const rows=Array.from({length:16},(_,n)=>Array.from({length:4},(_,i)=>(n>>i)&1)).filter(r=>r.reduce((a,b)=>a+b)===2);for(const a of rows)for(const b of rows)for(const c of rows)for(const d of rows){const board=[...a,...b,...c,...d];if(C.binaryValid(board))binaryBoards.push(board);}}
 const rng=random(seed+':binary'),answer=[...pick(rng,binaryBoards)],fixed=new Set(shuffle([...Array(16).keys()],rng).slice(0,{easy:12,normal:8,hard:4}[difficulty]));return{answer,fixed};
}
export function picture(seed,difficulty){
 const size={easy:4,normal:5,hard:7}[difficulty],rng=random(seed+':picture');let answer;
 for(let attempt=0;attempt<20;attempt++){answer=Array(size*size).fill(0);for(let y=0;y<size;y++)for(let x=0;x<Math.ceil(size/2);x++){const v=rng()<.58?1:0;answer[y*size+x]=answer[y*size+size-1-x]=v;}const sum=answer.reduce((a,b)=>a+b);if(sum>size*size*.35&&sum<size*size*.8)break;}
 const fixed=new Set(difficulty==='easy'?shuffle([...Array(size*size).keys()],rng).slice(0,4):[]);return{size,answer,clues:C.pictureClues(answer,size),fixed};
}
const vocabulary=['바다','우산','나무','기차','연필','풍선','계단','사과','노을','하늘','구름','별빛','도서관','자전거','무지개','소나무','눈사람','우체통','비행기','달팽이','나침반','해바라기','운동장','오렌지','종이배','물방울','초승달','고양이','도토리','아이스크림','횡단보도','초콜릿'];
export function search(seed,difficulty){
 const size={easy:5,normal:7,hard:9}[difficulty],count={easy:3,normal:5,hard:7}[difficulty],rng=random(seed+':search'),words=shuffle(vocabulary.filter(w=>[...w].length<=(difficulty==='easy'?2:difficulty==='normal'?3:5)),rng).slice(0,count);let board=Array(size*size).fill(''),placed=[];
 for(const word of words){const chars=[...word],options=[];for(let i=0;i<board.length;i++)for(const[dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const x=i%size,y=Math.floor(i/size),xx=x+dx*(chars.length-1),yy=y+dy*(chars.length-1);if(xx<0||xx>=size||yy<0||yy>=size)continue;const path=chars.map((_,k)=>(y+dy*k)*size+x+dx*k);if(path.every((n,k)=>!board[n]||board[n]===chars[k]))options.push(path);}if(!options.length){placed=[];break;}const path=pick(rng,options);path.forEach((n,k)=>board[n]=chars[k]);placed.push({word,path});}
 if(placed.length!==count){board.fill('');const rows=shuffle([...Array(size).keys()],rng);placed=words.map((word,k)=>{const chars=[...word],start=Math.floor(rng()*(size-chars.length+1)),path=chars.map((_,i)=>rows[k]*size+start+i);path.forEach((n,i)=>board[n]=chars[i]);return{word,path};});}
 const syllables=[...'가나다라마바사아자차카타파하'];board=board.map(v=>v||pick(rng,syllables));return{size,board,words:placed};
}
export function ladder(seed,difficulty,words){
 return pick(random(seed+':ladder'),ladderPool(difficulty,words));
}
export function ladderPool(difficulty,words){
 const candidates=[];for(const start of words){const dist=new Map([[start,0]]),queue=[start];for(let i=0;i<queue.length;i++)for(const word of words)if(!dist.has(word)&&C.ladderLegal(queue[i],word,words)){dist.set(word,dist.get(queue[i])+1);queue.push(word);}for(const[goal,d]of dist)if(d>0&&(difficulty==='easy'?d>=2&&d<=3:difficulty==='normal'?d>=4&&d<=5:d>=6))candidates.push({start,goal,words,distance:d});}if(!candidates.length)throw Error('연결 가능한 단어를 찾지 못했습니다.');return candidates;
}
export function pipes(seed,difficulty){
 const size={easy:2,normal:4,hard:6}[difficulty],n=size*size,end=(size-1)*size,rng=random(seed+':pipes'),visited=Array(n).fill(false),path=[0];visited[0]=true;let nodes=0;
 const neighbors=i=>C.directions.map(([dx,dy])=>[i%size+dx,Math.floor(i/size)+dy]).filter(([x,y])=>C.inside(x,y,size)).map(([x,y])=>y*size+x);
 function walk(at){if(++nodes>15000)return false;if(path.length===n)return at===end;const options=shuffle(neighbors(at).filter(i=>!visited[i]&&(i!==end||path.length===n-1)),rng).sort((a,b)=>neighbors(a).filter(i=>!visited[i]).length-neighbors(b).filter(i=>!visited[i]).length);for(const to of options){visited[to]=true;path.push(to);if(walk(to))return true;path.pop();visited[to]=false;}return false;}
 if(!walk(0))return C.pipePuzzle(seed,size);
 const solution=Array(n).fill(0);for(let k=0;k<n;k++)for(const j of[path[k-1],path[k+1]])if(j!==undefined){const i=path[k],d=j===i-size?0:j===i+1?1:j===i+size?2:3;solution[i]|=1<<d;}solution[0]|=8;solution[end]|=8;const board=solution.map(m=>{for(let k=Math.floor(rng()*4);k;k--)m=C.rotateMask(m);return m;});return{board,solution,start:0,end};
}

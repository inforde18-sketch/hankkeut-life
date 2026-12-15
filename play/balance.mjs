import {pourMove,pourSolved,lineWinner,dropDisc} from './more-core.mjs';
import {mazePuzzle,mazeRoute} from './extra-core.mjs';

export function gradedMaze(seed,size){
 const [lo,hi]={4:[6,10],5:[12,18],7:[20,42]}[size];
 for(let i=0;i<100;i++){
  const p=mazePuzzle(i?seed+':route:'+i:seed,size),n=mazeRoute(p).length-1;
  if(n>=lo&&n<=hi)return p;
 }
 throw Error('미로를 새로 만들어 주세요.');
}

// A bottle permutation changes no legal moves. Keep one concrete shortest path per state.
export function pourRoute(board,limit){
 const key=b=>b.map(a=>a.join('')).sort().join('|');
 const seen=new Set([key(board)]),queue=[[board,[]]];
 for(let head=0;head<queue.length;head++){
  const [s,path]=queue[head];
  if(pourSolved(s))return path;
  if(path.length>=limit)continue;
  for(let a=0;a<s.length;a++)if(s[a].length){
   let vacant=false;
   for(let b=0;b<s.length;b++){
    if(!s[b].length){if(vacant)continue;vacant=true;}
    const next=pourMove(s,a,b);if(!next)continue;
    const k=key(next);if(seen.has(k))continue;
    seen.add(k);queue.push([next,[...path,[a,b]]]);
   }
  }
 }
 return null;
}
export function gradedPour(seed,d,generate){
 const [lo,hi]={easy:[3,4],normal:[5,7],hard:[8,14]}[d];
 for(let i=0;i<100;i++){
  const p=generate(i?seed+':bottle:'+i:seed,d);
  const solution=pourRoute(p.board,hi);
  if(solution&&solution.length>=lo)return {...p,solution};
 }
 throw Error('물병을 새로 배치해 주세요.');
}

// Count a threat only on the turn that makes a new winning cell playable.
function threats(board,player){
 const small=board.length===9,count=small?9:7,out=[];
 for(let i=0;i<count;i++)if(!board[i]){
  const next=small?board.slice():dropDisc(board,i,player);
  if(small)next[i]=player;
  if(lineWinner(next,small?3:7,small?3:6,small?3:4)===player)out.push(i);
 }
 return out;
}
export function pressure(before,after,player){
 const prev=threats(before,player);
 const created=threats(after,player).filter(i=>!prev.includes(i)).length;
 if(!created)return 0;
 const counter=threats(before,3-player).length>0&&!threats(after,3-player).length;
 return created+(counter?2:0);
}
export function resolveDraw(score){
 return score[0]===score[1]?0:score[0]>score[1]?1:2;
}

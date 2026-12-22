import {shortest} from './difficulty-generators.mjs';
import {hanoiMove} from './more-core.mjs';
import {adjacent,slideMove,slideSolved} from './extra-core.mjs';

export function towerRoute(towers,goal){
 const count=towers.flat().length;
 return shortest(towers,t=>t[goal].length===count,t=>{
  const edges=[];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const next=hanoiMove(t,i,j);
   if(next)edges.push([[i,j],next]);
  }
  return edges;
 });
}

// A second tap cancels the first. Track odd taps against the generated solution.
export function lightRoute(solution,history){
 const route=new Set(solution);
 for(const cell of history)if(!route.delete(cell))route.add(cell);
 return [...route].sort((a,b)=>a-b);
}

export function neighborsOfBlank(board){
 const zero=board.indexOf(0);
 return board.flatMap((value,i)=>adjacent(i,zero,3)?[i]:[]);
}

// Meet in the middle. Moves store tile numbers, so the goal-side path is reversible.
export function slideRoute(board){
 if(slideSolved(board))return [];
 const end=[1,2,3,4,5,6,7,8,0];
 const side=b=>({seen:new Map([[b.join(''),[]]]),layer:[b]});
 const start=side(board),goal=side(end);
 for(let depth=0;depth<32;depth++){
  const a=depth%2?goal:start,b=a===start?goal:start,next=[];
  for(const state of a.layer){
   const path=a.seen.get(state.join(''));
   for(const pos of neighborsOfBlank(state)){
    const moved=slideMove(state,pos),key=moved.join('');
    if(a.seen.has(key))continue;
    const steps=[...path,state[pos]],other=b.seen.get(key);
    if(other)return a===start?[...steps,...other.slice().reverse()]:[...other,...steps.reverse()];
    a.seen.set(key,steps);
    next.push(moved);
   }
  }
  a.layer=next;
 }
 return null;
}

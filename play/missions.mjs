import {stories} from './content.mjs';
import {random,shuffle,roomSvg,profileSvg,palettes} from './core.mjs';

export const isMission=id=>['night-library','last-train','room-maker','profile-card'].includes(id);
const furniture=['포근한 소파','작은 책상','가득한 책장'], art=['둥근 해','초록 산','보라 선'], face=['사람','고양이','로봇'];
export function card(id,value){
 const room=id==='room-maker',palette=value%3,object=Math.floor(value/3)%3,poster=Math.floor(value/9);
 const name=[palettes[palette].name,...(room?[furniture[object],art[poster]]:[face[object]])].join(' · ');
 return {name,svg:room?roomSvg({palette,object,poster}):profileSvg({palette,avatar:object,nickname:'피코노리'})};
}
export function plan(id,seed,index){
 const rng=random(id+':mission:'+seed+':'+index),story=stories[id];
 if(story){
  const endings=new Set(Object.values(story.nodes).map(n=>n.ending).filter(Boolean));
  return shuffle([...endings],rng).slice(0,index+1);
 }
 const deck=Array.from({length:id==='room-maker'?27:9},(_,i)=>i);
 return shuffle(deck,rng).slice(0,index+1).map(target=>{
  const other=shuffle(deck.filter(x=>x!==target),rng).slice(0,2*index+1);
  return {target,options:shuffle([target,...other],rng)};
 });
}
export function route(story,node,target){
 const n=story.nodes[node];
 if(n.ending)return n.ending===target?0:Infinity;
 return 1+Math.min(...n.choices.map(([,to])=>route(story,to,target)));
}
export function mission(id,api){
 const {el,btn,msg,replace,result,roundSeed,settings:{index}}=api;
 const rounds=plan(id,roundSeed,index),story=stories[id];
 let i=0,miss=0;
 const progress=()=>msg((story?'결말 찾기':'조건에 맞는 그림 찾기')+'  '+(i+1)+' / '+rounds.length,'small-note');
 function advance(){
  if(++i===rounds.length){
   api.duel.penalty(miss*2);
   result(story?'목표 결말을 모두 찾았어요!':'그림을 모두 찾았어요!',rounds.length+'개 완료 · 실수 '+miss+'회 · 가산 시간 '+miss*2+'초');
  }else if(story)read(story.start,'성공! 다음 결말을 찾아보세요.');
  else match();
 }
 function read(node,notice=''){
  const current=story.nodes[node],goal=rounds[i];
  if(current.ending){
   if(current.ending===goal)return advance();
   miss++;return read(story.start,'‘'+current.ending+'’에 도착했어요. +2초 · 다시 선택하세요.');
  }
  const options=shuffle(current.choices.slice(),random(roundSeed+':'+i+':'+node));
  const steps=index===0?route(story,node,goal):Infinity;
  replace(progress(),el('h2',{},'목표 · '+goal),msg(notice||'다른 결말에 도착하면 2초가 추가돼요.','small-note'),
   msg(current.text,'story-text'),el('div',{class:'mission-story'},...options.map(([name,to])=>{
    const hint=Number.isFinite(steps)&&route(story,to,goal)===steps-1;
    return btn((hint?'추천 · ':'')+name,()=>read(to),'button secondary');
   })));
 }
 function match(){
  const {target,options}=rounds[i],hint=el('p',{class:'small-note',role:'status'},'다른 그림을 고르면 2초가 추가돼요.');
  const grid=el('div',{class:'mission-grid'});
  for(const value of options){
   const {svg,name}=card(id,value);
   const tile=btn('',()=>{
    if(value===target)return advance();
    miss++;tile.disabled=true;hint.textContent='다시 살펴보세요. 누적 가산 시간 '+miss*2+'초';
   },'mission-tile');
   tile.append(el('img',{src:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),alt:name,width:600,height:450}));
   grid.append(tile);
  }
  replace(progress(),el('h2',{class:'mission-target'},card(id,target).name),hint,grid);
 }
 if(story)read(story.start);else match();
}

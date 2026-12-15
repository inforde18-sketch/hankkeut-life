import {drawSeed,isDuel,roll} from './duel.mjs';
import {shuffle} from './core.mjs';

// Only puzzle fingerprints and unused bank indices live in the current tab.
const memory=new Map();
const prefix='piconori.replay.1.';
function read(key){
 try{return JSON.parse(globalThis.sessionStorage.getItem(prefix+key))??memory.get(key);}
 catch{return memory.get(key);}
}
function write(key,value){
 memory.set(key,value);
 try{globalThis.sessionStorage.setItem(prefix+key,JSON.stringify(value));}catch{}
}
export function fingerprint(value){
 let h=2166136261;
 for(const c of JSON.stringify(value))h=Math.imul(h^c.charCodeAt(0),16777619);
 return (h>>>0).toString(36);
}

// Each component must change independently, e.g. target words AND grid.
export function fresh(key,make,parts=value=>[value],seed=drawSeed()){
 if(isDuel())seed=drawSeed();
 const last=isDuel()?null:read(key);
 for(let i=0;i<64;i++){
  const item=make(i?seed+':retry:'+i:seed);
  if(item==null)continue;
  const ids=parts(item).map(fingerprint);
  if(ids.every((id,k)=>id!==last?.[k])){if(!isDuel())write(key,ids);return item;}
 }
 throw Error('새 문제를 만들지 못했어요. 다시 시작해 주세요.');
}

// Draw only when shown. A restart must not consume unseen questions.
export function drawOne(key,pool,avoid=[],rng=Math.random){
 if(!pool.length)throw Error('문제가 없습니다.');
 if(isDuel()){
  const choices=pool.filter((_,i)=>!avoid.includes(i));
  const bag=choices.length?choices:pool;
  return bag[Math.floor(roll()*bag.length)];
 }
 const state=read(key),size=pool.length;
 let rest=state?.size===size&&Array.isArray(state.rest)?state.rest:[];
 if(!rest.length||new Set(rest).size!==rest.length||!rest.every(i=>Number.isInteger(i)&&i>=0&&i<size))
  rest=shuffle([...pool.keys()],rng);
 let at=rest.findIndex(i=>i!==state?.last&&!avoid.includes(i));
 if(at<0)at=rest.findIndex(i=>i!==state?.last);
 const [index]=rest.splice(Math.max(0,at),1);
 write(key,{size,last:index,rest});
 return pool[index];
}
export function quizBank(key,pool){
 const seen=[];
 return i=>{
  if(!seen[i]){
   const firstKey=key+':first';
   seen[i]=drawOne(key,pool,i?seen.map(item=>pool.indexOf(item)):isDuel()?[]:[read(firstKey)]);
   if(!i&&!isDuel())write(firstKey,pool.indexOf(seen[i]));
  }
  return seen[i];
 };
}

export function quizRound(key,generate){
 const identity=q=>q.prompt??q.values??[q.rule,q.word,q.ink.name];
 return fresh(key,seed=>{
  const list=generate(seed);
  for(let i=1;i<list.length;i++){
   let tries=0;
   while(fingerprint(identity(list[i]))===fingerprint(identity(list[i-1]))){
    if(++tries>20)return null;
    list[i]=generate(seed+':'+i+':'+tries)[i];
   }
  }
  return list;
 },list=>[identity(list[0])]);
}
export const previousOpening=game=>read('rank:'+game);
export const saveOpening=(game,id)=>write('rank:'+game,id);

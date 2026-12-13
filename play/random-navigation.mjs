import {random,shuffle} from './core.mjs';
const validSeed=s=>typeof s==='string'&&/^[a-f0-9-]{16,36}$/.test(s);
function rawBag(ids,seed,cycle,anchor){const bag=shuffle(ids,random(seed+':game-bag:'+cycle));if(cycle===0&&ids.includes(anchor)){const i=bag.indexOf(anchor);[bag[0],bag[i]]=[bag[i],bag[0]];}return bag;}
export function gameBag(ids,seed,cycle=0,anchor=''){
 if(!ids.length||new Set(ids).size!==ids.length)throw Error('게임 목록을 확인해 주세요.');
 if(ids.length===2)return rawBag(ids,seed,0,anchor);const bag=rawBag(ids,seed,cycle,anchor);if(cycle>0&&bag.length>1){const previous=rawBag(ids,seed,cycle-1,anchor);if(bag[0]===previous.at(-1))[bag[0],bag[1]]=[bag[1],bag[0]];}return bag;
}
export function randomDestination(ids,search,current='',makeSeed=()=>crypto.randomUUID()){
 const params=new URLSearchParams(search),rawTurn=params.get('turn'),candidate=Number(rawTurn),seed=params.get('mix'),anchor=ids.includes(params.get('anchor'))?params.get('anchor'):'';
 const valid=validSeed(seed)&&/^\d{1,6}$/.test(rawTurn||'')&&Number.isSafeInteger(candidate)&&candidate<100000;
 let state={seed:valid?seed:makeSeed(),turn:0,anchor:valid?anchor:ids.includes(current)?current:''};
 if(valid){const bag=gameBag(ids,seed,Math.floor(candidate/ids.length),anchor);if(bag[candidate%ids.length]===current)state.turn=candidate+1;else if(current){state={seed:makeSeed(),turn:1,anchor:ids.includes(current)?current:''};}}else if(state.anchor)state.turn=1;
 const bag=gameBag(ids,state.seed,Math.floor(state.turn/ids.length),state.anchor),id=bag[state.turn%ids.length],query=new URLSearchParams({mix:state.seed,turn:String(state.turn)});if(state.anchor)query.set('anchor',state.anchor);const difficulty=params.get('difficulty');if(['easy','hard'].includes(difficulty))query.set('difficulty',difficulty);
 return{id,...state,url:'/games/'+id+'/?'+query};
}
export const shuffledCatalog=(items,seed)=>shuffle(items,random(seed+':catalog'));

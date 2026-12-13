import {numberBoard,random,shuffle} from './core.mjs';
export function numberRank(key){if(key==='number-rush')return{id:'number-rush',difficulty:'normal'};if(key==='number-rush-easy'||key==='number-rush-hard')return{id:'number-rush',difficulty:key.slice(12)};return null;}
export const numberRankKey=difficulty=>{if(!['easy','normal','hard'].includes(difficulty))throw Error('난이도를 확인해 주세요.');return 'number-rush'+(difficulty==='normal'?'':'-'+difficulty);};
export function numberChallenge(day,difficulty='normal'){const count=difficulty==='easy'?6:difficulty==='hard'?16:9,size=difficulty==='hard'?4:3;return{count,size,board:difficulty==='normal'?numberBoard(day):shuffle(Array.from({length:count},(_,i)=>i+1),random(day+':numbers:'+difficulty))};}

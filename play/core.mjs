export const GAME_IDS=['color-spot','memory-grid','night-library','last-train','room-maker','profile-card','number-rush','daily-lock'];
export const kstDate=(date=new Date())=>new Date(+date+32400000).toISOString().slice(0,10);
export function random(seed){let n=2166136261;for(const ch of String(seed))n=Math.imul(n^ch.charCodeAt(0),16777619);return()=>{n+=0x6D2B79F5;let t=Math.imul(n^n>>>15,1|n);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;};}
export function shuffle(items,rng){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export const colorRound=(seed,round)=>{const rng=random(seed+':color:'+round),size=round<2?3:4;return {size,target:Math.floor(rng()*size*size),hue:Math.floor(rng()*300),difference:Math.max(8,24-round*4)};};
export const memoryRound=(seed,round)=>{const count=3+round;return {size:4,targets:shuffle([...Array(16).keys()],random(seed+':memory:'+round)).slice(0,count),showMs:1800+round*300};};
export const numberBoard=day=>shuffle([...Array(9)].map((_,i)=>i+1),random(day+':numbers'));
export function feedback(code,guess){const exact=guess.filter((d,i)=>d===code[i]).length;return {exact,misplaced:guess.filter(d=>code.includes(d)).length-exact};}
const possibleCodes=()=>{const a=[];for(let x=0;x<10;x++)for(let y=0;y<10;y++)for(let z=0;z<10;z++)if(new Set([x,y,z]).size===3)a.push([x,y,z]);return a;};
export function lockPuzzle(day){
 const rng=random(day+':lock'),codes=possibleCodes(),answer=shuffle([...Array(10).keys()],rng).slice(0,3);let remaining=codes,clues=[];
 for(const guess of shuffle(codes,rng)){
  if(guess.join('')===answer.join(''))continue;
  const f=feedback(answer,guess),filtered=remaining.filter(code=>{const v=feedback(code,guess);return v.exact===f.exact&&v.misplaced===f.misplaced;});
  if(filtered.length>=remaining.length)continue;
  clues.push({guess,...f,before:remaining.length,after:filtered.length});remaining=filtered;if(remaining.length===1)break;
 }
 if(remaining.length!==1)throw Error('Puzzle must have one solution');
 return {day,answer,clues};
}
export function solveClues(clues){return possibleCodes().filter(code=>clues.every(c=>{const f=feedback(code,c.guess);return f.exact===c.exact&&f.misplaced===c.misplaced;}));}
export const palettes=[{id:'peach',name:'복숭아빛',wall:'#ffe6dc',floor:'#d79579',ink:'#51385b'},{id:'mint',name:'민트빛',wall:'#dff5ec',floor:'#82b7a7',ink:'#244c54'},{id:'night',name:'밤하늘',wall:'#363957',floor:'#202339',ink:'#f3e8cb'}];
export const xml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
export function roomSvg({palette=0,object=0,poster=0}={}){
 const p=palettes[palette]||palettes[0];const item=[`<rect x="116" y="295" width="166" height="62" rx="17" fill="#e5b8e9"/><rect x="130" y="279" width="139" height="48" rx="15" fill="#c99bd5"/><path d="M135 357v12m125-12v12" stroke="${p.ink}" stroke-width="8"/>`,`<rect x="114" y="307" width="167" height="15" rx="5" fill="#f8d6a2"/><path d="M130 322v55m135-55v55" stroke="${p.ink}" stroke-width="9"/><rect x="161" y="258" width="75" height="49" rx="5" fill="${p.ink}"/><rect x="168" y="265" width="61" height="32" fill="#d0edf5"/>`,`<rect x="124" y="236" width="145" height="130" rx="5" fill="#efbb83"/><path d="M135 275h123m-123 42h123" stroke="${p.ink}" stroke-width="5"/><path d="M148 246v25m14-25v25m13-25v25m28 18v25m13-25v25m14-25v25m-67 15v22m17-22v22" stroke="#7d6b9d" stroke-width="10"/>`][object]||'';
 const art=[`<circle cx="358" cy="153" r="25" fill="#fa9674"/>`,`<path d="m336 171 23-42 24 42z" fill="#64bca7"/>`,`<path d="m337 146 13-17 16 24 13-16" fill="none" stroke="#9c91d4" stroke-width="7"/>`][poster]||'';
 return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450"><rect width="600" height="450" fill="${p.wall}"/><path d="M0 335h600v115H0z" fill="${p.floor}"/><path d="M70 335V75h460v260" fill="none" stroke="${p.ink}" stroke-opacity=".15" stroke-width="3"/><rect x="319" y="111" width="80" height="82" rx="3" fill="#fffaf0" stroke="${p.ink}" stroke-width="5"/>${art}<ellipse cx="226" cy="379" rx="151" ry="33" fill="#fff4d2" opacity=".7"/>${item}<path d="M453 322v-83m0 40c-42 0-39-48-15-29m15 3c39-43 50 11 0 19" stroke="#458a6e" fill="none" stroke-width="9"/><path d="m431 310 8 48h29l9-48" fill="#f5c26d"/><text x="300" y="425" text-anchor="middle" font-family="sans-serif" font-size="13" fill="${p.ink}">한끗놀이터 · 내가 꾸민 작은 방</text></svg>`;
}
export function profileSvg({palette=0,avatar=0,nickname='오늘의 나'}={}){
 const p=palettes[palette]||palettes[0],name=Array.from(nickname.trim()).slice(0,12).join('')||'오늘의 나';
 const faces=[`<circle cx="300" cy="155" r="61" fill="#f5b993"/><path d="M242 140q58-90 116 0" fill="#493854"/>`,`<path d="m245 120-10-42 45 28m40 0 45-28-10 42" fill="#f5b993" stroke="#493854" stroke-width="5"/><circle cx="300" cy="155" r="61" fill="#f5b993"/>`,`<rect x="241" y="98" width="118" height="118" rx="27" fill="#a2d5c4"/><path d="M300 98V76m-8-3h16" stroke="#493854" stroke-width="6"/>`][avatar]||'';
 return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450"><rect width="600" height="450" rx="24" fill="${p.wall}"/><circle cx="300" cy="158" r="94" fill="#fff7e7"/>${faces}<circle cx="278" cy="157" r="5" fill="#493854"/><circle cx="322" cy="157" r="5" fill="#493854"/><path d="M283 180q17 15 34 0" stroke="#493854" fill="none" stroke-width="4"/><text x="300" y="303" text-anchor="middle" fill="${p.ink}" font-family="sans-serif" font-weight="700" font-size="32">${xml(name)}</text><text x="300" y="350" text-anchor="middle" fill="${p.ink}" font-family="sans-serif" font-size="18">오늘도 내 취향대로.</text><text x="300" y="421" text-anchor="middle" fill="${p.ink}" font-family="sans-serif" font-size="13">한끗놀이터 · 나만의 캐릭터 카드</text></svg>`;
}

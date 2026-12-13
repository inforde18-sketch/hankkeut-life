import {mkdir,writeFile} from 'node:fs/promises';
import {moreGames} from './more-content.mjs';
import * as C from './more-core.mjs';
const dir=new URL('./previews/',import.meta.url);await mkdir(dir,{recursive:true});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rect=(x,y,w,h,c='#e9ecdf')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${c}"/>`;
const text=(x,y,t,size=24,c='#252830')=>`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="${size}" fill="${c}" font-family="sans-serif">${esc(t)}</text>`;
function board(n,values,colors){const size=Math.min(350/n,74),w=n*size,x=(600-w)/2,y=(420-w)/2;return values.map((v,i)=>rect(x+(i%n)*size+2,y+Math.floor(i/n)*size+2,size-4,size-4,colors?.(v,i)||'#e9ecdf')+text(x+(i%n+.5)*size,y+(Math.floor(i/n)+.5)*size,v,size*.43)).join('');}
for(const g of moreGames){let art='';
 switch(g.id){
 case'three-in-row':art=board(3,['○','×','','','○','×','','','○']);break;
 case'four-in-row':art=board(7,Array.from({length:42},(_,i)=>i>=28?(i%3?'●':'○'):'·'));break;
 case'flip-discs':art=board(6,C.reverseStart().map(v=>v===1?'●':v===2?'○':''),()=> '#81aa89');break;
 case'dots-boxes':for(let y=0;y<4;y++)for(let x=0;x<4;x++){art+=text(190+x*72,90+y*72,'•',30);if(x<3&&y<3)art+=rect(203+x*72,88+y*72,48,4,'#d48b65');}break;
 case'pawn-race':art=board(3,C.pawnStart().map(v=>v===1?'♙':v===2?'♟':''));break;
 case'peg-jump':art=board(5,C.pegStart().map(v=>v===1?'●':v===0?'○':''),(v,i)=>C.pegStart()[i]===-1?'#fafaf7':'#e4e8d9');break;
 case'tower-hanoi':for(let i=0;i<3;i++)art+=rect(160+i*140,85,6,250,'#918878')+rect(110+i*140,333,105,8,'#716c5f');for(let j=0;j<4;j++)art+=rect(105+j*12,299-j*40,116-j*24,34,['#90ae77','#b8cb8b','#e5cc86','#dfa578'][j]);break;
 case'river-cargo':case'river-team':art=rect(40,60,170,300,'#e9edd5')+rect(390,60,170,300,'#e9edd5')+rect(230,200,140,35,'#c59d77')+text(120,135,g.id==='river-cargo'?'늑대 · 염소':'A팀 3명',21)+text(120,190,g.id==='river-cargo'?'양배추':'B팀 3명',21)+text(300,270,'→',40);break;
 case'water-jugs':art=rect(170,150,90,190,'#b5dce5')+rect(340,65,90,275,'#d1e5e9')+text(215,245,'3L',32)+text(385,245,'5L',32);break;
 case'last-stone':art=board(7,Array(21).fill('●'));break;
 case'pour-colors':for(let i=0;i<5;i++){art+=rect(80+i*95,80,65,260,'#e9eeef');for(let j=0;j<C.pourStart()[i].length;j++)art+=rect(84+i*95,275-j*58,57,55,['#e9a292','#a6c4eb','#e9d283'][C.pourStart()[i][j]]);}break;
 case'double-tiles':art=board(4,[2,4,8,0,4,8,16,0,8,16,32,0,16,32,64,128],v=>v?'#ead7a9':'#e5e0d5');break;
 case'snake-trail':art=board(12,Array(144).fill(''),(_,i)=>[65,64,63,62,74,86].includes(i)?'#678653':i===58?'#df8456':'#f0f1e9');break;
 case'brick-bounce':for(let i=0;i<24;i++)art+=rect(60+i%6*80,65+Math.floor(i/6)*35,72,26,['#df9475','#d9c37c','#91b5a4','#a0aad2'][Math.floor(i/6)]);art+=rect(240,343,120,14,'#2d3432')+text(330,265,'●',26,'#df8456');break;
 case'paddle-rally':art=rect(90,130,14,100,'#34463b')+rect(496,200,14,100,'#34463b')+text(300,210,'●',30,'#df8456');break;
 case'tap-target':art=board(3,['','','','','●','','','','']);break;
 case'moving-target':art=rect(80,65,440,290,'#f1f1e9')+text(230,240,'◎',80,'#c56a3d');break;
 case'typing-line':art=text(300,150,'오래된 책에서',33)+text(300,205,'작은 메모를 찾았다.',33)+rect(130,270,340,55,'#e9ecdf')+text(300,297,'한 줄 입력하기',20);break;
 case'initial-quiz':art=text(300,160,'ㅅ ㄱ',65)+text(300,245,'가을에 익는 빨간 과일',23);break;
 case'word-ladder':art=['COLD','CORD','CARD','WARD','WARM'].map((s,i)=>text(300,75+i*65,s,29)).join('');break;
 case'binary-balance':art=board(4,C.binarySolution);break;
 case'picture-logic':art=board(5,C.picturePatterns[0].map(v=>v?'■':'·'),v=>v==='■'?'#b7cda8':'#f0f0eb');break;
 case'mine-field':art=board(6,Array.from({length:36},(_,i)=>i<6?i%3+1:i===17?'⚑':''));break;
 case'word-search':art=board(7,C.searchPuzzle().board);break;
 case'make-twentyfour':art=text(300,150,'1 · 2 · 3 · 4',42)+text(300,245,'= 24',55);break;
 case'pipe-route':{const chars={3:'└',6:'┌',12:'┐',9:'┘',5:'│',10:'─'};art=board(4,C.pipePuzzle().solution.map(m=>chars[m]));break;}
 case'color-code':art=board(4,['1','2','3','4'],(_,i)=>['#eaa9a1','#acc9e8','#ecda8b','#b9d5a0'][i])+text(300,320,'제자리 2 · 다른 자리 1',22);break;
 case'box-pusher':{const s=C.warehouseParse(C.warehouseLevels[0]);art=board(s.w,Array.from({length:s.w*s.h},(_,i)=>s.player===i?'●':s.boxes.has(i)?'■':s.goals.has(i)?'◎':''),(_,i)=>s.walls.has(i)?'#6b716b':'#eee9d9');break;}
 case'knight-path':art=board(5,Array.from({length:25},(_,i)=>i===0?'♘':[7,11].includes(i)?'+':''));break;
 }
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="420" viewBox="0 0 600 420"><title>${esc(g.name)} 규칙 예시 그림</title><rect width="600" height="420" fill="#fafaf7"/>${art}</svg>`;await writeFile(new URL(g.id+'.svg',dir),svg);
}
await writeFile(new URL('provenance.json',dir),JSON.stringify({createdAt:'2026-12-13',kind:'original-svg-rule-examples',count:moreGames.length,notes:'자체 코드로 그린 규칙 예시이며 실제 플레이 캡처나 AI 생성 이미지가 아님. 외부 이미지·게임 코드 미사용.'},null,2));console.log('Generated 30 original SVG rule previews');

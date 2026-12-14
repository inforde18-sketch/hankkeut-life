// Static, original cartridge art. No external font, script or network request.
const ink='#171932',milk='#fff9e9',gold='#ffd442',orange='#ff754b',aqua='#50e0ca',sky='#6eacff',pink='#ff8bb2',iris='#9780ff',lime='#c4ef6c';
const svg=(body,box='0 0 320 200')=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'">'+body+'</svg>';
const rect=(x,y,w,h,c,r=0,b=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+ink+'" stroke-width="'+b+'"/>';
const dot=(x,y,r,c,b=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+ink+'" stroke-width="'+b+'"/>';
const path=(d,c,w=0,s=ink)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
const text=(x,y,t,n=30,c=ink)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="'+n+'" font-weight="900" font-family="system-ui,sans-serif">'+t+'</text>';
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const box=(x,y,w,h,c,r=6)=>rect(x+2,y+4,w,h,ink,r,3)+rect(x,y,w,h,c,r,3);
const star=(x,y,r,c)=>'<g transform="translate('+x+' '+y+') scale('+r/12+')">'+path('M-2 -12H2V-5H5V-2H12V2H5V5H2V12H-2V5H-5V2H-12V-2H-5V-5H-2Z',c)+'</g>';
const pixels=(rows,x,y,p,palette)=>rows.split('/').map((row,j)=>[...row].map((v,i)=>palette[v]?rect(x+i*p,y+j*p,p+.06,p+.06,palette[v]):'').join('')).join('');
const buddy=(x,y,p,c)=>pixels('...kkkkkk.../..kwwcccck../.kwccccccck./.kcckkckkck./kkcckkckkckk/kcccccccccck/kcccppcppcck/.kcccccccck./..kkkcckkk../.kkk.kk.kkk.',x,y,p,{k:ink,c,w:milk,p:pink});
export const mark=svg(buddy(0,1,4,orange),'0 0 48 43');
export const medal=svg(path('M26 19H7V30Q7 51 34 51M62 19H81V30Q81 51 54 51','none',6)+rect(38,44,12,25,orange,1,4)+box(22,66,44,10,gold,2)+path('M20 11H68V34Q68 57 44 57Q20 57 20 34Z',gold,4)+rect(27,17,6,17,milk)+star(46,33,12,ink)+star(10,60,7,orange)+star(77,8,7,iris),'0 0 88 84');
const arcade=['brick-bounce','paddle-rally','snake-trail','last-train','night-library','lights-out','reaction-signal'];
function space(id){
 const tint=id==='snake-trail'?'#124453':'#262657';
 return rect(0,0,320,200,tint)+repeat(6,i=>rect(0,i*33,320,33,'rgba(13,12,53,'+((6-i)*.065)+')'))+
 repeat(46,i=>rect((i*71+5)%320,(i*i*19+11)%200,i%5?2:4,2,i%4?'#54509b':milk))+
 star(35,47,7,milk)+star(275,132,10,gold)+star(65,157,6,aqua)+star(247,32,6,pink);
}
const brick=(x,y,c)=>rect(x,y+3,32,14,ink,1)+rect(x,y,32,14,c,1)+rect(x+2,y+1,28,3,'#ffffff88')+rect(x+2,y+11,28,3,'#17193255');
function action(id){
 switch(id){
 case 'brick-bounce':return repeat(24,i=>[14,15,20,21,22].includes(i)?'':brick(56+i%6*35,31+Math.floor(i/6)*19,[pink,orange,gold,aqua][Math.floor(i/6)]))+
 path('M105 157L170 77L121 159Z','#8273fb')+path('M114 157L170 77L121 159Z','#fff3bc')+repeat(5,i=>rect(130+i*9,111-i*10,5,5,i%2?gold:milk))+star(171,77,24,milk)+star(193,97,8,gold)+dot(155,103,8,milk,2)+box(70,157,92,13,orange)+rect(84,157,64,13,milk,1,2)+rect(88,159,55,3,'white');
 case 'snake-trail':return repeat(19,i=>{const x=[0,1,2,3,4,4,4,4,4,5,6,7,8,8,8,8,9,10,11][i],y=[1,1,1,1,1,2,3,4,5,5,5,5,5,4,3,2,2,2,2][i];return rect(44+x*15,45+y*18,15,18,i%2?lime:'#80d956',2,1)})+box(203,72,35,33,lime,5)+rect(225,78,6,6,ink)+rect(225,94,6,6,ink)+dot(267,90,11,orange,2)+rect(267,72,8,6,lime);
 case 'paddle-rally':return repeat(11,i=>rect(158,5+i*18,4,10,'#7677a3'))+text(120,60,'02',26,sky)+text(200,60,'04',26,pink)+box(48,103,13,65,aqua)+box(260,32,13,65,orange)+path('M100 130L209 79L212 90Z',iris)+dot(211,84,10,milk)+star(244,71,8,gold);
 case 'last-train':return dot(206,68,46,gold)+repeat(21,i=>rect(i*16,135-(i*29%45),16,84,ink))+rect(0,154,320,5,sky)+box(61,72,189,70,'#e2dcff',14)+repeat(5,i=>rect(71+i*36,83,26,28,i===3?orange:gold,3,2))+rect(63,119,185,10,'#e24d57')+dot(228,144,8,ink)+dot(86,144,8,ink)+dot(247,126,5,milk);
 case 'night-library':return dot(208,55,30,gold)+dot(223,46,26,'#222354')+box(73,108,174,50,iris)+path('M160 98Q117 77 80 91V145Q119 133 160 151Q200 133 240 145V91Q198 77 160 98Z',milk,3)+path('M160 98V150M92 103L141 108M92 117L126 120M179 109L222 101M179 122L208 116','none',3)+star(126,59,13,gold);
 case 'reaction-signal':return box(61,60,198,76,'#535085',15)+[orange,gold,lime].map((c,i)=>dot(101+i*59,98,24,i===2?c:'#37345e',4)+dot(95+i*59,91,6,i===2?milk:'#6c6b98')).join('')+star(245,63,14,milk);
 case 'lights-out':return matrix(3,3,40,(i,x,y)=>rect(x,y,36,36,[1,3,4,5,7].includes(i)?gold:'#545386',5,2)+([1,3,4,5,7].includes(i)?star(x+18,y+18,10,milk):''));
 }
}
const matrix=(w,h,p,f)=>repeat(w*h,i=>f(i,160-p*w/2+(i%w)*p,98-p*h/2+Math.floor(i/w)*p));
const keycap=(x,y,w,h,c,t,n=26)=>box(x,y,w,h,c,6)+text(x+w/2,y+h/2+n*.34,t,n);
function blocks(id){
 switch(id){
 case 'three-in-row':return matrix(3,3,44,(i,x,y)=>keycap(x,y,39,39,[0,4,8].includes(i)?gold:milk,['O','X','','X','O','X','','','O'][i]));
 case 'four-in-row':return box(60,29,200,139,sky)+matrix(6,4,31,(i,x,y)=>dot(x+15,y+15,12,[5,10,15,20].includes(i)?orange:[7,11,13,16,19,21,23].includes(i)?gold:[9,14,17,18,22].includes(i)?orange:milk,2));
 case 'flip-discs':return box(89,26,143,143,aqua)+matrix(4,4,34,(i,x,y)=>rect(x,y,34,34,'none',0,1)+([0,3,12,15].includes(i)?'':dot(x+17,y+17,13,i%3?ink:milk,2)));
 case 'dots-boxes':return rect(110,48,50,50,orange)+rect(160,98,50,50,sky)+path('M60 48H210V148H160V48H110V148H60M110 98H260','none',5)+matrix(5,3,50,(i,x,y)=>dot(x+25,y+25,7,ink));
 case 'peg-jump':return matrix(5,5,29,(i,x,y)=>[0,4,20,24].includes(i)?'':dot(x+14,y+14,12,i===12?milk:iris,3)+dot(x+10,y+10,3,milk));
 case 'double-tiles':return matrix(3,3,45,(i,x,y)=>keycap(x,y,40,40,[gold,milk,aqua,orange,iris,gold,milk,gold,pink][i],[4,2,8,16,32,4,2,4,64][i],20));
 case 'color-spot':case 'memory-grid':case 'tap-target':return matrix(3,3,44,(i,x,y)=>id==='tap-target'?dot(x+22,y+22,17,i===2?orange:milk,3)+(i===2?star(x+39,y,12,ink):''):keycap(x,y,39,39,id==='color-spot'?(i===5?'#c7abff':'#7755ed'):([0,4,5,6].includes(i)?gold:milk),''));
 case 'number-rush':case 'mini-sudoku':case 'slide-eight':case 'binary-balance':case 'mine-field':case 'word-search':{
 const tokens={'number-rush':'328619745','mini-sudoku':'1 34 3 221 343 1','slide-eight':'1234 6758','binary-balance':'1010010110010110','mine-field':'11 1!21 1','word-search':'노구름피코별산노리'}[id];
 const n=tokens.length===16?4:3,p=136/n;
 return matrix(n,n,p,(i,x,y)=>keycap(x,y,p-5,p-5,tokens[i]==='!'?orange:tokens[i]===' '?sky:[1,4,7].includes(i)?gold:milk,tokens[i],n===4?18:22));}
 case 'picture-logic':return pixels('0110110/1111111/1111111/0111110/0011100/0001000',83,33,22,{0:milk,1:ink})+rect(105,55,22,22,pink);
 case 'maze-path':return box(79,30,162,136,milk)+path('M79 67H120V96H154V58H210V30M80 130H184V90H241M120 128V166M215 123V166','none',7)+dot(99,46,9,orange)+star(226,147,12,iris);
 case 'pipe-route':return path('M58 64H118V139H201V64H262','none',34)+path('M58 64H118V139H201V64H262','none',25,aqua)+[57,109,193,250].map(x=>rect(x,42,14,43,milk,2,3)).join('');
 case 'tower-hanoi':return rect(57,153,206,9,ink)+rect(155,32,10,124,ink)+repeat(4,i=>box(78+i*16,130-i*25,163-i*32,20,[orange,gold,sky,aqua][i]));
 case 'pawn-race':case 'knight-path':return matrix(5,4,35,(i,x,y)=>rect(x,y,35,35,i%2?'#b9a3ec':milk))+(id==='pawn-race'?dot(160,71,25,gold,5)+path('M146 92H174L191 136H129Z',gold,5):pixels('00100100/00111110/01111111/11011111/11111011/00011110/00111110/01111111',105,39,13,{1:ink}))+box(118,135,84,14,id==='pawn-race'?gold:ink);
 case 'box-pusher':return buddy(60,92,6,orange)+[0,1,2].map(i=>{const x=145+i%2*56,y=i===2?44:99;return box(x,y,51,51,gold,3)+path('M'+(x+9)+' '+(y+9)+'l33 33m0 -33l-33 33','none',5)}).join('');
 }
}
function items(id){
 switch(id){
 case 'room-maker':return box(70,29,98,76,milk,1)+rect(76,35,86,64,sky)+dot(140,54,13,gold)+rect(116,29,5,74,ink)+box(89,90,139,58,pink,14)+box(87,128,144,27,orange)+box(72,110,27,48,orange)+box(214,110,27,48,orange)+box(126,105,33,27,milk);
 case 'profile-card':return box(95,23,130,149,milk,12)+buddy(118,42,7,iris)+rect(116,130,88,6,ink)+rect(129,145,62,5,ink);
 case 'daily-lock':return rect(113,23,94,115,ink,36)+rect(124,34,72,110,milk,24)+rect(135,45,50,90,sky,14)+box(76,77,168,88,gold,12)+matrix(3,1,42,(i,x,y)=>keycap(x,y+20,38,43,milk,['7','3','?'][i]));
 case 'river-team':case 'river-cargo':return dot(219,52,25,gold)+repeat(4,i=>rect(0,145+i*14,320,14,['#568dea','#4c7ae5','#386ad9','#3058ca'][i]))+buddy(100,73,5,id==='river-team'?pink:milk)+buddy(162,63,6,id==='river-team'?aqua:'#a7aabf')+path('M65 116H255L226 151H95Z',orange,4)+rect(65,111,190,11,gold,1,3)+rect(78,156,75,5,milk)+rect(197,165,58,4,milk);
 case 'water-jugs':case 'pour-colors':return repeat(3,i=>{let x=76+63*i,y=50-i*11;return rect(x,y,42,149-y,milk,11,4)+rect(x+4,y+14,34,132-y,sky,7)+repeat(2,j=>rect(x+4,120-j*24,34,24,id==='water-jugs'?sky:[orange,gold,aqua][(i+j)%3],2))+rect(x-4,y-5,50,13,milk,3,3)+rect(x+9,y+20,5,36,milk)});
 case 'last-stone':return repeat(6,i=>{let x=[86,160,234,123,197,160][i],y=[140,140,140,95,95,50][i];return dot(x,y+4,25,ink)+dot(x,y,25,i===5?gold:milk,3)+dot(x-8,y-9,6,i===5?milk:pink)});
 case 'matching-pairs':return repeat(3,i=>'<g transform="rotate('+((i-1)*13)+' '+(95+65*i)+' 100)">'+box(54+65*i,43,82,111,i===1?iris:milk,9)+(i===1?text(160,115,'?',48,milk):pixels('0110110/1111111/1111111/0111110/0011100/0001000',70+65*i,75,7,{1:orange}))+'</g>');
 case 'moving-target':return repeat(5,i=>dot(154,100,76-15*i,i%2?milk:orange,3))+path('M154 100L234 39L236 24L271 9L264 32L272 38L248 52L234 49Z',ink)+star(154,100,12,gold);
 case 'color-code':return box(52,62,216,71,milk)+repeat(4,i=>dot(86+i*49,98,19,[orange,aqua,iris,gold][i],3)+dot(81+i*49,92,5,milk));
 case 'typing-line':return box(45,45,230,107,iris)+matrix(7,2,29,(i,x,y)=>keycap(x,y-12,24,23,milk,'',14))+box(104,119,112,19,gold);
 case 'word-ladder':return matrix(3,3,45,(i,x,y)=>keycap(x,y,40,39,i===3||i===7?gold:milk,'CATB ATBOT'.replace(' ','')[i],22));
 case 'make-twentyfour':return keycap(68,57,85,85,milk,'2',56)+keycap(165,57,85,85,gold,'4',56);
 case 'arithmetic-pick':case 'pattern-next':case 'word-pieces':case 'color-rule':case 'initial-quiz':{
 const chars={'arithmetic-pick':'＋−×÷','pattern-next':'248?','word-pieces':'피코노리','color-rule':'빨강파랑','initial-quiz':'ㅍㅋㄴㄹ'}[id];
 return repeat(4,i=>'<g transform="rotate('+[-10,5,-6,9][i]+' '+(70+i*60)+' 100)">'+keycap(41+i*60,i%2?76:59,54,61,id==='color-rule'?milk:[gold,milk,aqua,pink][i],'')+text(68+i*60,i%2?117:100,chars[i],30,id==='color-rule'?(i<2?'#3262ea':'#e43c52'):ink)+'</g>');
 }
 }
}
export function cartridge(id,index){
 if(arcade.includes(id))return svg(space(id)+action(id));
 const bg=[aqua,'#a593ff',pink,'#ffc947','#92caff','#ff966f','#b2e687'][(index*3+2)%7];
 const art=blocks(id)??items(id);
 if(!art)throw Error('Missing artwork '+id);
 const bgArt=rect(0,0,320,200,id==='daily-lock'?sky:bg)+
 path('M-5 104L205 -5H285L-5 145ZM86 205L324 80V102L132 205Z','#ffffff20')+
 repeat(5,i=>star([36,67,260,284,52][i],[64,23,168,64,150][i],[10,5,9,6,5][i],i%2?ink:milk));
 return svg(bgArt+art);
}

// Piconori postcard set. All coordinates are relative to a 160 x 100 print.
const aqua='#60dcd0',orange='#ff8a49',skyBlue='#86cff7',ink='#22203e',snow='#fff8df',peach='#ffad78',red='#f65c53',butter='#ffdc59',mint='#58d8b2',sea='#348baf',blue='#7077df',rose='#f7a3be',leaf='#427e5e',lime='#a9dd74',dusk='#42356c',wood='#b86446';
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const r=(x,y,w,h,c=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
const o=(x,y,w,h,c,b=2)=>r(x-b,y-b,w+b*2,h+b*2)+r(x,y,w,h,c);
const xy=(x,y,w,h,c)=>r(x+3,y,w-6,h,c)+r(x,y+3,w,h-6,c);
const card=(x,y,w,h,c)=>xy(x-2,y-2,w+4,h+4,ink)+xy(x,y,w,h,c);
const oval=(x,y,a,b,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"/>';
const round=(x,y,d,c)=>oval(x,y,d+2,d+2,ink)+oval(x,y,d,d,c);
const turn=(d,x,y,art)=>'<g transform="rotate('+d+' '+x+' '+y+')">'+art+'</g>';
const star=(x,y,c=snow)=>r(x-1,y-5,2,10,c)+r(x-5,y-1,10,2,c)+r(x-2,y-2,4,4,c);
const cloud=(x,y)=>r(x,y,26,3,snow)+r(x+5,y-3,15,4,snow)+r(x+8,y-6,7,4,snow);
const shade=(y=85)=>oval(80,y,51,5,'#22203e36');
const sky=(c,night=false)=>r(0,0,160,100,c)+(night?
 times(28,i=>r(i*47%159,i*i*7%75,1.5,1.5,i%2?'#ddafff':snow))+oval(126,22,13,13,butter)+oval(132,18,12,12,c)+star(20,29)+star(55,13,butter):
 cloud(8,24)+cloud(117,32)+oval(122,17,10,10,butter)+cloud(131,19));
const ground=(c,c2)=>r(0,0,160,100,c)+r(0,72,160,28,c2)+r(0,72,160,2)+r(0,76,160,2,'#fff4')+shade();
const pattern=(c,c2)=>r(0,0,160,100,c)+times(10,i=>r(i*18,0,8,100,c2))+times(6,i=>r(0,i*18,160,8,c2));
const hills=()=>times(16,i=>r(i*10,48+Math.abs(5-i)*3,10,54,'#6ea9af'))+times(16,i=>r(i*10,46+Math.abs(12-i)*3,10,60,leaf))+r(0,70,160,30,lime)+r(0,71,160,2,'#daee7c');
const bush=(x,y)=>xy(x,y,24,12,leaf)+xy(x+4,y-7,12,14,leaf)+r(x+6,y-4,4,3,lime);
const tree=(x,y)=>r(x-2,y,4,26,ink)+xy(x-12,y-20,24,34,leaf)+xy(x-8,y-26,16,37,lime)+r(x-5,y-20,4,7,'#eaf583');
const city=()=>times(12,i=>{const y=41+(i*47)%28;return r(i*14,y,14,64,i%2?dusk:ink)+times(3,j=>r(i*14+3+j*4,y+4,2,5,(i+j)%3?butter:blue));});
const sparkles=()=>star(20,42)+star(139,58)+star(119,15,butter);
const plant=(x,y)=>o(x-9,y-15,18,15,red)+o(x-11,y-17,22,4,peach)+r(x-1,y-37,2,18)+xy(x-12,y-35,11,12,leaf)+xy(x+1,y-41,11,12,mint)+r(x-9,y-32,4,3,lime);
const book=(x,y,w,c)=>o(x,y,w,8,c)+r(x+4,y+1,w-4,6,snow)+r(x+10,y+4,w-10,1,peach);
const mug=(x,y,c)=>card(x+16,y+4,13,13,c)+r(x+21,y+7,5,7,snow)+card(x,y,22,21,c)+r(x,y,22,4,ink)+r(x+3,y+2,16,2,wood)+r(x+4,y+7,3,10,snow)+r(x+5,y-10,2,6,snow)+r(x+8,y-16,2,6,snow)+r(x+15,y-12,2,7,snow);
const bloom=(x,y,c)=>r(x-1,y,2,16,leaf)+xy(x-6,y-6,12,12,c)+r(x-2,y-2,4,4,butter);
const screen=(x,y,c)=>o(x+24,y+34,10,10,ink)+o(x+15,y+43,28,3,ink)+card(x,y,58,36,snow)+o(x+4,y+4,50,24,c);
const heart=(x,y,c)=>r(x-8,y-4,16,6,c)+r(x-6,y-7,5,3,c)+r(x+1,y-7,5,3,c)+r(x-5,y+2,10,3,c)+r(x-2,y+5,4,3,c);
const music=(x,y,c)=>r(x,y,2,13,c)+r(x,y,12,3,c)+r(x+10,y,2,13,c)+r(x-4,y+10,6,5,c)+r(x+6,y+10,6,5,c);
const ticket=(x,y,c)=>o(x,y,34,18,c)+r(x+22,y,2,18)+star(x+11,y+9,ink);
const art={
 'snack-map':()=>pattern('#ffcc85','#ff846735')+shade()+oval(79,74,55,14,ink)+oval(79,73,52,12,snow)+
 o(45,39,52,32,peach)+r(45,48,52,6,snow)+r(45,59,52,5,red)+xy(42,31,58,13,snow)+r(50,37,7,10,snow)+r(80,37,8,13,snow)+round(71,23,9,red)+r(67,18,4,3,snow)+r(72,9,8,5,leaf)+
 turn(13,109,58,round(109,58,18,'#d48138')+times(7,i=>r(98+(i*9)%21,47+(i*5)%21,4,4,wood)))+sparkles(),
 'music-pick':()=>ground('#ab96ff','#7462c8')+card(33,24,94,58,rose)+r(36,28,88,5,'#ffe0d8')+round(69,53,24,ink)+round(69,53,19,'#4a4770')+round(69,53,16,ink)+round(69,53,9,butter)+r(67,51,4,4)+turn(23,110,35,o(108,34,4,29,snow)+o(106,57,9,9,mint))+round(110,35,6,snow)+music(14,24,ink)+music(130,54,snow)+star(90,13),
 'movie-night':()=>sky('#373064',true)+card(30,17,91,58,ink)+r(34,21,83,48,blue)+oval(81,46,16,16,peach)+r(34,54,83,15,sea)+r(61,56,31,2,butter)+r(70,62,16,2,butter)+
 times(6,i=>card(i*30-8,79,26,26,'#ad405a'))+o(101,53,29,31,snow)+times(3,i=>r(102+i*11,53,5,31,red))+times(8,i=>round(102+i*4,49-(i*5)%9,5,butter))+turn(-13,60,77,ticket(43,68,butter)),
 'bookstore-route':()=>ground('#a0d9d2',wood)+times(2,j=>times(11,i=>{const h=18+i*7%13;return o(i*15,32+j*34-h,11,h,[red,blue,butter,snow,leaf][(i+j)%5],1)+r(i*15+2,25+j*34,7,2,snow)})+o(-1,32+j*34,163,4,wood))+
 book(33,76,62,blue)+book(30,66,60,red)+book(39,56,55,butter)+turn(-12,107,61,card(87,33,39,53,leaf)+r(92,34,2,51,mint)+star(108,55,butter)+r(100,70,17,2,snow)),
 'photo-eye':()=>sky('#7fcef4')+hills()+shade()+turn(-9,80,52,card(36,31,87,47,'#343651')+o(50,23,18,8,orange)+r(36,33,87,14,snow)+r(42,36,14,7,red)+r(103,37,13,6,ink)+round(81,55,23,mint)+round(81,55,18,ink)+round(81,55,12,blue)+round(86,61,6,dusk)+r(73,46,8,8,snow))+star(38,23)+star(127,72),
 'cooking-rhythm':()=>pattern('#ffe6aa','#e77e5822')+r(0,68,160,32,wood)+o(36,76,86,9,ink)+r(48,71,60,4,orange)+card(25,49,109,9,ink)+card(40,40,78,33,red)+r(47,45,6,21,peach)+o(37,38,84,5,snow)+turn(-13,72,24,card(42,18,74,8,red)+o(70,10,16,7,ink))+bloom(132,73,lime)+round(126,79,7,orange)+r(9,79,25,4,butter)+star(113,22),
 'museum-walk':()=>ground('#ffe8ba','#d4a48d')+o(36,10,87,53,wood)+o(40,14,79,45,butter)+r(44,18,71,37,'#9892ee')+oval(90,31,10,10,peach)+times(7,i=>r(44+i*10,32+Math.abs(2-i)*4,11,23-Math.abs(2-i)*4,leaf))+r(110,68,16,5,snow)+r(22,76,116,3,red)+[23,81,136].map(x=>r(x,69,3,22)+r(x-4,89,11,3)+round(x+1,67,4,butter)).join(''),
 'festival-stop':()=>sky('#473a86',true)+city()+round(82,42,31,rose)+round(82,42,27,dusk)+r(80,41,5,44,snow)+times(8,i=>turn(i*45,82,42,r(81,12,2,30,snow)))+round(82,42,6,butter)+times(8,i=>card(Math.round(82+31*Math.cos(Math.PI*i/4))-5,Math.round(42+31*Math.sin(Math.PI*i/4))-3,10,9,[red,aqua,butter,rose][i%4]))+times(2,i=>{const x=6+i*100;return o(x,72,47,20,snow)+times(5,j=>o(x+j*10,62,9,12,j%2?red:butter,1))+r(x+6,77,35,10,wood)})+star(39,15,butter),
 'little-shop':()=>sky('#acf1ed')+r(0,77,160,23,'#8dcc94')+bush(10,70)+bush(124,66)+o(36,24,88,61,snow)+o(45,49,36,25,sea)+r(62,49,2,25,ink)+o(91,46,23,39,leaf)+r(95,51,14,15,mint)+r(95,72,3,3,butter)+o(48,14,64,13,peach)+heart(80,20,red)+times(9,i=>o(31+i*11,29,10,12,i%2?snow:red,1)+xy(31+i*11,36,10,10,i%2?snow:red))+plant(127,87)+bloom(50,63,rose)+bloom(69,63,orange),
 'walk-route':()=>sky('#88d2ff')+hills()+times(10,i=>r(78-i*4,60+i*4,10+6*i,4,'#ffe195'))+tree(23,53)+tree(134,65)+tree(40,57)+o(94,29,5,52,wood)+o(77,26,38,12,butter)+o(84,42,34,11,orange)+r(82,30,8,4)+r(104,46,9,4)+bloom(22,80,red)+bloom(121,81,snow),
 'weekend-style':()=>sky('#96daff')+hills()+tree(146,43)+tree(18,55)+turn(-5,80,80,o(27,62,107,29,snow)+times(9,i=>r(28+i*12,62,6,29,'#ff776c77'))+times(3,i=>r(27,62+i*11,107,5,'#ff776c77')))+round(73,58,20,ink)+round(73,58,17,lime)+card(45,54,55,23,'#e99c44')+times(6,i=>r(50+i*8,57,3,19,wood))+r(44,62,57,3,wood)+round(60,49,8,red)+round(77,48,9,orange)+turn(24,90,52,card(85,29,10,30,butter)+r(86,38,5,2,snow)+r(86,47,5,2,snow))+mug(105,60,skyBlue),
 'travel-style':()=>sky('#89d7f6')+r(0,67,160,33,sea)+r(0,79,160,21,'#ffe0a2')+r(0,75,160,5,snow)+shade(88)+o(66,14,29,19,ink)+r(71,18,19,11,skyBlue)+card(39,28,82,53,'#fc8748')+o(52,28,6,53,wood)+o(102,28,6,53,wood)+o(48,48,14,9,butter)+o(98,48,14,9,butter)+turn(-13,81,49,ticket(66,40,snow))+r(47,82,8,5)+r(105,82,8,5)+star(30,46),
 'cafe-style':()=>ground('#f7c6ac',wood)+o(13,10,74,52,snow)+r(17,14,66,44,'#8acedf')+cloud(20,32)+bush(52,46)+r(17,40,66,3)+r(48,14,3,44)+plant(132,75)+oval(84,80,44,7,ink)+oval(84,79,42,5,snow)+card(60,42,49,34,'#fff1ba')+card(109,49,13,18,'#fff1ba')+r(110,54,8,8,peach)+oval(84,43,26,9,ink)+oval(84,43,24,7,wood)+heart(83,42,snow)+r(77,23,3,10,snow)+r(81,17,3,6,snow)+r(94,23,3,9,snow)+book(13,79,40,red),
 'desk-style':()=>ground('#c5b2ef','#e0976e')+screen(53,20,blue)+heart(82,36,rose)+plant(27,75)+mug(120,58,butter)+o(53,74,53,10,snow)+times(8,i=>r(56+i*6,76,3,3,ink))+card(113,15,15,16,butter)+r(117,13,6,4,red)+star(38,21),
 'gift-style':()=>pattern('#fbb6cb','#fff4')+shade()+o(47,39,66,43,butter)+o(42,34,76,12,butter)+o(74,34,13,48,red)+turn(23,68,26,card(55,19,25,12,red)+r(60,23,14,4,rose))+turn(-23,93,26,card(80,19,25,12,red)+r(86,23,14,4,rose))+round(80,31,6,red)+turn(12,102,54,o(93,47,18,19,snow)+heart(102,56,red))+sparkles(),
 'rainy-day-style':()=>sky('#747cac',true)+city()+times(53,i=>r(i*29%160,i*17%97,1,6,'#b2ccfa'))+r(0,84,160,16,'#6768b5')+r(50,91,53,3,skyBlue)+o(80,40,4,37,snow)+o(70,69,5,8,orange)+r(71,75,13,5,orange)+r(80,67,4,9,orange)+r(79,15,6,10)+times(10,i=>r(66-i*4,17+i*3,32+i*8,34-i*3))+times(10,i=>r(68-i*4,19+i*3,28+i*8,29-i*3,butter))+times(5,i=>xy(32+i*20,40,20,14,i%2?orange:butter))+r(80,22,4,24,orange)+star(37,24),
 'creative-start-style':()=>ground('#73d9ca','#4ca69a')+turn(-8,78,50,o(48,11,61,75,snow)+r(54,19,25,3,blue)+r(54,26,44,2,blue)+r(54,33,30,2,blue)+star(65,55,orange)+heart(88,50,rose))+turn(35,103,55,o(99,17,11,62,butter)+r(99,17,11,9,red)+r(99,28,11,3,ink)+r(102,80,5,6,ink))+sparkles(),
 'team-play-style':()=>ground('#a79afa','#6255ad')+times(2,i=>{const x=20+i*63;return turn(i?12:-12,x+29,56,card(x,37,57,32,i?rose:mint)+o(x+9,49,16,6,ink)+r(x+14,44,6,17)+round(x+45,48,4,butter)+round(x+36,57,4,red)+r(x+5,40,46,2,snow))})+heart(80,21,snow)+star(20,23,butter)+star(130,81),
 'hobby-start-style':()=>ground('#fbdc80','#ffa56d')+turn(40,79,50,round(79,66,21,wood)+round(79,50,15,wood)+oval(79,64,18,20,orange)+o(75,13,8,46,wood)+round(79,58,8,ink)+r(71,73,16,4)+o(73,5,12,16,peach)+r(76,15,1,60,snow)+r(81,15,1,60,snow))+music(25,29,ink)+music(117,50,blue)+star(129,30),
 'evening-style':()=>sky('#2d2856',true)+city()+r(0,76,160,24,wood)+book(24,79,65,blue)+book(30,69,62,red)+book(26,59,60,mint)+o(93,52,25,27,snow)+r(104,46,3,9)+xy(100,30,11,16,orange)+r(103,37,5,9,butter)+oval(105,45,38,38,'#ffdc5922')+star(70,27,butter)
};
export function postcard(id){
 if(!Object.hasOwn(art,id))throw Error('Missing test illustration '+id);
 return '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 160 100" shape-rendering="crispEdges">'+art[id]()+'</svg>';
}

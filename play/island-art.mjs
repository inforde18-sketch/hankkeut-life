// Four 320 x 200 cartridge labels, drawn locally.
const ink='#18213b',cream='#fff5d7',sun='#ffd657';
const rect=(x,y,w,h,c,r=0,b=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'" stroke="'+ink+'" stroke-width="'+b+'"/>';
const dot=(x,y,r,c,b=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+ink+'" stroke-width="'+b+'"/>';
const line=(d,c,b=0)=>'<path d="'+d+'" fill="'+c+'" stroke="'+ink+'" stroke-width="'+b+'" stroke-linejoin="round"/>';
const star=(x,y,s,c=sun)=>'<path transform="translate('+x+' '+y+') scale('+s+')" d="M0-12L3-3L12 0L3 3L0 12L-3 3L-12 0Z" fill="'+c+'"/>';
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const sky=()=>repeat(18,i=>star((i*73+21)%320,(i*53+40)%182,.25+(i%3)*.18,i%2?cream:sun));
function camera(){
 return rect(0,0,320,200,'#40388c')+sky()+line('M0 129L320 9V31L0 151Z','#6651bb')+
 '<g transform="rotate(-9 160 110)">'+rect(64,64,184,115,ink,16)+rect(64,57,184,115,'#ff856f',16,5)+
 rect(80,40,38,17,sun,6,5)+rect(129,31,72,31,cream,6,5)+rect(64,72,184,41,cream,4,4)+
 rect(211,83,21,14,'#80e4da',4,4)+dot(153,115,50,ink)+dot(153,111,46,'#8bd8ff',4)+dot(153,112,35,'#36326c',4)+
 star(153,111,2.2)+dot(173,88,6,cream)+'</g>'+star(250,35,2.1)+star(280,63,.82);
}
function post(){
 return rect(0,0,320,200,'#123e50')+sky()+dot(249,42,26,cream)+dot(260,35,25,'#123e50')+
 line('M0 140L40 122L78 145L135 113L212 135L272 104L320 128V200H0Z','#258078')+
 rect(147,110,24,85,'#df9461',2,5)+rect(97,61,131,90,'#f55b58',28,5)+rect(77,62,76,89,'#b94055',29,5)+rect(90,89,49,48,ink,7)+
 rect(170,41,8,52,cream,2,3)+rect(170,33,41,23,sun,3,4)+
 '<g transform="rotate(-11 101 113)">'+rect(44,91,88,55,cream,5,4)+line('M45 94L87 122L130 94','none',4)+'</g>'+
 repeat(5,i=>dot(43+i*40,49+((i+2)%3)*53,12,'#faff7536')+dot(43+i*40,49+((i+2)%3)*53,4,'#fcff80'))+
 line('M0 190Q78 155 180 184Q260 153 320 171V200H0Z','#65bf87');
}
function scale(){
 const fruit=(x,y,r,c)=>dot(x,y,r,c,4)+line('M'+x+' '+(y-r)+'q-1 -21 22 -15q-2 17 -22 15','#58ac6b',3)+dot(x-r*.42,y-r*.34,4,cream);
 return rect(0,0,320,200,'#ffdf95')+repeat(12,i=>rect(28*i,0,14,200,'#ffe9b0'))+
 rect(0,151,320,49,'#90d2b0')+line('M122 87H198L221 174H99Z','#f07563',5)+rect(91,164,138,16,ink,5)+
 dot(160,128,35,cream,4)+repeat(7,i=>dot(160+25*Math.cos(i*Math.PI/6),128-25*Math.sin(i*Math.PI/6),2.3,ink))+
 line('M160 128L173 112','none',4)+dot(160,128,5,'#e45347')+
 fruit(143,57,27,'#fb6751')+fruit(183,51,30,sun)+fruit(202,67,19,'#98d96c')+
 line('M73 68H247Q229 97 194 97H126Q90 97 73 68','#70d7ce',5)+fruit(55,147,25,'#fa8060')+fruit(261,146,23,'#a4da69')+star(56,46,1.15,cream);
}
function bay(){
 return rect(0,0,320,200,'#6394d4')+dot(239,54,35,'#ffdf88')+line('M0 13L154 59L0 89Z',cream)+
 line('M0 140L61 89L121 146L200 129L271 98L320 137V200H0Z','#3b6192')+rect(0,140,320,65,'#39bbca')+
 line('M129 153L143 67H178L194 153Z',cream,5)+line('M137 102L181 82L185 106L133 127Z','#fa675d')+
 rect(147,127,23,30,ink,7)+rect(137,45,46,25,sun,2,5)+rect(127,67,66,9,ink,2)+line('M129 45L160 21L191 45Z','#f65f55',5)+
 line('M69 180L93 146L131 142L168 150L206 140L237 180Z','#304366',5)+
 repeat(12,i=>rect((i*117)%321,150+11*(i%5),i%2?38:25,4,'#c7fbed',2))+star(58,41,1.5,sun)+star(238,53,1.2,cream);
}
export function islandArt(id){
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="960" height="600">'+
  ({'star-shutter':camera,'firefly-mail':post,'fruit-scale':scale,'beacon-bay':bay})[id]()+'</svg>';
}

import {mkdir,writeFile} from 'node:fs/promises';
import {newPreferenceTests} from './new-preferences.mjs';
const folder=new URL('./test-previews/',import.meta.url);await mkdir(folder,{recursive:true});
const rect=(x,y,w,h,c,r=4)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`,circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,line=(x,y,a,b,c='#263b44',w=8)=>`<path d="M${x} ${y}L${a} ${b}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const drawings={
'snack-map':circle(225,220,92,'#ead8b1')+circle(225,220,68,'#b77b41')+[[-35,-20],[20,-35],[30,25],[-20,35]].map(([x,y])=>circle(225+x,220+y,9,'#604329')).join('')+circle(410,225,76,'#eaa465')+circle(410,225,59,'#f4d18e')+line(410,170,410,280,'#fff2c7',5)+line(355,225,465,225,'#fff2c7',5),
'music-pick':circle(255,210,133,'#293b44')+circle(255,210,84,'#3c4f56')+circle(255,210,37,'#dd9a77')+circle(255,210,9,'#f8f4e9')+line(438,105,438,270,'#d39169',12)+line(438,105,500,90,'#d39169',12)+circle(421,278,23,'#d39169'),
'movie-night':rect(95,90,410,250,'#263b44')+rect(165,130,270,170,'#e4c794')+[0,1,2,3,4,5].map(i=>rect(112+i*66,102,30,14,'#f4eee3')+rect(112+i*66,314,30,14,'#f4eee3')).join('')+`<path d="M265 168L265 265L350 216Z" fill="#b16d56"/>`,
'bookstore-route':[0,1,2,3].map((i)=>rect(120+i*88,100+i%2*25,70,235-i%2*25,['#829c89','#dba07c','#b5b2d0','#e5ca8e'][i])+line(133+i*88,115+i%2*25,133+i*88,315,'#fff5e3',3)).join('')+rect(90,338,430,15,'#645147'),
'photo-eye':rect(120,120,350,230,'#344b56',18)+rect(175,92,100,40,'#344b56')+circle(295,235,80,'#d7d4bd')+circle(295,235,58,'#627e8a')+circle(280,215,16,'#a7c0ca')+rect(400,148,37,25,'#dca878')+rect(145,145,50,16,'#e3dfcb'),
'cooking-rhythm':circle(295,220,118,'#40514b')+circle(295,220,95,'#d9c4a0')+rect(392,205,130,30,'#40514b',12)+circle(295,220,53,'#f6eee0')+circle(295,220,27,'#dfac59')+line(142,104,182,188,'#b5c194',14)+line(175,91,206,181,'#b5c194',13),
'museum-walk':rect(130,85,340,260,'#b99c73')+rect(151,106,298,218,'#f1ebdf')+circle(340,170,34,'#d99471')+`<path d="M165 306L245 185L310 268L365 218L437 306Z" fill="#8ca18a"/>`+line(105,350,495,350,'#d3cbbc',4),
'festival-stop':`<path d="M75 88Q300 155 525 88" fill="none" stroke="#7d8a84" stroke-width="5"/>`+[0,1,2,3,4,5].map(i=>`<path d="M${90+i*75} ${98+(i>1&&i<4?28:10)}l27 0l-14 40Z" fill="${['#d99576','#9aae94','#e3c685'][i%3]}"/>`).join('')+rect(165,230,270,100,'#8c9aa0')+circle(300,204,24,'#c7a989')+rect(282,230,35,61,'#3c555b')+rect(135,334,330,20,'#526a71'),
'little-shop':rect(150,150,300,195,'#dfd5b9')+rect(168,220,85,125,'#637d79')+rect(285,215,130,95,'#a5c0bf')+rect(135,115,330,65,'#b77f69')+[0,1,2,3,4].map(i=>rect(138+i*66,115,33,65,'#eee6d3',0)).join('')+circle(237,280,5,'#e8d19d'),
'walk-route':`<path d="M260 420C100 340 430 260 300 200S215 130 295 65" stroke="#d6c5a8" stroke-width="58" fill="none"/>`+[0,1,2].map((i)=>rect(120+i*160,215-i%2*85,12,95,'#7c7d60')+circle(126+i*160,194-i%2*85,52,'#a4b799')).join('')
};
for(const t of newPreferenceTests){const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="420" viewBox="0 0 600 420"><title>${t.name} 자체 도형 그림</title><rect width="600" height="420" fill="#f8f5ed"/>${drawings[t.id]}</svg>`;await writeFile(new URL(t.id+'.svg',folder),svg);}
console.log('Generated 10 code-native test illustrations');

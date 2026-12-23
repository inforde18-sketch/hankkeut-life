import {height} from './run-core.mjs';

const ink='#221935',gold='#ffcd46',cream='#fff4ca',mint='#65f9ec';
const mod=(a,b)=>(a%b+b)%b;
export function painter(canvas,roof){
 const w=640,h=roof?452:580;
 canvas.width=w*1.5;canvas.height=h*1.5;
 const c=canvas.getContext('2d');
 c.scale(1.5,1.5);
 const box=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x,y,a,b)};
 function disc(x,y,r,col){
  c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
 }
 function shape(col,...p){
  c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();c.fill();
 }
 function sky(stops){
  const g=c.createLinearGradient(0,0,0,h*.72);
  stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));
  box(0,0,w,h,g);
 }
 function star(x,y,r,col){
  shape(col,x,y-r,x+r*.27,y-r*.27,x+r,y,x+r*.27,y+r*.27,x,y+r,x-r*.27,y+r*.27,x-r,y,x-r*.27,y-r*.27);
 }
 function city(offset,y,fill,lights,size){
  for(let i=-1;i<Math.ceil(640/size)+1;i++){
   const n=mod(i+Math.floor(offset/size),101);
   const x=i*size-mod(offset,size),top=y-(n*37%83);
   box(x,top,size-2,h-top,fill);
   box(x+7,top-9,14,10,fill);
   if(n%4===0){box(x+10,top-32,3,30,fill);disc(x+11,top-32,3,lights);}
   for(let j=0;j<5;j++)for(let k=0;k<3;k++){
    if((n*9+j*7+k)%4<2)box(x+6+k*size*.29,top+7+j*13,size*.16,6,lights);
   }
  }
 }
 function cat(s){
  const jump=s.y>0,step=Math.sin(s.x*.056),y=340-height(s);
  c.save();c.translate(120,y+(jump?0:Math.abs(step)*-4));c.rotate(jump?-s.vy*.002:0);
  if(s.t-s.flash<18&&s.t%6<3)c.globalAlpha=.5;
  // Scarf, tail and independent running feet.
  shape('#dc304f',-3,-33,-45,-42-step*4,-64,-36,-55,-32,-68,-25,-37,-30-step*4,-8,-24);
  c.lineCap='round';c.strokeStyle=ink;c.lineWidth=10;c.beginPath();c.moveTo(-14,-18);c.quadraticCurveTo(-43,-5,-49,-22+step*7);c.stroke();
  for(const k of [-1,1]){
   const foot=(jump?6:step*11)*k;
   box(k*11-5+foot,-14,11,14,ink);box(k*11-3+foot,-5,11,5,cream);
  }
  disc(-6,-19,18,ink);box(-14,-32,33,24,ink);
  box(-8,-30,28,7,'#f54b47');
  shape(ink,-10,-38,-9,-64,5,-53,19,-53,32,-65,34,-36);
  shape('#ff9777',-6,-56,1,-50,-6,-46, -6,-56);
  disc(12,-39,22,ink);box(-6,-45,40,21,ink);
  for(const x of [8,26]){disc(x,-40,6,cream);disc(x+2,-40,3,ink);}
  disc(18,-32,2,'#ff9477');
  c.restore();
 }
 function platform(x,end){
  if(end<=x)return;
  c.save();c.beginPath();c.rect(x,340,end-x,h-340);c.clip();
  box(x,340,end-x,115,'#6c3659');box(x,341,end-x,19,'#c45359');
  for(let i=0;i<10;i++){
   const a=i*88-mod(offsetX,88)-85;
   box(a,381,56,68,ink);box(a+5,387,46,54,i%3?'#ffb85e':'#ed7665');
   box(a+25,385,5,57,ink);box(a+4,406,49,5,ink);
  }
  box(x,340,end-x,7,'#ffe0a0');box(x,358,end-x,10,ink);
  for(let i=0;i<22;i++)box(i*32-mod(offsetX,32),347,4,11,'#80364b');
  c.restore();
 }
 let offsetX=0;
 function roofs(s){
  offsetX=s.x;
  sky(['#8255a0','#f28583','#ffcf86','#ffe5ab']);
  disc(482,161,64,'#fff1b1');
  for(let i=0;i<6;i++){
   const x=mod(i*159-s.x*.06,900)-120,y=58+i*24;
   box(x,y,126,5,'#ffe5af');box(x+42,y-7,57,8,'#ffe5af');
  }
  for(let i=0;i<4;i++){
   const x=mod(i*213-s.x*.1,850)-150;
   shape('#ec937d',x-90,248,x+92,159+i%2*38,x+264,248);
  }
  city(s.x*.16,285,'#b56379','#ffcf8c',48);
  city(s.x*.38,341,'#71436a','#ee9579',69);
  for(let i=0;i<4;i++){
   const x=i*276-mod(s.x*.47,276);
   box(x,209,6,155,'#553451');box(x-12,219,32,5,'#553451');
   c.strokeStyle='#553451';c.lineWidth=2;c.beginPath();c.moveTo(x,221);c.quadraticCurveTo(x+138,275,x+276,221);c.stroke();
  }
  let edge=0;
  for(const e of s.track.events.slice(Math.max(0,s.next-1),s.next+3)){
   const x=120+e.at-s.x;
   if(e.gap){
    platform(edge,x-e.width/2);edge=x+e.width/2;
    for(const j of [-1,1])box(x+j*e.width/2-(j===1?0:6),340,6,112,'#ffbd5d');
   }
  }
  platform(edge,640);
  for(let i=Math.max(0,s.next-1);i<s.next+3;i++){
   const e=s.track.events[i];if(!e)break;
   const x=120+e.at-s.x;
   if(!e.gap){
    c.save();c.translate(x,340);c.scale(e.width/46,e.top/48);c.translate(-x,-340);
    box(x-24,292,48,48,ink);box(x-20,296,40,40,'#c53e40');
    box(x-29,288,58,13,ink);box(x-25,291,50,6,'#ff965a');
    box(x-14,306,28,6,'#ffbf75');box(x-1,321,20,5,'#ffbf75');c.restore();
   }
   if(i>=s.next&&!(i===s.next&&s.got)){
    const y=340-e.target;
    disc(x,y,18,'#a85339');disc(x,y,15,gold);star(x,y,12,cream);
    star(x+18,y-15,4+Math.sin(s.t*.16)*2,'#fff');
   }
  }
  cat(s);
 }
 function car(x,y,scale,self,accent){
  c.save();c.translate(x,y);c.scale(scale,scale);
  const body=self?'#ff364e':accent;
  box(-51,-4,102,10,'#171029');
  for(const a of [-46,28])box(a,-24,18,25,'#100d24');
  shape(ink,-56,-12,-56,-39,-44,-48,-32,-68,32,-68,44,-48,56,-39,56,-12,43,-6,-43,-6);
  shape(body,-52,-16,-52,-36,-40,-46,-29,-64,29,-64,40,-46,52,-36,52,-16);
  shape('#122046',-35,-46,-25,-61,25,-61,35,-46);
  shape('#457aa3',-30,-48,-24,-60,12,-60,3,-48);
  box(-52,-35,104,16,ink);box(-15,-31,30,9,cream);
  for(const j of [-47,21]){
   box(j,-32,26,10,self?'#ff1747':'#ff4938');box(j,-30,26,4,'#fff3b2');
   if(self){box(j,-7,20,6,mint);shape('#3ffced99',j,-1,j+20,-1,j+16,19,j+7,33);}
  }
  if(self){box(-55,-48,110,6,ink);box(-54,-48,108,3,'#ff8888');box(-21,-16,42,3,'#ffc859');}
  c.restore();
 }
 const horizon=159;
 const scale=d=>1/(1+Math.max(-.22,d/380));
 const roadY=z=>horizon+311*z;
 function strip(a,b,x1,x2,color){
  shape(color,320+a*x1,roadY(a),320+b*x1,roadY(b),320+b*x2,roadY(b),320+a*x2,roadY(a));
 }
 function highway(s){
  sky(['#141432','#653ea4','#ff6290']);
  disc(320,126,76,'#ffbc58');
  for(let k=0;k<7;k++)box(241,100+k*10,158,k*.95+1,'#613983');
  for(let i=0;i<29;i++)star(i*83%641,i*17%108,i%4+1,cream);
  city(0,133,'#362556','#fc7fac',41);
  city(0,181,'#191737','#56baca',63);
  box(0,horizon,w,h,'#2e1b50');
  strip(0,1.4,-255,255,'#151831');
  for(const j of [-1,1]){
   strip(0,1.4,242*j,248*j,mint);strip(0,1.4,253*j,276*j,'#8d2e70');
  }
  for(let i=15;i>=-1;i--){
   const d=i*110-mod(s.x,110),z=scale(d);
   if(d< -60)continue;
   for(const j of [-1,1]){
    strip(z,scale(d+50),77*j,82*j,'#d4ccff');
    strip(z,scale(d+55),253*j,276*j,'#fe69b6');
    const x=320+j*295*z,y=roadY(z);
    box(x-4*z,y-207*z,8*z,207*z,'#13102a');
    box(x-4*z,y-207*z,8*z,104*z,'#ff72cd');
    box(x-(j>0?62:2)*z,y-208*z,64*z,8*z,cream);
   }
  }
  for(let i=s.next+2;i>=s.next-1;i--){
   const e=s.track.events[i];if(!e)continue;
   const d=e.at-s.x;if(d< -55||d>1150)continue;
   const z=scale(d),y=roadY(z);
   for(const l of e.block)car(320+(l-1)*160*z,y,z,false,l===1?'#ff9a20':'#bd87ff');
   if(d>0){
    c.save();c.translate(320+(e.target-1)*160*z,y-41*z);c.scale(z,z);
    disc(0,0,32,'#e79b2655');disc(0,0,25,gold);disc(0,0,20,'#713946');
    shape('#fff986',4,-22,-13,4,-2,4,-7,23,14,-5,3,-5,10,-22);c.restore();
   }
  }
  const lane=s.from+(s.lane-s.from)*Math.min(1,(s.t-s.moved)/5);
  c.save();if(s.t-s.flash<18&&s.t%6<3)c.globalAlpha=.5;
  car(320+(lane-1)*160,470,1,true);c.restore();
  for(let i=0;i<3;i++)box(320+(i-1)*43-16,544,32,6,i===s.lane?mint:'#73658e');
 }
 return s=>{
  if(roof)roofs(s);else highway(s);
  const age=s.t-s.spark;
  if(age<17)for(let j=0;j<7;j++){
   const a=j*2*Math.PI/7,d=26+age*2;
   star((roof?120:320+(s.lane-1)*160)+Math.cos(a)*d,(roof?310-height(s):415)+Math.sin(a)*d,9-age*.5,cream);
  }
  if(s.t-s.flash<9){c.strokeStyle='#ff364e';c.lineWidth=14;c.strokeRect(0,0,w,h);}
 };
}

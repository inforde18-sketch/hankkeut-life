import {postcards} from './taste-round.mjs';
import {inviteTop} from './play-notes.mjs';

// Only the public type IDs travel in the URL fragment. Individual answers never leave this page.
export function cardTop(hash){
 return hash.startsWith('#card=')?inviteTop('#taste='+hash.slice(6)):[];
}
export function cardLink(page,top){
 const hash='#card='+top.join('');
 if(!cardTop(hash).length)throw new Error('Invalid card');
 return page.origin+page.pathname+hash;
}
export function deviceTips(nav){
 const ua=nav.userAgent||'';
 const apple=/iPad|iPhone|iPod/i.test(ua)||(/Macintosh/.test(ua)&&nav.maxTouchPoints>1);
 const android=/Android/i.test(ua);
 const inApp=/Instagram|FBAN|FBAV|KAKAOTALK|Line\/|; wv\)/i.test(ua);
 const files=apple?'파일 앱 → 둘러보기 → 다운로드':android?'내 파일 또는 파일 앱 → 다운로드':'브라우저 다운로드 목록';
 return {apple,android,inApp,files};
}
function timed(promise,ms){
 let timer;
 return Promise.race([promise,new Promise((_,reject)=>{
  timer=setTimeout(()=>reject(new Error('이미지 준비 시간 초과')),ms);
 })]).finally(()=>clearTimeout(timer));
}
// SVG decode() may be absent or reject even when a loaded image is drawable.
export function loaded(image,ms=6500){
 if(image.complete)return image.naturalWidth>0?Promise.resolve():Promise.reject(new Error('이미지 없음'));
 let done,failed;
 return timed(new Promise((ok,fail)=>{
  done=()=>image.naturalWidth?ok():fail(new Error('빈 이미지'));
  failed=()=>fail(new Error('읽기 실패'));
  image.addEventListener('load',done);
  image.addEventListener('error',failed);
 }),ms).finally(()=>{
  image.removeEventListener('load',done);
  image.removeEventListener('error',failed);
 });
}
function pngURL(canvas){
 const src=canvas.toDataURL('image/png');
 if(!src.startsWith('data:image/png;base64,iVBOR'))throw new Error('PNG 생성 실패');
 return src;
}
function pngBlob(src){
 try{
  const bytes=Uint8Array.from(atob(src.split(',')[1]),c=>c.charCodeAt(0));
  return new Blob([bytes],{type:'image/png'});
 }catch{return null;}
}
export async function encodeCard(canvas,ms=5000){
 let blob=null;
 try{
  if(typeof canvas.toBlob==='function'){
   blob=await timed(new Promise(resolve=>canvas.toBlob(resolve,'image/png')),ms);
  }
 }catch{/* A fallback below also covers WebViews that never invoke the callback. */}
 if(blob?.size&&blob.type==='image/png')return {blob,src:null};
 const src=pngURL(canvas);
 return {blob:pngBlob(src),src};
}
export function cardShareData(blob,name,nav){
 try{
  if(!blob?.size||typeof nav.share!=='function'||typeof nav.canShare!=='function')return null;
  const data={files:[new File([blob],name,{type:'image/png'})]};
  return nav.canShare(data)?data:null;
 }catch{return null;}
}
export async function sharePNG(nav,data,button,status){
 if(button.disabled)return;
 button.disabled=true;
 try{
  // Must be called on the original tap, before any asynchronous work.
  await nav.share(data);
  status.textContent='선택한 앱에서 이미지를 확인해 주세요.';
 }catch(error){
  status.textContent=error?.name==='AbortError'?'공유를 닫았어요. 카드를 길게 누르거나 PNG 다운로드를 이용해 보세요.':'공유가 열리지 않아요. 카드를 길게 누르거나 아래에서 카드 링크를 복사해 주세요.';
 }finally{button.disabled=false;}
}

function drawCard(canvas,test,report,art){
  canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext('2d'),ink='#191a32';
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const write=(str,x,y,size,width,c=ink)=>{
   ctx.fillStyle=c;ctx.textAlign='center';ctx.font='900 '+size+'px system-ui, sans-serif';
   ctx.fillText(str,x,y,width);
  };
  rect(0,0,1080,1350,ink);rect(20,20,1040,1310,'#fff9e9');
  write(test.name,540,110,46,940);
  const n=report.names.length;
  const w=n===3?720:n===2?840:928,height=Math.round(w*5/8),x=(1080-w)/2;
  rect(x-6,155,w+12,height+12,ink);
  if(art)ctx.drawImage(art,x,161,w,height);
  else{
   rect(x,161,w,height,'#e8e1ff');
   const unit=36,colors=['#ffa583','#8ce0c3','#ffda4b','#b39bff'];
   const ids=report.winners;
   ids.forEach((id,i)=>{
    const cx=540+(i-(n-1)/2)*216,cy=161+height/2;
    rect(cx-92,cy-92,184,184,ink);rect(cx-84,cy-84,168,168,colors[id]);
    for(const dir of [-1,1])rect(cx+dir*unit-9,cy-26,18,26,ink);
    rect(cx-28,cy+30,56,11,ink);
   });
  }
  const labelY=height+230;
  write(n===1?'나의 취향':'함께 나온 취향 '+n+'가지',540,labelY,36,910,'#5346bf');
  report.names.forEach((name,i)=>{
   const mid=n===3?778+143*i:n===2?872+170*i:981;
   write(name,540,mid,n===1?80:n===2?62:52,930);
   write(postcards[test.id].lines[report.winners[i]],540,mid+(n===1?68:53),n===1?43:39,936,'#45445d');
  });
  for(let x=70;x<993;x+=31)rect(x,1154,16,4,ink);
  write('피코노리   /   취향 테스트',540,1255,40,850);
}

function element(name,cls,text){
 const node=document.createElement(name);
 node.className=cls;
 if(text)node.textContent=text;
 if(name==='button')node.type='button';
 return node;
}
function recovery(url,device,force){
 const box=element('details','card-recovery');
 box.open=force||device.inApp;
 const browser=device.apple?'Safari':device.android?'삼성 인터넷 등 기본 브라우저':'다른 브라우저';
 const help=element('p','','링크를 복사해 '+browser+' 주소창에 붙여 넣으세요. 같은 카드가 바로 열려요. 링크에는 대표 유형만 담깁니다.');
 const field=element('input','card-url');
 field.type='text';field.readOnly=true;field.value=url;field.hidden=true;
 field.setAttribute('aria-label','다시 열 카드 주소');
 field.addEventListener('click',()=>field.select());
 const note=element('p','card-message');note.setAttribute('role','status');
 const copy=element('button','button secondary','카드 링크 복사');
 copy.addEventListener('click',async()=>{
  try{
   await timed(navigator.clipboard.writeText(url),3000);
   note.textContent='복사했어요. '+browser+'에서 붙여 넣어 주세요.';
  }catch{
   field.hidden=false;field.focus();field.select();
   note.textContent='아래 주소를 길게 눌러 복사해 주세요.';
  }
 });
 box.append(element('summary','',device.inApp?'앱에서 저장이 안 되나요?':'다른 브라우저에서 저장하기'),help,copy,note,field);
 return box;
}
function compactCard(test,report){
 const frame=element('div','taste-capture');
 frame.append(element('strong','',test.name));
 for(const [i,name] of report.names.entries()){
  frame.append(element('b','',name),element('span','',postcards[test.id].lines[report.winners[i]]));
 }
 frame.append(element('small','','피코노리'));
 return frame;
}
export function saveHint(device,canShare){
 if(device.apple)return canShare?'사진 앱에 넣으려면 이미지 공유를 누르고 ‘이미지 저장’을 선택하세요.':'카드를 길게 누르고 사진 저장 메뉴를 찾아보세요.';
 if(device.android)return 'PNG 다운로드를 누르세요. 갤러리에 없다면 내 파일 또는 파일 앱의 다운로드 폴더를 확인하세요.';
 return 'PNG로 내려받거나 모바일에서 카드를 길게 눌러 보세요.';
}
export async function saveTasteCard(test,report,art,feedback,button,preview,openPreview,setCleanup){
 const device=deviceTips(navigator),url=cardLink(location,report.winners);
 let objectURL=null,canvas;
 const release=()=>{if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}};
 button.disabled=true;button.setAttribute('aria-busy','true');feedback.textContent='결과 카드를 만드는 중이에요…';
 try{
  let illustrated=true;
  try{await loaded(art);}catch{illustrated=false;}
  if(!button.isConnected)return;
  canvas=document.createElement('canvas');
  let png;
  try{
   if(!illustrated)throw new Error('그림 없음');
   drawCard(canvas,test,report,art);
   png=await encodeCard(canvas);
  }catch{
   // Resetting dimensions clears a tainted canvas before the local-only artwork retry.
   illustrated=false;
   drawCard(canvas,test,report,null);
   png=await encodeCard(canvas);
  }
  if(!button.isConnected)return;
  const image=new Image();
  image.alt=test.name+' 결과 카드 · '+report.names.join(', ');
  image.width=1080;image.height=1350;
  if(!png.src&&png.blob){
   try{
    objectURL=URL.createObjectURL(png.blob);
    image.src=objectURL;
    await loaded(image,3500);
   }catch{release();}
  }
  if(!objectURL){
   image.src=png.src||pngURL(canvas);
   await loaded(image,3500);
  }
  if(!button.isConnected)return;
  const name='piconori-'+test.id+'-'+Date.now()+'.png';
  const data=cardShareData(png.blob,name,navigator);
  const link=element('a','button','PNG 다운로드');
  link.href=image.src;link.download=name;
  const hint=element('p','card-hint',saveHint(device,!!data));
  if(!illustrated)hint.prepend('그림 대신 글자 카드로 준비했어요. ');
  const status=element('p','card-message');status.setAttribute('role','status');
  link.addEventListener('click',()=>{
   status.textContent='저장 위치는 '+device.files+'에서 확인하세요. 파일이 없으면 카드를 길게 눌러 보세요.';
  });
  const controls=element('div','card-controls');
  if(data){
   const share=element('button',device.apple?'button':'button secondary','이미지 공유');
   share.addEventListener('click',()=>sharePNG(navigator,data,share,status));
   if(device.apple){link.className='button secondary';controls.append(share,link);}
   else controls.append(link,share);
  }else controls.append(link);
  preview.replaceChildren(image,hint,controls,status,recovery(url,device,false));
  if(objectURL){
   const saved=objectURL;
   setCleanup(()=>URL.revokeObjectURL(saved));objectURL=null;
  }
  openPreview();
 }catch{
  if(!button.isConnected)return;
  const retry=element('button','button secondary','이미지 다시 만들기');
  retry.addEventListener('click',()=>{
   preview.replaceChildren();preview.hidden=true;button.setAttribute('aria-expanded','false');
   button.textContent='카드 저장';button.click();
  });
  preview.replaceChildren(compactCard(test,report),element('p','','PNG를 만들지 못했어요. 위 카드를 화면 캡처하거나 다시 시도해 주세요.'),retry,recovery(url,device,true));
  openPreview();
 }finally{
  if(canvas){canvas.width=0;canvas.height=0;}
  release();button.disabled=false;button.removeAttribute('aria-busy');
 }
}

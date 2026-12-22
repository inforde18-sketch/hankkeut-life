// No visitor ID. The random nonce lives only for this game and its one retry.
const host='piconori.pages.dev';
export function channel(referrer,here,storage,now=Date.now()){
 let ref;
 try{ref=new URL(referrer);}catch{}
 const isHub=path=>/^\/sns(?:\/(?:index\.html)?)?$/.test(path);
 const social=isHub(here.pathname);
 const key='pico-entry-v1';
 let source='other';
 if(ref?.origin===here.origin){
  try{
   const saved=JSON.parse(storage?.getItem(key));
   if(saved?.until>now && ['ig','fb','sns'].includes(saved.source))source=saved.source;
  }catch{}
  if(source==='other'&&isHub(ref.pathname))source='sns';
  if(!social&&!isHub(ref.pathname))return source;
 }else if(/(^|\.)instagram\.com$/.test(ref?.hostname))source='ig';
 else if(/(^|\.)facebook\.com$/.test(ref?.hostname))source='fb';
 // When the in-app browser strips the referrer, identify the tagged profile
 // link only. A copied link cannot prove who clicked it or which reel led here.
 if(social&&!ref&&here.searchParams?.get('utm_source')==='ig'&&here.searchParams.get('utm_medium')==='social')source='ig';
 if(social&&source==='other')source='sns';
 try{storage?.setItem(key,JSON.stringify({source,until:now+1800000}));}catch{}
 return source;
}
export function entry(){
 if(typeof location==='undefined'||location.hostname!==host)return null;
 let storage;try{storage=sessionStorage;}catch{}
 return channel(document.referrer,location,storage);
}
const source=entry();
export function countRun(game,send=submit){
 let sent=false;
 return ()=>{
  if(sent)return;
  sent=true;
  try{send(game);}catch{} // A blocked metric must never interrupt gameplay.
 };
}
async function submit(game){
 if(!source)return;
 try{
  const body=JSON.stringify({game,source,nonce:crypto.randomUUID()});
  const post=()=>fetch('/api/play-start',{method:'POST',credentials:'omit',referrerPolicy:'origin',mode:'same-origin',keepalive:true,headers:{'Content-Type':'application/json'},body});
  const res=await post().catch(()=>null);
  if(!res||res.status>=500)await post();
 }catch{}
}
export function playingInput(e){
 if(!e.isTrusted||e.defaultPrevented||e.target.closest('[data-difficulty-hud],summary,a,button:disabled,[data-reset],[data-nonplay],details'))return false;
 if(e.type==='input'||e.type==='change')return !!e.target.closest('input,textarea,select');
 if(e.type!=='click')return false;
 const control=e.target.closest('button,[role=button],input[type=checkbox],input[type=radio]');
 if(!control)return false;
 return !/대결 중단|힌트|되돌리|정답 보기|정답 확인|점수 확정|점수로 마치기|결과 공유|결말 공유|저장|새 배치|새 판|새 미로|다시 시작|처음부터|다시 기다리기|처음 배치|다른 문제|다음 문제|초기화|지우기|다시 놓기|같은 기기|컴퓨터 대전|일시정지|계속하기|친구 대결|난이도 바꾸기/.test(control.textContent.trim());
}

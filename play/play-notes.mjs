// A keepsake contains the top profile indexes only. Never persist the answers.
const keepsakeKey=id=>'piconori:top:v1:'+id;
const validTop=value=>typeof value==='string' && /^[0-3]{1,3}$/.test(value) &&
 [...new Set(value)].sort().join('')===value;
export function readTop(id){
 try{
  const value=localStorage.getItem(keepsakeKey(id));
  return validTop(value)?[...value].map(Number):[];
 }catch{return []}
}
export function writeTop(id,top){
 const value=top.join('');
 if(top.length&&!validTop(value))return false;
 try{
  if(top.length)localStorage.setItem(keepsakeKey(id),value);
  else localStorage.removeItem(keepsakeKey(id));
  return true;
 }catch{return false}
}
export function inviteTop(hash){
 const value=/^#taste=([0-3]{1,3})$/.exec(hash)?.[1];
 return validTop(value)?[...value].map(Number):[];
}
export function gameLink(page){
 const difficulty=new URLSearchParams(page.search).get('difficulty');
 return page.origin+page.pathname+(['hard','easy','normal'].includes(difficulty)?'?difficulty='+difficulty:'');
}
// Compare completed runs only, independently of public leaderboard registration.
export function compareRun(id,difficulty,score){
 const time=id==='number-rush';
 if(!['color-spot','memory-grid','box-pusher','number-rush'].includes(id)||
    !['easy','normal','hard'].includes(difficulty)||!Number.isFinite(score)||score<0)return '';
 const label=n=>time?n.toFixed(2)+'초':'Lv. '+n;
 const key='piconori:tab:v1:'+id+':'+difficulty;
 try{
  const prior=JSON.parse(sessionStorage.getItem(key)||'null');
  const has=Number.isFinite(prior)&&prior>=0;
  const improved=has&&(time?score<prior:score>prior);
  if(!has||improved)sessionStorage.setItem(key,JSON.stringify(score));
  if(!has)return '이 탭 첫 기록 · '+label(score);
  if(prior===score)return '이 탭 최고 기록과 같아요 · '+label(prior);
  const delta=Math.abs(score-prior);
  return improved?'이 탭 신기록 · '+(time?label(delta)+' 단축':delta+'레벨 상승'):
   '이 탭 최고 '+label(prior)+' · '+(time?label(delta)+' 차이':delta+'레벨 차이');
 }catch{return ''}
}

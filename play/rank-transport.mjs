// Timeouts cover both the connection and body. Retrying writes uses the same run ID.
export function createRankTransport({fetcher=globalThis.fetch,timeoutMs=12000}={}){
 const writes=new Set();
 async function api(path,data){
  const control=new AbortController();let timer;
  if(data)writes.add(control);
  const work=(async()=>{const response=await fetcher('/api/leaderboard'+path,{method:data?'POST':'GET',credentials:'same-origin',signal:control.signal,headers:data?{'Content-Type':'application/json'}:{},body:data?JSON.stringify(data):undefined});let value;try{value=await response.json();}catch{throw Error('순위 응답을 확인하지 못했습니다. 다시 시도해 주세요.');}if(!value||typeof value!=='object'||Array.isArray(value))throw Error('순위 응답 형식을 확인하지 못했습니다. 다시 시도해 주세요.');if(!response.ok){const error=Error(value.message||'순위를 잠시 이용할 수 없습니다.');error.status=response.status;throw error;}return value;})();
  try{return await Promise.race([work,new Promise((_,reject)=>{timer=setTimeout(()=>{const error=Error('연결이 지연되고 있습니다. 잠시 뒤 다시 시도해 주세요.');error.name='TimeoutError';reject(error);control.abort();},timeoutMs);})]);}finally{clearTimeout(timer);writes.delete(control);}
 }
 api.cancelWrites=()=>{for(const control of writes)control.abort();writes.clear();};return api;
}

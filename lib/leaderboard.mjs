import {islandRanks,islandRank} from '../play/island-rank.mjs';
import {verifyIslandProof} from './island-proof.mjs';
import {chooseSeed} from '../play/rank-opening.mjs';
import {numberRank,numberChallenge} from '../play/number-difficulty.mjs';
import {verifyLevelProof,levelGames,difficulties,rankKeyFor,levelRank} from '../play/level-rules.mjs';
import {colorRound,memoryRound,kstDate} from '../play/core.mjs';

export const rankedGames={
 ...islandRanks,
 ...Object.fromEntries(Object.entries(levelGames).flatMap(([id,g])=>Object.entries(difficulties).map(([key,d])=>[rankKeyFor(id,key),{name:g.name+' · '+d.label+' · 60초 레벨',direction:'DESC',unit:'레벨'}]))),
 'color-spot':{name:'다른 색 한 칸',direction:'DESC',unit:'점'},
 'memory-grid':{name:'반짝 기억판',max:12,direction:'DESC',unit:'칸'},
 ...Object.fromEntries(Object.entries(difficulties).map(([key,d])=>['number-rush'+(key==='normal'?'':'-'+key),{name:'숫자 순서 도전 · '+d.label,direction:'ASC',unit:'초'}]))
};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const initialized=new WeakMap();
const HOUR=3600000,DAY=24*HOUR;
const schema=[
 `CREATE TABLE IF NOT EXISTS play_rank_runs (id TEXT PRIMARY KEY,player TEXT NOT NULL,game TEXT NOT NULL,seed TEXT NOT NULL,day TEXT NOT NULL,started INTEGER NOT NULL,expires INTEGER NOT NULL,ip_key TEXT NOT NULL,finished INTEGER,score INTEGER,elapsed INTEGER,errors INTEGER)`,
 `CREATE INDEX IF NOT EXISTS play_rank_runs_ip ON play_rank_runs(ip_key,started)`,
 `CREATE INDEX IF NOT EXISTS play_rank_runs_player ON play_rank_runs(player,started)`,
 `CREATE INDEX IF NOT EXISTS play_rank_runs_expire ON play_rank_runs(expires)`,
 `CREATE TABLE IF NOT EXISTS play_rank_entries (id TEXT PRIMARY KEY,player TEXT NOT NULL,game TEXT NOT NULL,nickname TEXT NOT NULL,score INTEGER NOT NULL,elapsed INTEGER NOT NULL,errors INTEGER NOT NULL,created INTEGER NOT NULL,hidden INTEGER NOT NULL DEFAULT 0)`,
 `CREATE INDEX IF NOT EXISTS play_rank_entries_game_time ON play_rank_entries(game,created DESC)`,
 `CREATE INDEX IF NOT EXISTS play_rank_entries_player_time ON play_rank_entries(player,created DESC)`,
 `CREATE INDEX IF NOT EXISTS play_rank_entries_time ON play_rank_entries(created)`
];
async function init(db){if(!initialized.has(db)){const p=db.batch(schema.map(sql=>db.prepare(sql))).catch(e=>{initialized.delete(db);throw e;});initialized.set(db,p);}await initialized.get(db);}
function response(data,status=200,extra={}){return Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra}});}
export function periodStart(period,now){const d=new Date(now+32400000);let day=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate());if(period==='day')return day-32400000;if(period==='week')return day-((d.getUTCDay()+6)%7)*DAY-32400000;if(period==='month')return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)-32400000;return now-365*DAY;}
const compact=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const blocked=['씨발','씨팔','씹새','개새끼','좆','병신','지랄','야동','성노예','섹스','보지','자지','ㅅㅂ','ㅂㅅ','ㅈㄹ','fuck','bitch','porn','nigger'].map(compact);
export function cleanNickname(value){if(typeof value!=='string')return null;const n=value.normalize('NFKC').trim().replace(/ +/g,' '),key=compact(n);if([...n].length<2||[...n].length>12||!/^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u.test(n)||/[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/u.test(n))return null;if(blocked.some(w=>key.includes(w))||/시발(?!점)/u.test(key)||/^(?:피코노리|piconori|놀다감|한끗|운영자|관리자|공식|admin|moderator|support|staff|noldagam|hankkeut)/u.test(key)||/(?:\d{7,}|https?|www)/iu.test(n))return null;return n;}
export function verifyProof(run,proof,now){if(!!levelRank(run.game))return verifyLevelProof(run,proof,now);const elapsed=now-run.started;if(!Number.isSafeInteger(elapsed)||elapsed<500||elapsed>30*60000||!proof||typeof proof!=='object')return null;
 const island=islandRank(run.game);if(island)return verifyIslandProof(island,run,proof,elapsed);
 if(numberRank(run.game)){const {count}=numberChallenge(run.day||'2026-12-13',numberRank(run.game).difficulty),clicks=proof.clicks;if(!Array.isArray(clicks)||clicks.length<count||clicks.length>200||!clicks.every(v=>Number.isInteger(v)&&v>=1&&v<=count))return null;let next=1,errors=0;for(const v of clicks){if(next>count)return null;if(v===next)next++;else errors++;}return next===count+1?{score:elapsed,elapsed,errors}:null;}
 if(run.game==='color-spot'){const guesses=proof.guesses;if(elapsed<60000||elapsed>90000||!Array.isArray(guesses)||guesses.length>400)return null;let score=0;for(const v of guesses){const p=colorRound(run.seed,score);if(!Number.isInteger(v)||v<0||v>=p.size*p.size)return null;if(v===p.target)score++;}return{score,elapsed,errors:guesses.length-score};}
 if(run.game==='memory-grid'){const selections=proof.selections;if(!Array.isArray(selections)||selections.length!==3)return null;let score=0,min=0;for(let i=0;i<3;i++){const p=memoryRound(run.seed,i),values=selections[i];min+=p.showMs;if(!Array.isArray(values)||values.length!==p.targets.length||new Set(values).size!==values.length||!values.every(v=>Number.isInteger(v)&&v>=0&&v<16))return null;score+=values.filter(v=>p.targets.includes(v)).length;}return elapsed>=min?{score,elapsed,errors:12-score}:null;}return null;
}
async function body(request){if(!request.headers.get('content-type')?.startsWith('application/json')||Number(request.headers.get('content-length'))>65536)return null;const reader=request.body?.getReader();if(!reader)return null;let size=0,chunks=[];try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>65536){await reader.cancel();return null;}chunks.push(value);}const merged=new Uint8Array(size);let at=0;for(const c of chunks){merged.set(c,at);at+=c.length;}return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(merged));}catch{return null;}finally{reader.releaseLock();}}
function playerOf(request){const value=(request.headers.get('cookie')||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('noldagam_player='))?.slice(16);return uuid.test(value||'')?value.toLowerCase():null;}
async function ipKey(request,now){const v=new URL(request.url).origin+'|'+Math.floor(now/DAY)+'|'+(request.headers.get('CF-Connecting-IP')||'unknown');const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v));return [...new Uint8Array(b)].map(n=>n.toString(16).padStart(2,'0')).join('');}
const publicEntry=(row,player)=>({id:row.id,nickname:row.nickname,score:row.score,elapsed:row.elapsed,errors:row.errors,createdAt:row.created,isMine:!!player&&row.player===player});

export async function handleLeaderboard({request,env},{now=Date.now()}={}){
 const url=new URL(request.url),action=url.pathname.slice('/api/leaderboard'.length),method=request.method;
 if(action==='/mine'){
  if(method!=='GET')return response({message:'조회 전용입니다.'},405,{Allow:'GET'});
  const player=playerOf(request);
  if(!player)return response({recognized:false,entries:[],next:null});
  const db=env?.COMMENTS_DB;
  if(!db)return response({message:'저장소에 연결할 수 없습니다.'},503);
  const cursor=url.searchParams.get('after');
  if(cursor!==null&&!uuid.test(cursor))return response({message:'목록을 다시 열어 주세요.'},400);
  try{
   await init(db);
   const after=cursor?' AND (created,id)<(SELECT created,id FROM play_rank_entries WHERE player=? AND id=?)':'';
   const {results}=await db.prepare('SELECT id,game,nickname,score,created FROM play_rank_entries WHERE player=? AND hidden=0 AND created>=?'+after+' ORDER BY created DESC,id DESC LIMIT 21')
    .bind(player,now-365*DAY,...(cursor?[player,cursor]:[])).all();
   const entries=results.slice(0,20);
   return response({recognized:true,entries,next:results.length>20?entries.at(-1).id:null});
  }catch{return response({message:'이전 기록을 불러올 수 없습니다.'},503)}
 }
 if(!['','/start','/activate','/finish','/publish','/remove'].includes(action))return response({message:'없는 순위 경로입니다.'},404);
 if(action===''&&!['GET','HEAD'].includes(method)||action!==''&&method!=='POST')return response({message:'지원하지 않는 요청입니다.'},405,{Allow:action?'POST':'GET, HEAD'});
 if(action&&(request.headers.get('origin')!==url.origin||request.headers.get('sec-fetch-site')==='cross-site'))return response({message:'이 사이트에서만 기록을 등록할 수 있습니다.'},403);
 const db=env?.COMMENTS_DB;if(!db)return response({message:'순위 저장소 연결을 준비하고 있습니다. 게임은 그대로 이용할 수 있어요.',code:'storage_unavailable'},503);
 try{await init(db);const player=playerOf(request);
  if(!action){const game=url.searchParams.get('game')||'number-rush',period=url.searchParams.get('period')||'live';if(!Object.hasOwn(rankedGames,game)||!['live','day','week','month','all'].includes(period))return response({message:'게임과 기간을 확인해 주세요.'},400);const eligible=game==='color-spot'?' AND elapsed BETWEEN 60000 AND 90000':'';const order=`score ${rankedGames[game].direction}, errors ${rankedGames[game].collect?'DESC, created ASC':'ASC, elapsed ASC, created ASC'}, id ASC`,since=periodStart(period,now);
   const sql=period==='live'?`SELECT * FROM play_rank_entries WHERE game=? AND hidden=0 AND created>=?${eligible} ORDER BY created DESC,id DESC LIMIT 50`:`SELECT * FROM (SELECT *,ROW_NUMBER() OVER(PARTITION BY player ORDER BY ${order}) AS best FROM play_rank_entries WHERE game=? AND hidden=0 AND created>=?${eligible}) WHERE best=1 ORDER BY ${order} LIMIT 50`;
   const {results}=await db.prepare(sql).bind(game,period==='live'?now-365*DAY:since).all();const data={game,period,generatedAt:now,periodStart:since,entries:results.map((r,i)=>({...publicEntry(r,player),rank:period==='live'?null:i+1})),maxRows:50};if(method==='HEAD')return new Response(null,{headers:{'Cache-Control':'no-store'}});return response(data);
  }
  const data=await body(request);if(!data)return response({message:'기록 형식을 확인해 주세요.'},400);
  if(action==='/start'){
   if(data.consent!==true||typeof data.game!=='string'||!Object.hasOwn(rankedGames,data.game))return response({message:'게임과 자동 순위 도전 요청을 확인해 주세요.'},400);
   if(data.nickname!==undefined&&!cleanNickname(data.nickname))return response({message:'닉네임은 2~12자로 입력해 주세요. 부적절 표현·운영자 사칭·연락처는 사용할 수 없습니다.'},400);
   const who=player||crypto.randomUUID(),id=crypto.randomUUID(),seed=chooseSeed(data.game,data.previousOpening),day=kstDate(new Date(now)),ip=await ipKey(request,now);
   await db.batch([db.prepare('DELETE FROM play_rank_runs WHERE expires<?').bind(now-DAY),db.prepare('DELETE FROM play_rank_entries WHERE created<?').bind(now-365*DAY)]);
   const {meta}=await db.prepare(`INSERT INTO play_rank_runs(id,player,game,seed,day,started,expires,ip_key) SELECT ?,?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM play_rank_runs WHERE ip_key=? AND started>=?)<12 AND (SELECT COUNT(*) FROM play_rank_runs WHERE player=? AND started>=?)<6 AND (SELECT COUNT(*) FROM play_rank_runs WHERE started>=?)<3000`).bind(id,who,islandRank(data.game)||(data.waitForInput===true&&levelRank(data.game))?'ready:'+data.game:data.game,seed,day,now,now+30*60000,ip,ip,now-60000,who,now-60000,now-DAY).run();
   if(!meta.changes)return response({message:'잠시 쉬었다가 다시 도전해 주세요. 등록 요청이 많아 제한 중입니다.'},429,{'Retry-After':'60'});
   const cookie=`noldagam_player=${who}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${url.protocol==='https:'?'; Secure':''}`;
   return response({runId:id,seed,day,startedAt:now,expiresAt:now+30*60000},201,{'Set-Cookie':cookie});
  }
  if(!player)return response({message:'새 도전을 시작해 주세요. 자동 순위 기록에는 브라우저의 필수 쿠키가 필요합니다.'},403);
  if(action==='/remove'){
   if(!uuid.test(data.entryId||''))return response({message:'기록을 확인해 주세요.'},400);const {meta}=await db.prepare('UPDATE play_rank_entries SET hidden=1 WHERE id=? AND player=? AND hidden=0').bind(data.entryId,player).run();return meta.changes?response({message:'내 기록을 순위에서 제외했습니다.'}):response({message:'내 기록을 확인할 수 없습니다.'},404);
  }
  if(!uuid.test(data.runId||''))return response({message:'도전 기록을 확인해 주세요.'},400);const run=await db.prepare('SELECT * FROM play_rank_runs WHERE id=? AND player=?').bind(data.runId,player).first();if(!run||run.expires<now)return response({message:'도전 시간이 만료됐습니다. 새로 시작해 주세요.'},410);
  // A prepared level run reserves its seed. Only its first activation can move the deadline.
  if(action==='/activate'){
   const key=run.game.startsWith('ready:')?run.game.slice(6):run.game;
   if((!levelRank(key)&&!islandRank(key))||run.finished!==null)return response({message:'시작할 수 없는 도전입니다.'},409);
   const {meta}=await db.prepare('UPDATE play_rank_runs SET game=?,started=?,expires=? WHERE id=? AND player=? AND game=? AND finished IS NULL AND expires>=?')
    .bind(key,now,now+30*60000,run.id,player,'ready:'+key,now).run();
   return meta.changes?response({started:true}):response({message:'이미 시작한 도전입니다.'},409);
  }
  if(run.game.startsWith('ready:'))return response({message:'게임판에서 먼저 플레이해 주세요.'},409);
  if(action==='/finish'){
   if(run.finished===null){const verified=verifyProof(run,data.proof,now);if(!verified)return response({message:'완료한 선택 기록을 확인할 수 없습니다. 일반 플레이는 계속 이용할 수 있어요.'},400);await db.prepare('UPDATE play_rank_runs SET finished=?,score=?,elapsed=?,errors=? WHERE id=? AND player=? AND finished IS NULL').bind(now,verified.score,verified.elapsed,verified.errors,run.id,player).run();}
   const checked=await db.prepare('SELECT * FROM play_rank_runs WHERE id=? AND player=?').bind(run.id,player).first();return response({game:checked.game,score:checked.score,elapsed:checked.elapsed,errors:checked.errors,verified:true});
  }
  if(action==='/publish'){
   const nickname=cleanNickname(data.nickname);if(data.consent!==true||!nickname)return response({message:'닉네임은 2~12자의 글자·숫자·공백·_-를 사용해 주세요. 부적절 표현, 운영자 사칭과 연락처는 등록할 수 없습니다.'},400);if(run.finished===null)return response({message:'게임 완료와 기록 확인이 먼저 필요합니다.'},409);
   if(run.game==='color-spot'&&(run.elapsed<60000||run.elapsed>90000))return response({message:'새 60초 도전으로 다시 시작해 주세요.'},409);const existing=await db.prepare('SELECT * FROM play_rank_entries WHERE id=? AND player=?').bind(run.id,player).first();if(existing)return response({entry:publicEntry(existing,player),message:'이미 등록된 기록입니다.'});
   const {meta}=await db.prepare(`INSERT INTO play_rank_entries(id,player,game,nickname,score,elapsed,errors,created) SELECT ?,?,?,?,?,?,?,? WHERE (?=1 OR NOT EXISTS(SELECT 1 FROM play_rank_entries WHERE player=? AND created>=?)) AND (SELECT COUNT(*) FROM play_rank_entries)<100000 ON CONFLICT(id) DO NOTHING`).bind(run.id,player,run.game,nickname,run.score,run.elapsed,run.errors,now,!!levelRank(run.game)||!!numberRank(run.game)||!!islandRank(run.game)?1:0,player,now-60000).run();
   if(!meta.changes){const duplicate=await db.prepare('SELECT * FROM play_rank_entries WHERE id=? AND player=?').bind(run.id,player).first();return duplicate?response({entry:publicEntry(duplicate,player),message:'이미 등록된 기록입니다.'}):response({message:'기록은 1분에 한 번 등록할 수 있습니다. 잠시 뒤 다시 눌러 주세요.'},429,{'Retry-After':'60'});}
   const entry=await db.prepare('SELECT * FROM play_rank_entries WHERE id=?').bind(run.id).first();return response({entry:publicEntry(entry,player),message:'실제 플레이 기록을 순위에 등록했습니다.'},201);
  }
  return response({message:'지원하지 않는 요청입니다.'},400);
 }catch{return response({message:'지금은 순위를 불러오거나 저장할 수 없습니다. 잠시 뒤 다시 시도해 주세요.',code:'storage_error'},503);}
}

import './first-play-tests.mjs';
import {islandIds} from './island-games.mjs';
import './island-tests.mjs';
import './run-tests.mjs';
import './card-save-tests.mjs';
import './taste-round-tests.mjs';
import './puzzle-help-tests.mjs';
import './start-count-tests.mjs';
import './social-tests.mjs';
import './balance-tests.mjs';
import './replay-tests.mjs';
import './random-tests.mjs';
import './reliability-tests.mjs';
import './all-difficulty-tests.mjs';
import './difficulty-tests.mjs';
import './preference-details-tests.mjs';
import {newPreferenceTests} from './new-preferences.mjs';
import './new-preferences-tests.mjs';
import {MORE_GAME_IDS} from './more-content.mjs';
import './more-tests.mjs';
import {NEW_GAME_IDS} from './extra-core.mjs';
import {preferenceTests} from './extra-content.mjs';
import './extra-tests.mjs';
import './leaderboard-tests.mjs';
import './level-tests.mjs';
import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {GAME_IDS,kstDate,colorRound,memoryRound,numberBoard,lockPuzzle,solveClues,feedback,roomSvg,profileSvg} from './core.mjs';
import {games,stories} from './content.mjs';
import pages from '../runtime/play-pages.generated.mjs';
import meta from '../runtime/publication-meta.generated.mjs';
import {onRequest} from '../functions/_middleware.js';
const config=JSON.parse(await readFile('site.config.json','utf8'));
assert.equal(config.siteExperience,'play');assert(config.siteClosed&&config.publicationPaused&&!config.ads.enabled&&!config.social.enabled);
for(const[path,expected]of [['content/articles.json','fc8148d53ed9691f9f8e2bf65746b1eb618a4a90'],['content/queue.json','543b9b98ed4b52a6830fc3e461ac12d1d8f7c63e']]){const b=await readFile(path);assert.equal(createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex'),expected,'Original content changed');}
assert.deepEqual(games.map(g=>g.id),[...GAME_IDS,...NEW_GAME_IDS,...MORE_GAME_IDS,...islandIds,...newPreferenceTests.map(t=>t.id),...preferenceTests.map(t=>t.id)]);assert.equal(games.length,74);
assert.equal(kstDate(new Date('2026-12-12T14:59:59Z')),'2026-12-12');assert.equal(kstDate(new Date('2026-12-12T15:00:00Z')),'2026-12-13');
let puzzleChecks=0;
for(let n=0;n<120;n++){
 const day=kstDate(new Date(Date.UTC(2026,0,1+n))),p=lockPuzzle(day),solutions=solveClues(p.clues);assert.equal(solutions.length,1);assert.deepEqual(solutions[0],p.answer);assert.deepEqual(lockPuzzle(day),p);assert(p.clues.every(c=>c.after<c.before));puzzleChecks++;
 assert.deepEqual([...numberBoard(day)].sort((a,b)=>a-b),[1,2,3,4,5,6,7,8,9]);
 for(let r=0;r<5;r++){const color=colorRound(day,r);assert(color.target>=0&&color.target<color.size**2);assert(color.difference>=8);}
 for(let r=0;r<3;r++){const m=memoryRound(day,r);assert.equal(m.targets.length,3+r);assert.equal(new Set(m.targets).size,3+r);assert(m.targets.every(n=>n>=0&&n<16));}
}
assert.deepEqual(feedback([0,1,2],[0,2,1]),{exact:1,misplaced:2});assert.deepEqual(feedback([0,1,2],[3,4,5]),{exact:0,misplaced:0});
for(const story of Object.values(stories)){const seen=new Set(),endings=new Set();function visit(key,depth){assert(depth<12);if(seen.has(key))return;seen.add(key);const n=story.nodes[key];assert(n);if(n.ending)endings.add(n.ending);else{assert(n.choices.length>=2);for(const[,next]of n.choices)visit(next,depth+1);}}visit(story.start,0);assert.equal(seen.size,Object.keys(story.nodes).length);assert.equal(endings.size,3);}
const rooms=new Set();for(let palette=0;palette<3;palette++)for(let object=0;object<3;object++)for(let poster=0;poster<3;poster++)rooms.add(roomSvg({palette,object,poster}));assert.equal(rooms.size,27);
assert(profileSvg({nickname:'<script>&"'}).includes('&lt;script&gt;&amp;&quot;'));assert(!profileSvg({nickname:'<script>'}).includes('<script>'));assert(profileSvg({nickname:''}).includes('오늘의 나'));
const oldLink=(path,method='GET')=>onRequest({request:new Request('https://hankkeut-life.pages.dev'+path,{method}),next:async()=>new Response('static asset')});
for(const path of ['/','/?type=duel','/games/color-spot/','/games/number-rush/?difficulty=easy&from=share','/guides/color-spot/','/ranking/','/sns/','/sitemap.xml','/robots.txt']){
 for(const method of ['GET','HEAD']){
  const res=await oldLink(path,method);
  assert.equal(res.status,308,path);
  assert.equal(res.headers.get('location'),'https://piconori.pages.dev'+path);
 }
}
assert.equal((await oldLink('/api/publication-status')).status,410);
for(const action of ['start','finish','publish'])assert.equal((await oldLink('/api/leaderboard/'+action,'POST')).status,410);
assert.equal((await oldLink('/ads.txt')).status,410);
const previousPage=await oldLink('/ranking/previous/');
assert.equal(previousPage.status,200);
assert.match(previousPage.headers.get('X-Robots-Tag'),/noindex/);
assert.match(await previousPage.text(),/data-previous-ranks/);
assert.equal((await oldLink('/ranking/previous/','HEAD')).status,200);
assert.equal((await oldLink('/api/leaderboard/mine')).status,200);
assert.equal((await oldLink('/api/leaderboard/remove','POST')).status,403);
assert.equal((await oldLink('/play-assets/images/color-spot.jpg')).status,200);
assert.equal((await oldLink('/games/color-spot/','POST')).status,405);
assert.equal((await oldLink('/articles/old/')).status,410);
assert.equal((await oldLink('/not-a-game/')).status,404);
const response=(path,method='GET')=>onRequest({request:new Request('https://piconori.pages.dev'+path,{method}),next:async()=>new Response('static asset')});
// Pages injects its beacon into static HTML; simulate the asset binding without sending visits.
const measuredPath='/games/initial-quiz/';
const measuredUrl='https://piconori.pages.dev'+measuredPath;
const beaconOrigin='https://static.cloudflareinsights.com/beacon.min.js';
const measured=await onRequest({
 request:new Request(measuredUrl+'?utm_source=ig'),
 env:{ASSETS:{fetch:async url=>{
  assert.equal(url,measuredUrl);
  return new Response(pages.routes[measuredPath].body.replace('</body>',`<script defer src="${beaconOrigin}"></script></body>`),{headers:{'Content-Type':'text/html'}});
 }}}
});
const rendered=await measured.text();
assert.equal(rendered.split(beaconOrigin).length,2);
assert.match(rendered,/data-kst-day=/);
const policy=measured.headers.get('Content-Security-Policy');
assert(policy.includes("script-src 'self' "+beaconOrigin+";"));
assert(policy.includes("connect-src 'self' https://cloudflareinsights.com/cdn-cgi/rum;"));
for(const path of ['/games/roof-dash/','/games/neon-drive/']){
 const current=pages.routes[path].body;
 const prior=current.replace(/play-assets\/v-[a-f0-9]+\/app\.mjs/,'play-assets/v-old/app.mjs');
 assert.notEqual(current,prior);
 const stale=await onRequest({
  request:new Request('https://piconori.pages.dev'+path),
  env:{ASSETS:{fetch:async()=>new Response(prior,{headers:{'Content-Type':'text/html'}})}}
 });
 assert.equal(await stale.text(),await (await response(path)).text());
}
const fallback=await onRequest({request:new Request(measuredUrl),env:{ASSETS:{fetch:async()=>{throw Error('offline')}}}});
assert.equal(await fallback.text(),await (await response(measuredPath)).text());
assert(!(await response('/missing/')).headers.get('Content-Security-Policy').includes('cloudflareinsights'));
assert(pages.routes['/privacy/'].body.includes('Cloudflare Web Analytics'));
assert.equal((await response('/ranking/previous/')).headers.get('Location'),'https://hankkeut-life.pages.dev/ranking/previous/');
assert.match(await (await response('/ranking/')).text(),/이전 기록 관리/);
assert.match(await (await response('/ads.txt')).text(),/^google\.com, pub-\d{16}, DIRECT, f08c47fec0942fa0\n$/);
assert.equal((await response('/ads.txt','POST')).status,410);
const actualNow=Date.now;
try { for(const [instant,expected]of [['2026-12-12T14:59:59Z','2026-12-12'],['2026-12-12T15:00:00Z','2026-12-13']]) {Date.now=()=>Date.parse(instant);assert((await (await response('/games/number-rush/')).text()).includes('data-kst-day="'+expected+'"'));} } finally {Date.now=actualNow;}
assert.equal(Object.keys(pages.routes).filter(p=>p.startsWith('/games/')).length,74);assert.equal(Object.keys(pages.routes).filter(p=>p.startsWith('/guides/')).length,74);
for(const[path,route]of Object.entries(pages.routes)){
 assert.equal((await response(path)).status,200,path);const head=await response(path,'HEAD');assert.equal(head.status,200);assert.equal(await head.text(),'');assert.equal((await response(path,'POST')).status,path==='/sns/'?410:405);
 if(!route.type.startsWith('text/html'))continue;assert(route.body.includes('lang="ko"'));assert.equal((route.body.match(/<h1[ >]/g)||[]).length,1);assert(!/undefined|googlesyndication|api\.openai\.com|onclick=/.test(route.body));
 for(const m of route.body.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)){const link=m[1];if(link.startsWith('/play-assets/'))await stat('dist'+link);else assert(pages.routes[link],'Broken internal link: '+link);}
}
for(const p of JSON.parse(await readFile('content/articles.json','utf8'))){assert.equal((await response('/articles/'+p.slug+'/')).status,410);await assert.rejects(stat('dist/articles/'+p.slug+'/index.html'));}
for(const path of ['/api/comments?article=any','/api/comments?report=1','/assets/share.png','/feed.xml'])for(const method of ['GET','POST'])assert.equal((await response(path,method)).status,410);
for(const path of ['/sns','/sns/','/sns/?utm_source=ig','/sns/index.html']){
 const landing=await response(path);assert.equal(landing.status,200);
 const html=await landing.text();assert(html.includes('href="/games/color-spot/"'));assert(html.includes('social-color.jpg'));
 assert.equal((await response(path,'POST')).status,410);
}
assert.equal((await response('/sns/old/')).status,410);
assert.equal((await response('/not-a-game/')).status,404);assert.equal((await response('/games/color-spot')).status,200);
const status=await (await response('/api/publication-status')).json();assert.equal(status.gameCount,54);assert.equal(status.testCount,20);assert.equal(status.contentCount,74);assert.equal(status.publicArticleCount,0);assert.equal(status.nextRelease,null);
assert(!Object.keys(pages.routes).some(p=>p.startsWith('/articles/')));assert.deepEqual(meta.articles,[]);
for(const [id,key]of [['color-spot','color-spot-level'],['memory-grid','memory-grid-level'],['box-pusher','box-pusher-level'],['number-rush','number-rush'],...islandIds.map(id=>[id,['roof-dash','neon-drive'].includes(id)?id+'-sprint':id])]){const html=pages.routes['/games/'+id+'/'].body;assert(html.includes('data-rank-nickname'));assert(!html.includes('data-rank-optin'));assert(html.includes('data-leaderboard-game="'+key+'"'));assert(html.includes('완료 후 닉네임·기록·등록 시각이 자동 공개됩니다.'));}
assert(pages.routes['/privacy/'].body.includes('별도의 동의 체크나 등록 버튼은 없습니다.'));
// Every runtime import must share one release URL, including transitive dependencies.
const entryVersion=pages.routes['/games/color-spot/'].body.match(/app\.mjs\?v=([a-f0-9]{12})/)[1];
const dir='/play-assets/v-'+entryVersion+'/';
for(const route of Object.values(pages.routes)){
 if(route.body.includes('app.mjs?v='))assert(route.body.includes(dir+'app.mjs?v='+entryVersion));
}
const {gameSettings:builtSettings}=await import('../dist'+dir+'difficulty-catalog.mjs?v='+entryVersion);
const {islandIds:builtIslands}=await import('../dist'+dir+'island-games.mjs?v='+entryVersion);
for(const id of islandIds){
 assert(builtIslands.includes(id),id);
 if(['roof-dash','neon-drive'].includes(id)){
  assert.equal(builtSettings(id,'sprint').index,3);
  for(const type of ['games','guides'])assert.doesNotMatch(pages.routes['/'+type+'/'+id+'/'].body,/난이도|쉬움|보통|어려움/);
 }
 for(const d of ['easy','normal','hard'])assert.equal(builtSettings(id,d).id,id);
}
for(const file of pages.assets.filter(p=>p.endsWith('.mjs'))){
 assert(file.startsWith(dir),file);
 const source=await readFile('dist'+file,'utf8');for(const match of source.matchAll(/(?:from\s*|import\s*)['"]\.\/[^'"]+\.mjs([^'"]*)['"]/g))assert.equal(match[1],'?v='+entryVersion,'Mixed or unversioned runtime import: '+file);}
const app=await readFile('play/app.mjs','utf8');assert(!/\bfetch\(|XMLHttpRequest|localStorage|sessionStorage|innerHTML|eval\(/.test(app));
assert(!(await readFile('.github/workflows/free-publish.yml','utf8')).includes('schedule:'));
console.log(`Playground checks passed: 54 games + 20 tests / 74 guides; ${puzzleChecks} unique daily puzzles; 27 room combinations; story branches; safe SVG text; all internal links; retired articles & comment POST blocked; 34+6 source archive unchanged.`);

import {traceWater} from './pipe-game.mjs';
import {pipes as randomPipes} from './random-puzzles.mjs';
import {pipeValid as waterComplete} from './more-core.mjs';
for(const d of ['easy','normal','hard']){
 for(let i=0;i<60;i++){
  const puzzle=randomPipes('stream-'+i,d);
  for(const cells of [puzzle.solution,puzzle.board]){
   const flow=traceWater(cells);
   assert.equal(flow.out&&flow.wet.size===cells.length,waterComplete(cells));
  }
 }
}
assert.equal(traceWater([5,12,9,3]).wet.size,0);
assert.equal(traceWater([10,12,10,9]).wet.size,4);
assert.equal(traceWater([10,5,10,9]).wet.size,1);
const themes=await readFile('dist/play-assets/world.css','utf8');
assert.equal(themes.split('{').length,themes.split('}').length);
for(const item of games){
 const page=await readFile('dist/games/'+item.id+'/index.html','utf8');
 assert.equal(page.includes('data-world="'+item.id+'"'),item.kind!=='test',item.id);
 if(item.kind!=='test')assert(page.includes('world.css?v=')&&page.includes('--cover:url(/play-assets/cart-'+item.id+'.svg'));
}

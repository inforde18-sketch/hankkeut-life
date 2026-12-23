import {playStart} from './play-count.mjs';
import {canonicalPath} from './publication-runtime.mjs';
import {closedResponse} from './site-closure.mjs';
import {handleLeaderboard} from './leaderboard.mjs';
export const playHeaders={
 'Cache-Control':'no-store, max-age=0','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
 'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
};
// Pages attaches its Web Analytics beacon when it serves a static HTML asset.
// Keep the stricter default policy on previews, old links, errors and APIs.
const productionHeaders={
 ...playHeaders,
 'Content-Security-Policy':playHeaders['Content-Security-Policy']
  .replace("script-src 'self'", "script-src 'self' https://static.cloudflareinsights.com/beacon.min.js")
  .replace("connect-src 'self'", "connect-src 'self' https://cloudflareinsights.com/cdn-cgi/rum")
};
async function productionHtml(context,key,route){
 if(context.env?.ASSETS){
  try{
   const asset=await context.env.ASSETS.fetch('https://piconori.pages.dev'+key);
   if(asset.status===200 && asset.headers.get('Content-Type')?.startsWith('text/html')){
    const html=await asset.text();
    // The CDN can still serve the previous page while its module directory
    // is no longer in this deployment. Prefer the bundled route on mismatch.
    const entry=route.body.match(/<script type="module" src="([^"]+)"/)?.[1];
    if(entry&&!html.includes('src="'+entry+'"'))return route.body;
    if(html.includes('<body>') && html.includes('href="https://piconori.pages.dev'+key+'"'))return html;
   }
  }catch{
   // A failure serving analytics must not take down the game.
  }
 }
 return route.body;
}
export async function servePlay(context,meta,pages){
 const path=canonicalPath(new URL(context.request.url).pathname),method=context.request.method,head=method==='HEAD';
 if(path===null)return new Response('잘못된 주소입니다.',{status:400,headers:playHeaders});
 if(path==='/api/play-start')return playStart(context);
 const source=new URL(context.request.url);
 const legacy=source.host==='hankkeut-life.pages.dev';
 const read=method==='GET'||head;
 if(legacy&&(path==='/api/publication-status'||path.startsWith('/api/leaderboard')&&!['/api/leaderboard/mine','/api/leaderboard/remove'].includes(path)))return closedResponse(context.request,meta);
 if(read&&['/ranking/previous','/ranking/previous/','/ranking/previous/index.html'].includes(path)){
  if(!legacy)return new Response(null,{status:302,headers:{Location:'https://hankkeut-life.pages.dev/ranking/previous/','Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
  return new Response(head?null:pages.previousRanking,{headers:{...playHeaders,'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'no-referrer'}});
 }
 if(read&&source.host==='piconori.pages.dev'&&path==='/ads.txt'&&pages.adsTxt){
  return new Response(head?null:pages.adsTxt,{headers:{...playHeaders,'Content-Type':'text/plain; charset=utf-8'}});
 }
 if(path==='/api/leaderboard'||path.startsWith('/api/leaderboard/'))return handleLeaderboard(context);
 const socialEntry=['GET','HEAD'].includes(method)&&['/sns','/sns/','/sns/index.html'].includes(path);
 if(!socialEntry&&/^\/(?:articles|topics|sns|about|editorial)(?:\/|$)/.test(path)||path.startsWith('/assets/')||path==='/api/comments'||path==='/feed.xml'||path==='/ads.txt')return closedResponse(context.request,meta);
 if(!['GET','HEAD'].includes(method))return new Response(null,{status:405,headers:{...playHeaders,Allow:'GET, HEAD'}});
 if(path==='/api/publication-status')return new Response(head?null:JSON.stringify({mode:'playground',publicArticleCount:0,retainedArticleCount:meta.archivedArticleCount,retainedDraftCount:meta.queuedDraftCount,gameCount:meta.gameCount??18,testCount:meta.testCount??10,contentCount:meta.contentCount??28,guideCount:meta.guideCount??28,publicationPaused:true,adsEnabled:false,nextRelease:null}),{headers:{...playHeaders,'Content-Type':'application/json; charset=utf-8'}});
 if(pages.assets.includes(path)){const r=await context.next();return new Response(head?null:r.body,{status:r.status,headers:{...Object.fromEntries(r.headers),...playHeaders,'Cache-Control':'public, max-age=0, must-revalidate'}});}
 let key=path;if(!key.endsWith('/')&&!key.includes('.'))key+='/';if(key.endsWith('/index.html'))key=key.slice(0,-10);
 const route=pages.routes[key];
 // Legacy public links still forward, but new games and scores live only on Piconori.
 if(route&&legacy){
  // No fragment in Location so browsers carry over duel and taste challenges.
  const target='https://piconori.pages.dev'+source.pathname+source.search;
  return new Response(null,{status:308,headers:{Location:target,'Cache-Control':'public, max-age=300','Referrer-Policy':'no-referrer'}});
 }
 const production=source.host==='piconori.pages.dev' && route?.type?.startsWith('text/html');
 const headers={...(production?productionHeaders:playHeaders),'Content-Type':route?.type||'text/html; charset=utf-8'};
 if(head)return new Response(null,{status:route?200:404,headers});
 const html=production?await productionHtml(context,key,route):route?.body||pages.notFound;
 const body=html.replace('<body>','<body data-kst-day="'+new Date(Date.now()+32400000).toISOString().slice(0,10)+'">');
 return new Response(body,{status:route?200:404,headers});
}

export const closedHtml = `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><title>운영 종료 · 한끗생활</title><style>body{margin:0;background:#f7f8f4;color:#183e36;font-family:system-ui,sans-serif;font-size:18px;line-height:1.7}main{max-width:36rem;margin:15vh auto;padding:24px}h1{font-size:clamp(28px,7vw,40px);line-height:1.3}p{overflow-wrap:anywhere}</style></head><body><main><p>한끗생활</p><h1>사이트 운영을 종료했습니다.</h1><p>기존 글과 댓글 서비스는 더 이상 제공하지 않습니다.</p></main></body></html>`;

export function closedResponse(request,meta={}) {
 const path=new URL(request.url).pathname;
 const headers={'Cache-Control':'no-store, max-age=0','X-Robots-Tag':'noindex, nofollow, noarchive','X-Content-Type-Options':'nosniff'};
 const head=request.method==='HEAD';
 if(path==='/robots.txt'&&['GET','HEAD'].includes(request.method))return new Response(head?null:'User-agent: *\nDisallow: /\n',{status:200,headers:{...headers,'Content-Type':'text/plain; charset=utf-8'}});
 if(path==='/api/publication-status'&&['GET','HEAD'].includes(request.method))return new Response(head?null:JSON.stringify({siteClosed:true,publicationPaused:true,adsEnabled:false,publicArticleCount:0,retainedArticleCount:meta.archivedArticleCount??0,retainedDraftCount:meta.queuedDraftCount??0,nextRelease:null}),{status:410,headers:{...headers,'Content-Type':'application/json; charset=utf-8'}});
 return new Response(head?null:closedHtml,{status:410,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
}

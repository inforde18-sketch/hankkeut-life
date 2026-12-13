import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {onRequest} from '../functions/_middleware.js';
import meta from '../runtime/publication-meta.generated.mjs';
import {publicationPlan} from './publication-plan.mjs';
const config=JSON.parse(await readFile('site.config.json','utf8'));
assert(config.siteClosed&&config.publicationPaused&&!config.ads.enabled&&!config.social.enabled);
const posts=JSON.parse(await readFile('content/articles.json','utf8')),queue=JSON.parse(await readFile('content/queue.json','utf8'));
assert.deepEqual(publicationPlan({...config,publicationPaused:false},posts,queue,JSON.parse(await readFile('content/publication-reviews.json','utf8'))),[]);
assert.equal(posts.length,34);assert.equal(queue.length,6);assert.equal(meta.closed,true);
const routes=JSON.parse(await readFile('dist/_routes.json','utf8'));assert.deepEqual(routes.include,['/*']);assert.deepEqual(routes.exclude,[]);
assert.deepEqual((await readdir('dist')).sort(),['404.html','_headers','_routes.json','index.html','robots.txt'].sort());
const paths=['/','/index.html','/sns/','/feed.xml','/sitemap.xml','/assets/share.png','/ads.txt','/api/comments?article=anything',...posts.map(p=>'/articles/'+p.slug+'/'),...queue.map(p=>'/articles/'+p.slug+'/')];
for(const path of paths)for(const method of ['GET','HEAD','POST']) {
 const response=await onRequest({request:new Request('https://hankkeut-life.pages.dev'+path,{method}),next(){throw Error('Closed routes must not reach comment API or static assets');}});
 assert.equal(response.status,410,path);assert(response.headers.get('x-robots-tag').includes('noindex'));
 const body=await response.text();assert.equal(method==='HEAD'?body.length:body.includes('사이트 운영을 종료했습니다.'),method==='HEAD'?0:true);
}
const status=await onRequest({request:new Request('https://hankkeut-life.pages.dev/api/publication-status')});assert.equal(status.status,410);
assert.deepEqual(await status.json(),{siteClosed:true,publicationPaused:true,adsEnabled:false,publicArticleCount:0,retainedArticleCount:34,retainedDraftCount:6,nextRelease:null});
const robots=await onRequest({request:new Request('https://hankkeut-life.pages.dev/robots.txt')});assert.equal(robots.status,200);assert((await robots.text()).includes('Disallow: /'));
assert(!(await readFile('.github/workflows/free-publish.yml','utf8')).includes('schedule:'));
console.log('Closure checks passed: all 34 article routes + 6 draft routes, assets, feeds, comment POST and HEAD blocked; archive preserved.');

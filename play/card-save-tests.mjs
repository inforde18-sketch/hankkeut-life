import assert from 'node:assert/strict';
import {cardTop,cardLink,deviceTips,saveHint,cardShareData,sharePNG,encodeCard,loaded} from './card-save.mjs';

const origin='https://piconori.pages.dev',pathname='/games/travel-style/';
for(const value of ['0','1','2','3','01','02','03','12','13','23','012','013','023','123']){
 const top=[...value].map(Number);
 const url=cardLink({origin,pathname,search:'?answer=private',hash:'#taste=2'},top);
 assert.equal(url,origin+pathname+'#card='+value);
 assert.deepEqual(cardTop(new URL(url).hash),top);
}
for(const hash of ['','#taste=0','#card=10','#card=22','#card=0123','#card=9','#card=0&x=1','#card=ab','#card='])assert.deepEqual(cardTop(hash),[]);
assert.throws(()=>cardLink({origin,pathname},[2,1]));
const ios=deviceTips({userAgent:'iPhone Safari'}),galaxy=deviceTips({userAgent:'Android SamsungBrowser'}),ipad=deviceTips({userAgent:'Macintosh',maxTouchPoints:5});
assert(ios.apple&&ipad.apple&&galaxy.android&&galaxy.files.includes('내 파일'));
assert(saveHint(ios,true).includes('이미지 저장'));
assert(!saveHint(ios,false).includes('이미지 공유'));
assert(saveHint(galaxy,true).includes('다운로드'));
for(const ua of ['Instagram','FBAV','KAKAOTALK','Android; wv)'])assert(deviceTips({userAgent:ua}).inApp);

await loaded({complete:true,naturalWidth:960});
await assert.rejects(loaded({complete:true,naturalWidth:0}));
const waiting=new EventTarget();
await assert.rejects(loaded(waiting,5));
const ready=loaded(waiting,50);waiting.naturalWidth=10;waiting.dispatchEvent(new Event('load'));await ready;
const src='data:image/png;base64,iVBORw0KGgo=',toDataURL=()=>src;
for(const toBlob of [undefined,()=>{throw Error('blocked')},cb=>cb(null),cb=>cb(new Blob([])),()=>{}]){
 const result=await encodeCard({toBlob,toDataURL},5);
 assert.equal(result.src,src);assert.equal(result.blob.type,'image/png');assert.equal(result.blob.size,8);
}
await assert.rejects(encodeCard({toDataURL:()=> 'data:,'}));
const blob=new Blob(['sample'],{type:'image/png'});
assert.equal((await encodeCard({toBlob:cb=>cb(blob)})).blob,blob);
const nav={share:async()=>{},canShare:()=>true};
const file=cardShareData(blob,'test.png',nav);
assert.deepEqual(Object.keys(file),['files']);assert.equal(file.files[0].type,'image/png');
for(const x of [{},{share:nav.share},{...nav,canShare:()=>false},{...nav,canShare:()=>{throw Error('denied')}}])assert.equal(cardShareData(blob,'test.png',x),null);
for(const name of ['AbortError','NotAllowedError','DataError','ok']){
 const b={disabled:false},tip={};let called=false;
 const task=sharePNG({share:async payload=>{called=true;assert.equal(payload,file);if(name!=='ok')throw {name};}},file,b,tip);
 assert(called&&b.disabled);await task;assert(!b.disabled);
 assert(tip.textContent.includes(name==='ok'?'확인':name==='AbortError'?'닫았':'열리지'));
}
console.log('Mobile save paths passed: 14 card types, invalid links, iOS/Android tips, load timeout, PNG fallbacks, native file sharing and cancellation.');

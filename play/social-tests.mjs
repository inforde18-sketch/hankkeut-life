import assert from 'node:assert/strict';
import {featuredAt,features,instantDifficulty,instantGames,normalizeTitle} from './social-games.mjs';
import {gameSettings} from './difficulty-catalog.mjs';
import {channel} from './play-count.mjs';
import {games} from './content.mjs';
import {readFileSync} from 'node:fs';

const hub=readFileSync('dist/sns/index.html','utf8');
assert.equal((hub.match(/data-title=/g)||[]).length,games.length);
assert.equal(new Set(features.map(f=>f[1])).size,features.length);
for(const [day,id] of features){
 const atNine=Date.parse(day+'T09:00:00+09:00');
 assert.equal(featuredAt(atNine),id);
 if(id!==features.at(-1)[1])assert.notEqual(featuredAt(atNine-1),id);
 assert.ok(hub.includes('data-feature="'+id+'"'));
}
for(const [id,[mode]] of Object.entries(instantGames)){
 assert.equal(gameSettings(id,mode).seconds,0);
 assert.equal(instantDifficulty(id,'?play=1&difficulty='+mode),mode);
 assert.ok(hub.includes('/games/'+id+'/?play=1&amp;difficulty='+mode));
 assert.equal(instantDifficulty(id,'?difficulty='+mode),null);
 assert.equal(instantDifficulty(id,'?play=1&difficulty=hard'),null);
}
for(const game of games.filter(g=>!instantGames[g.id]))assert.equal(instantDifficulty(game.id,'?play=1&difficulty=normal'),null);
assert.equal(normalizeTitle('작은 4×4 스도쿠'),normalizeTitle('작은44스도쿠'));
const profile=new URL('https://piconori.pages.dev/sns/?utm_source=ig&utm_medium=social');
let saved;
const tab={setItem:(_,v)=>{saved=v;},getItem:()=>saved};
assert.equal(channel('',profile,tab,0),'ig');
assert.equal(channel(profile.href,new URL('/games/maze-path/',profile),tab,1000),'ig');
assert.equal(channel('https://m.facebook.com/',profile,tab,0),'fb');
assert.equal(channel('',new URL('/sns/',profile),tab,0),'sns');
assert.equal(channel('',new URL('/sns/?utm_source=ig',profile),tab,0),'sns');
assert.equal(channel('',new URL('/games/maze-path/?utm_source=ig&utm_medium=social',profile),tab,0),'other');
console.log('SNS checks passed: featured links, search, instant start limits, profile tags and source precedence.');

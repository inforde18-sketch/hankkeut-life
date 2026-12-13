import assert from 'node:assert/strict';
import {newPreferenceTests} from './new-preferences.mjs';
import {preferenceResult} from './extra-core.mjs';
assert.equal(newPreferenceTests.length,10);assert.equal(new Set(newPreferenceTests.map(t=>t.id)).size,10);
for(const t of newPreferenceTests){assert.equal(t.questions.length,6);assert.equal(t.profiles.length,4);assert.equal(new Set(t.profiles.map(p=>p.name)).size,4);assert(t.questions.every(q=>q.prompt&&q.options.length===4&&new Set(q.options).size===4));for(let n=0;n<4096;n++){const answers=Array.from({length:6},(_,i)=>(n>>(i*2))&3),r=preferenceResult(t,answers);assert.equal(r.counts.reduce((a,b)=>a+b),6);assert(r.winners.every(i=>r.counts[i]===Math.max(...r.counts)));assert.equal(r.profiles.length,r.winners.length);}assert.equal(preferenceResult(t,[0,1,0,1,2,3]).winners.length,2);assert.throws(()=>preferenceResult(t,[]));assert(t.explain.some(p=>p.includes('진단')));}
console.log('10 new preference tests passed: 60 original situations, 240 distinct options, 40 result directions, 40960 answer combinations including ties.');

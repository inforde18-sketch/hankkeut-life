import assert from 'node:assert/strict';
import {newPreferenceTests} from './new-preferences.mjs';
import {preferenceTests} from './extra-content.mjs';
import {preferenceDetails,preferenceReport} from './preference-details.mjs';
const tests=[...newPreferenceTests,...preferenceTests];assert.equal(tests.length,20);assert.deepEqual(Object.keys(preferenceDetails).sort(),tests.map(t=>t.id).sort());
const patterns=[[0,0,0,0,0,0],[1,1,1,1,1,1],[2,2,2,2,2,2],[3,3,3,3,3,3],[0,0,0,0,1,2],[0,0,0,1,1,2],[0,0,1,1,2,3],[0,0,1,1,2,2],[0,1,2,3,0,1]];
for(const t of tests){
 for(const p of preferenceDetails[t.id]){assert(p.meaning.length>=45);assert(p.scene.length>=15);assert.equal(p.ideas.length,2);assert(p.ideas.every(s=>s.length>=25));assert.notEqual(...p.ideas);}
 for(const answers of patterns){const r=preferenceReport(t,answers);assert.equal(r.evidence.length,6);assert.equal(r.distribution.reduce((n,p)=>n+p.count,0),6);assert.deepEqual(r.primary.map(p=>p.name),r.profiles.map(p=>p.name));for(const p of [...r.primary,...r.secondary]){assert.equal(p.evidence.length,p.count);for(const e of p.evidence){const i=t.questions.findIndex(q=>q.prompt===e.question);assert(i>=0);assert.equal(e.answer,t.questions[i].options[answers[i]]);}}assert(r.secondary.every(p=>!r.names.includes(p.name)));}
 const tied=preferenceReport(t,[0,0,1,1,2,2]);assert.equal(tied.primary.length,3);assert.equal(tied.secondary.length,0);assert(tied.pattern.includes('3개'));
 const same=preferenceReport(t,[0,0,0,0,0,0]);assert.equal(same.primary.length,1);assert.equal(same.secondary.length,0);assert.equal(same.primary[0].evidence.length,6);
 const a=preferenceReport(t,[0,0,0,1,1,2]),b=preferenceReport(t,[0,0,0,2,2,1]);assert.equal(a.primary[0].name,b.primary[0].name);assert.notEqual(a.secondary[0].name,b.secondary[0].name);
 assert.throws(()=>preferenceReport(t,[0,1]));assert.throws(()=>preferenceReport(t,[0,0,0,0,0,4]));
}
console.log('Detailed preference reports passed: 20 tests, 80 edited profiles, answer-linked evidence, 2/3-way ties, secondary preferences, 6/0 extremes, different answer mixes and invalid responses.');

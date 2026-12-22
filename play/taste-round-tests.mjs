import assert from 'node:assert/strict';
import {newPreferenceTests} from './new-preferences.mjs';
import {preferenceTests} from './extra-content.mjs';
import {preferenceReport} from './preference-details.mjs';
import {inviteTop} from './play-notes.mjs';
import {choiceOrder,postcards} from './taste-round.mjs';
import {random} from './core.mjs';
const all=[...newPreferenceTests,...preferenceTests],ids=all.map(t=>t.id);
assert.deepEqual(Object.keys(postcards).sort(),[...ids].sort());
assert.equal(new Set(Object.values(postcards).flatMap(x=>x.lines)).size,80);
const rng=random(208);
for(let trial=0;trial<300;trial++){
 const rows=choiceOrder(rng);
 assert.equal(rows.length,6);
 for(const row of rows)assert.equal([...row].sort().join(''),'0123');
 for(let j=0;j<4;j++){
  const column=rows.map(row=>row[j]);
  for(let p=0;p<4;p++)assert([1,2].includes(column.filter(i=>i===p).length));
  assert(column.every((v,i)=>!i||v!==column[i-1]));
 }
}
let cases=0;
for(const t of all){
 const card=postcards[t.id],rows=choiceOrder(rng);
 assert(card.lines.length===4&&card.lines.every(line=>line.length>7&&line.length<33));
 assert(card.ask.endsWith('?')&&ids.includes(card.next)&&card.next!==t.id);
 assert(t.explain.some(v=>v.includes('보기 순서가 바뀝니다')));
 assert.equal(new Set(t.questions.map(q=>q.prompt)).size,6);
 assert.throws(()=>preferenceReport(t,Array(6)));
 for(let n=0;n<4096;n++){
  const chosen=rows.map((row,i)=>row[(n>>(2*i))&3]);
  const r=preferenceReport(t,chosen);
  const counts=t.profiles.map((_,i)=>chosen.filter(v=>v===i).length);
  const top=counts.flatMap((v,i)=>v===Math.max(...counts)?[i]:[]);
  assert.deepEqual(r.counts,counts);
  assert.deepEqual(r.winners,top);
  assert.deepEqual(inviteTop('#taste='+r.winners.join('')),top);
  assert.deepEqual(r.names,top.map(i=>t.profiles[i].name));
  assert(r.evidence.every((e,i)=>e.answer===t.questions[i].options[chosen[i]]&&e.direction===chosen[i]));
  cases++;
 }
}
console.log('Taste review passed:',cases,'response patterns with balanced rows, all ties, evidence and comparison links.');

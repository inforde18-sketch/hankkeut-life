import assert from 'node:assert/strict';
import {games} from './content.mjs';
import {entryDifficulty} from './game-session.mjs';
import {gameLink} from './play-notes.mjs';
import {firstStep,soloGoals,knightNext,ladderNext} from './first-play.mjs';
import {knightStarts} from './rounds.mjs';
import {ladderPool} from './random-puzzles.mjs';
import {extendedLadder} from './difficulty-generators.mjs';
import {knightMoves,ladderLegal,ladderWords} from './more-core.mjs';
import {gameSettings} from './difficulty-catalog.mjs';
const gameIds=games.filter(g=>g.kind!=='test').map(g=>g.id);
assert.deepEqual(Object.keys(firstStep).sort(),gameIds.sort());
assert.equal(entryDifficulty(''),'easy');
assert.equal(entryDifficulty('?source=ig'),'easy');
let ladders=0;
for(const d of ['easy','normal','hard']){
 const page=new URL('https://example.org/games/knight-path/?difficulty='+d+'&src=ig');
 assert.equal(entryDifficulty(new URL(gameLink(page)).search),d);
 for(const id of ['double-tiles','knight-path']){
  assert.ok(gameSettings(id,d).description.includes(String(soloGoals(id,d))));
  assert.ok(soloGoals(id,d)<=soloGoals(id,d,true));
 }
 if(d==='hard')continue;
 for(const start of knightStarts){
  const path=[start],goal=soloGoals('knight-path',d);
  while(path.length<goal){
   const next=knightNext(path,goal);
   assert.ok(knightMoves(path.at(-1),path).includes(next));
   path.push(next);
  }
  assert.equal(new Set(path).size,goal);
 }
 const words=d==='easy'?ladderWords:extendedLadder;
 for(const puzzle of ladderPool(d,words)){
  let from=puzzle.start;const seen=new Set();
  while(from!==puzzle.goal){
   assert(!seen.has(from));seen.add(from);
   const to=ladderNext(from,puzzle.goal,puzzle.words);
   assert.ok(ladderLegal(from,to,puzzle.words));from=to;
  }
  ladders++;
 }
}
assert.ok(ladders>0);
assert.equal(soloGoals('double-tiles','normal',true),2048);
assert.equal(soloGoals('knight-path','normal',true),25);
console.log('First play checks passed: 52 tips, deep links, solo/duel goals, 10 knight paths, '+ladders+' word ladders.');

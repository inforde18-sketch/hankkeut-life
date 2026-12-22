import assert from 'node:assert/strict';
import {games} from './content.mjs';
import {OTHER_DIFFICULTY_IDS,gameSettings} from './difficulty-catalog.mjs';
import {levelGames} from './level-rules.mjs';
import * as D from './difficulty-generators.mjs';
import * as C from './more-core.mjs';
import * as E from './extra-core.mjs';
import {numberChallenge,numberRank,numberRankKey} from './number-difficulty.mjs';
import {numberBoard,feedback} from './core.mjs';
import {verifyProof,rankedGames} from '../lib/leaderboard.mjs';
assert.equal(OTHER_DIFFICULTY_IDS.length,49);
assert.deepEqual([...OTHER_DIFFICULTY_IDS].sort(),games.filter(g=>g.kind!=='test'&&!levelGames[g.id]).map(g=>g.id).sort());
for(const id of OTHER_DIFFICULTY_IDS){const settings=['easy','normal','hard'].map(d=>gameSettings(id,d));assert.equal(new Set(settings.map(v=>v.description)).size,3,id);assert(settings.every(v=>v.seconds>=0));}
let cases=0;
for(const d of ['easy','normal','hard'])for(let k=0;k<12;k++){
 const seed='all:'+k,n=numberChallenge('2026-12-13',d),count=D.choose(d,6,9,16);assert.equal(n.count,count);assert.deepEqual([...n.board].sort((a,b)=>a-b),Array.from({length:count},(_,i)=>i+1));assert.equal(numberRank(numberRankKey(d)).difficulty,d);assert(rankedGames[numberRankKey(d)]);
 const run={game:numberRankKey(d),started:1000,day:'2026-12-13'};assert(verifyProof(run,{clicks:Array.from({length:count},(_,i)=>i+1)},2000));assert.equal(verifyProof(run,{clicks:Array.from({length:count-1},(_,i)=>i+1)},2000),null);
 const pairs=D.pairs(seed,d);assert.equal(pairs.length,D.choose(d,8,12,16));for(const c of pairs)assert.equal(pairs.filter(v=>v.value===c.value).length,2);
 const slide=D.slide(seed,d);const digits=slide.filter(Boolean);assert.equal(digits.flatMap((v,i)=>digits.slice(i+1).filter(n=>n<v)).length%2,0);assert(!E.slideSolved(slide));
 const light=D.lights(seed,d);let b=light.board;for(const m of light.moves)b=E.toggleLights(b,m);assert(b.every(v=>!v));
 const sudoku=E.sudokuPuzzle(seed,D.choose(d,4,7,10));assert.equal(E.sudokuSolutions(sudoku.board),1);assert(E.validSudoku(sudoku.solution));
 const size=D.choose(d,4,5,7),maze=E.mazePuzzle(seed,size),route=E.mazeRoute(maze);assert.equal(route.at(-1),size*size-1);for(let i=1;i<route.length;i++){const delta=route[i]-route[i-1],dir={[-size]:0,[1]:1,[size]:2,[-1]:3}[delta];assert.equal(E.mazeMove(maze,route[i-1],dir),route[i]);}
 for(const q of [...D.math(seed,d),...D.sequences(seed,d)])assert(q.choices.includes(q.answer)&&new Set(q.choices).size===4);
 for(const q of D.words(seed,d))assert.equal(q.pieces.map(v=>v.value).sort().join(''),[...q.answer].sort().join(''));
 for(const q of D.colorRules(seed,d))assert.equal(q.answer,q.rule==='ink'?q.ink.name:q.word);
 const peg=D.pegPuzzle(seed,d);let p=peg.board;assert(D.choose(d,[5],[9],[13,14,15]).includes(p.filter(v=>v===1).length));for(const [from,to]of peg.solution){p=C.pegMove(p,from,to);assert(p);}assert.equal(p.filter(v=>v===1).length,1);
 const pour=D.pourPuzzle(seed,d);let water=pour.board;for(const [a,b]of pour.solution){water=C.pourMove(water,a,b);assert(water,'Bottle solution must use the same multi-unit pour rule as UI');}assert(C.pourSolved(water));
 const jug=D.jugSettings(d),actions=['fill0','fill1','empty0','empty1','pour01','pour10'];assert(D.shortest([0,0],v=>v.includes(jug.goal),v=>actions.map(a=>[a,D.jugStep(v,a,jug.caps)])));
 const team=D.teamSettings(d),moves=[];for(let a=0;a<=team.capacity;a++)for(let b=0;b<=team.capacity;b++)if(a+b&&a+b<=team.capacity)moves.push([a,b]);assert(D.shortest([team.count,team.count,0],v=>v[0]===0&&v[1]===0,v=>moves.map(([a,b])=>[[a,b],D.teamStep(v,a,b,team.count,team.capacity)])));
 const ladder=D.ladderSettings(d);assert(D.shortest(ladder.start,v=>v===ladder.goal,v=>ladder.words.filter(w=>C.ladderLegal(v,w,ladder.words)).map(w=>[w,w])));
 const picture=D.picture(seed,d);assert(C.pictureValid(picture.answer,picture.clues));assert.equal(picture.answer.length,D.choose(d,16,25,49));
 const msize=D.choose(d,5,6,8),mines=D.choose(d,3,6,12),mine=C.mineBoard(k,seed,msize,mines);assert(mine[k]>=0);assert.equal(mine.filter(v=>v===-1).length,mines);for(let i=0;i<mine.length;i++)if(mine[i]>=0)assert.equal(mine[i],C.mineNeighbors(i,msize).filter(j=>mine[j]===-1).length);
 const search=D.search(seed,d);for(const {word,path}of search.words){assert.equal(path.map(i=>search.board[i]).join(''),word);assert.deepEqual(C.straightPath(path[0],path.at(-1),search.size),path);}
 const pipes=C.pipePuzzle(seed,D.choose(d,2,4,6));assert(C.pipeValid(pipes.solution));assert.equal(pipes.board.length,D.choose(d,4,16,36));
 const code=D.codePuzzle(seed,d);assert.equal(code.answer.length,D.choose(d,3,4,5));assert(code.answer.every(v=>v>=0&&v<code.colors));if(d==='easy')assert.equal(new Set(code.answer).size,3);
 const lock=D.lockChallenge('2026-12-'+String(k+1).padStart(2,'0'),d);assert(lock.clues.every(c=>{const r=feedback(lock.answer,c.guess);return r.exact===c.exact&&r.misplaced===c.misplaced;}));assert.equal(lock.clues.at(-1).after,1);
 cases++;
}
assert.deepEqual(numberChallenge('2026-12-13').board,numberBoard('2026-12-13'));
for(const d of ['easy','normal','hard']){const b=[1,1,0,2,0,0,0,0,0];assert(!b[D.ticMove(b,d)]);if(d!=='easy')assert.equal(D.ticMove(b,d),2);const board=Array(42).fill(0);board[35]=board[36]=board[37]=1;assert(!board[D.connectMove(board,d)]);if(d!=='easy')assert.equal(D.connectMove(board,d),3);const rev=C.reverseStart();assert(C.reverseMoves(rev,2).includes(D.reverseMove(rev,d)));assert(!C.boxesStart().edges[D.dotsMove(C.boxesStart(),d)]);const pawn=D.pawnMove(C.pawnStart(),d);assert(C.pawnMoves(C.pawnStart(),2).some(m=>m.join()===pawn.join()));}
console.log('All-game difficulty checks passed: 49 remaining games × 3 settings; '+cases+' generated solvable sets, legal AI moves, number proof lengths and normal records preserved.');

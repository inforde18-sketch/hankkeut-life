import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {pairDeck,adjacent,slideBoard,slideMove,slideSolved,lightPuzzle,toggleLights,sudokuPuzzle,sudokuSolutions,validSudoku,mathQuestions,sequenceQuestions,mazePuzzle,mazeMove,mazeRoute,wordQuestions,colorQuestions,preferenceResult,NEW_GAME_IDS} from './extra-core.mjs';
import {extraGames,preferenceTests} from './extra-content.mjs';
for(const f of ['play/extra-app.mjs','play/extra-core.mjs','play/extra-content.mjs','play/app.mjs']){const r=spawnSync(process.execPath,['--check',f],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);}
assert.deepEqual(extraGames.map(g=>g.id),NEW_GAME_IDS);assert.equal(extraGames.length,10);assert.equal(preferenceTests.length,10);
for(let n=0;n<60;n++){
 const seed='extra-test:'+n,deck=pairDeck(seed);assert.equal(deck.length,12);assert.equal(new Set(deck.map(c=>c.id)).size,12);for(const value of new Set(deck.map(c=>c.value)))assert.equal(deck.filter(c=>c.value===value).length,2);
 const board=slideBoard(seed);assert.deepEqual([...board].sort(),[0,1,2,3,4,5,6,7,8]);const digits=board.filter(Boolean);let inversions=0;for(let i=0;i<8;i++)for(let j=i+1;j<8;j++)if(digits[i]>digits[j])inversions++;assert.equal(inversions%2,0,'Unsolvable sliding puzzle');assert(!slideSolved(board));for(let i=0;i<9;i++){const moved=slideMove(board,i);assert.equal(moved.join()===board.join(),!adjacent(i,board.indexOf(0),3));}
 const light=lightPuzzle(seed);assert(light.board.some(Boolean));let off=light.board;for(const i of light.moves)off=toggleLights(off,i);assert(off.every(v=>!v));for(let i=0;i<9;i++)assert.deepEqual(toggleLights(toggleLights(light.board,i),i),light.board);
 const sudoku=sudokuPuzzle(seed);assert(validSudoku(sudoku.solution));assert.equal(sudokuSolutions(sudoku.board),1);assert(sudoku.board.filter(v=>!v).length>=5);assert(sudoku.board.every((v,i)=>!v||v===sudoku.solution[i]));
 const maze=mazePuzzle(seed),route=mazeRoute(maze);assert.equal(route[0],0);assert.equal(route.at(-1),24);assert.equal(maze.walls.flat().filter(v=>!v).length/2,24);for(let i=1;i<route.length;i++){const delta=route[i]-route[i-1],d={[-5]:0,[1]:1,[5]:2,[-1]:3}[delta];assert.equal(mazeMove(maze,route[i-1],d),route[i]);}
 for(const q of mathQuestions(seed)){assert(q.choices.includes(q.answer));assert.equal(new Set(q.choices).size,4);}for(const q of sequenceQuestions(seed)){assert(q.choices.includes(q.answer));assert.equal(new Set(q.choices).size,4);}for(const q of colorQuestions(seed)){assert(q.answer===q.choices[q.choices.indexOf(q.answer)]);assert.notEqual(q.ink.name,q.word);assert.equal(q.answer,q.rule==='ink'?q.ink.name:q.word);}
 for(const q of wordQuestions(seed))assert.equal(q.pieces.map(p=>p.value).sort().join(''),Array.from(q.answer).sort().join(''));
}
let answerCases=0;
for(const t of preferenceTests){assert.equal(t.questions.length,6);assert.equal(t.profiles.length,4);assert.equal(new Set(t.profiles.map(p=>p.name)).size,4);assert(t.questions.every(q=>q.options.length===4&&new Set(q.options).size===4));for(let code=0;code<4096;code++){let x=code;const answers=[];for(let q=0;q<6;q++){answers.push(x%4);x=Math.floor(x/4);}const r=preferenceResult(t,answers);assert.equal(r.counts.reduce((a,b)=>a+b),6);assert(r.winners.every(i=>r.counts[i]===Math.max(...r.counts)));assert.equal(r.winners.length,r.counts.filter(c=>c===Math.max(...r.counts)).length);answerCases++;}assert.equal(preferenceResult(t,[0,1,0,1,2,3]).winners.length,2);assert.throws(()=>preferenceResult(t,[]));assert.throws(()=>preferenceResult(t,[0,0,0,0,0,9]));}
assert.equal(slideSolved([1,2,3,4,5,6,7,8,0]),true);assert(!validSudoku(Array(16).fill(1)));
const app=await readFile('play/extra-app.mjs','utf8');assert(!/\bfetch\(|XMLHttpRequest|localStorage|sessionStorage|innerHTML|eval\(/.test(app));
console.log(`Expansion checks passed: 10 new games, 10 original six-question tests; 60 generated board sets; ${answerCases} preference answer combinations including ties; syntax and no input network/storage.`);

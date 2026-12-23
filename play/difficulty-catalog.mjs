import {sprintIndex} from './run-core.mjs';
import {islands} from './island-games.mjs';
const rows={
 'night-library':[['추천 선택 안내','자유롭게 결말 찾기','90초 안에 결말'],{hard:90}],
 'last-train':[['추천 선택 안내','자유롭게 결말 찾기','90초 안에 결말'],{hard:90}],
 'room-maker':[['자유롭게 꾸미기','보이는 조건 맞추기','조건을 기억해 맞추기'],{}],
 'profile-card':[['자유롭게 꾸미기','보이는 조건 맞추기','조건을 기억해 맞추기'],{}],
 'number-rush':[['1~6 · 3×2','1~9 · 3×3','1~16 · 4×4'],{}],
 'daily-lock':[['세 자리 · 첫 숫자 도움','세 자리','네 자리 · 180초'],{hard:180}],
 'reaction-signal':[['3회 · 3.5초 반응 여유','4회 · 2초 반응 여유','5회 · 0.8초 반응 · 60초'],{hard:60}],
 'matching-pairs':[['4쌍 · 2초 뒤 닫힘','6쌍 · 1.4초 뒤 닫힘','8쌍 · 0.6초 뒤 닫힘 · 100초'],{hard:100}],
 'slide-eight':[['최소 이동 4~6회','최소 이동 10~14회','최소 이동 18~26회 · 240초'],{hard:240}],
 'lights-out':[['2칸을 눌러 만든 판','네 칸을 눌러 만든 판','7칸을 눌러 만든 판 · 120초'],{hard:120}],
 'mini-sudoku':[['빈칸 4개','빈칸 7개','빈칸 최대 10개 · 240초'],{hard:240}],
 'arithmetic-pick':[['작은 수 덧셈·뺄셈','사칙연산 · 나머지 없는 나눗셈 2문제 포함','큰 수·두 단계 계산 · 90초'],{hard:90}],
 'pattern-next':[['일정한 수 더하기','세 가지 규칙','세제곱·교대 규칙 · 90초'],{hard:90}],
 'maze-path':[['4×4 · 최단 6~10칸','5×5 · 최단 12~18칸','7×7 · 최단 20~42칸 · 120초'],{hard:120}],
 'word-pieces':[['짧은 단어 3개','단어 5개','긴 단어 7개 · 120초'],{hard:120}],
 'color-rule':[['잉크 색 기준만 6문제','교대 기준 8문제','무작위 기준 12문제 · 60초'],{hard:60}],
 'three-in-row':[['무작위 컴퓨터','승리·방어 수를 보는 컴퓨터','끝까지 수를 읽는 컴퓨터'],{hard:180}],
 'four-in-row':[['무작위 컴퓨터','즉시 승리·방어를 보는 컴퓨터','네 수 앞을 살피는 컴퓨터'],{hard:180}],
 'flip-discs':[['무작위 컴퓨터','많이 뒤집는 컴퓨터','모서리·다음 수를 보는 컴퓨터'],{hard:180}],
 'dots-boxes':[['무작위 컴퓨터','바로 얻는 땅을 보는 컴퓨터','상대에게 줄 땅도 보는 컴퓨터'],{hard:180}],
 'pawn-race':[['무작위 컴퓨터','잡기·도착을 우선하는 컴퓨터','남은 수를 끝까지 읽는 컴퓨터'],{hard:120}],
 'peg-jump':[['구슬 5개 · 풀이 안내','구슬 9개','구슬 13~15개 · 180초'],{hard:180}],
 'tower-hanoi':[['원반 3개','원반 4개','원반 5개 · 180초'],{hard:180}],
 'river-cargo':[['다음 안전한 이동 도움','짐을 다시 데려올 수 있어요','도움·되돌리기 없이 90초'],{hard:90}],
 'water-jugs':[['물병 용량·목표 무작위 · 짧은 풀이','목표 무작위 · 다음 이동 힌트','여러 단계로 계량 · 120초'],{hard:120}],
 'river-team':[['각 2~3명 · 배 2~3명','각 3~5명 · 다음 배 힌트','각 5~8명 · 배 3~4명 · 150초'],{hard:150}],
 'last-stone':[['13~15개 · 컴퓨터는 1개씩','21~23개 · 무작위 컴퓨터','29~31개 · 남은 수를 계산하는 컴퓨터'],{hard:90}],
 'pour-colors':[['2색 · 최단 3~4회 · 풀이 안내','3색 · 최단 5~7회','4색 · 최단 8~14회 · 180초'],{hard:180}],
 'double-tiles':[['목표 64 · 2만 등장','목표 512 · 2와 4 등장','목표 4096 · 타일 4개로 시작 · 시간 제한 없음'],{}],
 'snake-trail':[['한 칸에 0.46초 고정','한 칸에 0.29초 · 먹이 5개마다 0.01초씩 단축 (최단 0.21초)','한 칸에 0.155초 · 먹이 3개마다 0.01초씩 단축 (최단 0.105초)'],{}],
 'brick-bounce':[['넓은 막대 · 공 5개','기본 막대 · 공 3개','좁은 막대 · 빠른 공 · 공 2개'],{}],
 'paddle-rally':[['넓은 막대 · 느린 상대','기본 막대 · 먼저 5점','좁은 막대 · 빠른 상대'],{}],
 'tap-target':[['표적 유지 2.1초','표적 유지 1.3초','표적 유지 0.6초'],{}],
 'moving-target':[['큰 표적 6개','표적 10개','작은 표적 15개'],{}],
 'typing-line':[['짧은 문장 2개','문장 3개','긴 문장 5개 · 120초'],{hard:120}],
 'initial-quiz':[['첫 글자 도움 · 5문제','10문제','15문제 · 90초'],{hard:90}],
 'word-ladder':[['2~3회 · 추천 단어 표시','최단 4~5회 · 단어 선택 버튼','먼 단어 쌍 · 6회 이상 · 180초'],{hard:180}],
 'binary-balance':[['주어진 칸 12개','8개','주어진 칸 4개 · 180초'],{hard:180}],
 'picture-logic':[['4×4 · 일부 칸 도움','5×5','7×7 · 240초'],{hard:240}],
 'mine-field':[['5×5 · 지뢰 3개','6×6 · 6개','8×8 · 지뢰 12개 · 180초'],{hard:180}],
 'word-search':[['5×5 · 단어 3개','7×7 · 5개','9×9 · 단어 7개 · 180초'],{hard:180}],
 'make-twentyfour':[['네 수의 합으로 풀기','네 수와 사칙연산으로 24 만들기','분수 계산이 필요한 90개 문제 중 한 판 · 180초'],{hard:180}],
 'pipe-route':[['2×2 파이프 · 일반 게임에서 다음 회전 안내','4×4 · 다음 회전 힌트','6×6 · 240초'],{hard:240}],
 'color-code':[['3자리 · 4색 · 중복 없음 · 12회','4자리 · 6색 · 10회','5자리 · 6색 · 8회 · 180초'],{hard:180}],
 'knight-path':[['8칸 방문 · 추천 칸 표시','16칸 방문 · 한 수 힌트','25칸 · 이동 표시·되돌리기 없이 180초'],{hard:180}]
};
for(const g of islands)rows[g.id]=[g.modes,{}];
export const OTHER_DIFFICULTY_IDS=Object.keys(rows);
export function gameSettings(id,difficulty='normal'){
 if(difficulty==='sprint'){
  const race=islands.find(g=>g.id===id&&g.raceMode);
  if(race)return {id,difficulty,index:sprintIndex,description:race.raceMode,seconds:0,assists:false};
 }
 if(!Object.hasOwn(rows,id)||!['easy','normal','hard'].includes(difficulty))throw Error('게임과 난이도를 확인해 주세요.');
 const index=['easy','normal','hard'].indexOf(difficulty),[descriptions,limits]=rows[id];return{id,difficulty,index,description:descriptions[index],seconds:limits[difficulty]||0,assists:difficulty!=='hard'};
}

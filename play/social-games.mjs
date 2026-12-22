// Rows are listed from newest to oldest. Only instant games without public
// score submission or a running clock can skip the setup screen.
export const instantGames = {
 'last-stone': ['normal','한 번에 1~3개, 마지막 돌을 가져가세요'],
 'slide-eight': ['easy','빈칸 옆 숫자를 밀어 1부터 8까지'],
 'word-pieces': ['easy','힌트를 보고 세 단어를 완성하세요'],
 'water-jugs': ['normal','눈금 없이 목표량을 만들 수 있나요?'],
 'lights-out': ['easy','두 번 눌러 불을 전부 꺼 보세요'],
 'tower-hanoi': ['normal','원반 4개, 15번 만에 옮길 수 있나요?'],
 'river-cargo': ['normal','셋 중 누가 먼저 건너야 할까요?'],
 'maze-path': ['normal','별까지 가장 짧은 길을 찾아보세요'],
 'mini-sudoku': ['easy','빈칸 4개에 들어갈 숫자는?'],
 'color-rule': ['normal','글자를 읽을까요, 색을 고를까요?']
};
export const features = [
 ['2026-12-27','last-stone'],
 ['2026-12-26','slide-eight'],
 ['2026-12-25','word-pieces'],
 ['2026-12-24','water-jugs'],
 ['2026-12-23','lights-out'],
 ['2026-12-22','tower-hanoi'],
 ['2026-12-21','river-cargo'],
 ['2026-12-16','maze-path']
];
// 09:00 KST is 00:00 UTC. Keep early links available below the lead.
export function featuredAt(now){
 return features.find(([date])=>Date.parse(date+'T00:00:00Z')<=now)?.[1] || 'maze-path';
}
export function instantDifficulty(id,search){
 const params=new URLSearchParams(search);
 return params.get('play')==='1' && Object.hasOwn(instantGames,id) &&
  params.get('difficulty')===instantGames[id][0] ? instantGames[id][0] : null;
}
export const normalizeTitle = name=>name.normalize('NFC').toLowerCase().replace(/[^가-힣ㄱ-ㅎa-z0-9]/g,'');

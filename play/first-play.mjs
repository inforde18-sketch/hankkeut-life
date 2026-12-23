import {knightMoves,ladderLegal} from './more-core.mjs';

// Keep shared puzzles and existing duels on their original rules.
export function soloGoals(id,difficulty,paired=false){
 const goals=id==='double-tiles'?(paired?[128,2048,4096]:[64,512,4096]):
  id==='knight-path'?(paired?[10,25,25]:[8,16,25]):null;
 return goals?.[['easy','normal','hard'].indexOf(difficulty)];
}
export const firstStep={
 'night-library':'종이배의 문장을 읽고, 그 말과 이어지는 장소를 골라요.',
 'last-train':'편지를 열기 전에 받는 사람을 알 수 있는 단서부터 찾아요.',
 'room-maker':'배경부터 바꾸고 가구와 액자를 하나씩 골라 봐요.',
 'profile-card':'배경과 캐릭터를 골라요. 이름에는 별명을 써도 좋아요.',
 'color-spot':'한 칸씩 보지 말고 판 전체에서 밝기가 튀는 칸을 찾아요.',
 'memory-grid':'불이 켜진 칸을 선으로 이어서 모양으로 외워 보세요.',
 'box-pusher':'상자는 당길 수 없어요. 밀려는 방향의 반대쪽에 서세요.',
 'number-rush':'1을 누르기 전에 2와 3의 위치까지 눈으로 찾아보세요.',
 'daily-lock':'제자리와 다른 자리가 모두 0인 줄의 숫자는 빼고 생각해요.',
 'reaction-signal':'초록색과 ‘지금!’이 보일 때 한 번만 눌러요.',
 'matching-pairs':'왼쪽 위부터 한 장씩 열고 카드의 위치를 기억해요.',
 'slide-eight':'빈칸 옆 숫자를 눌러 1부터 윗줄에 모아 보세요.',
 'lights-out':'한 칸을 누르면 그 칸과 상하좌우가 함께 바뀌어요.',
 'mini-sudoku':'빈칸이 하나인 줄에서 1~4 중 빠진 숫자를 찾아요.',
 'arithmetic-pick':'먼저 기호를 봐요. 곱셈과 나눗셈은 더하기보다 먼저 계산해요.',
 'pattern-next':'나란히 있는 두 수의 차이를 차례대로 구해 보세요.',
 'maze-path':'길이 막히면 직전 갈림길로 돌아와 다른 길을 찾아요.',
 'word-pieces':'힌트와 글자 수를 보고 첫 글자부터 순서대로 눌러요.',
 'color-rule':'글자 뜻을 고를지 잉크 색을 고를지 위쪽 규칙부터 확인해요.',
 'three-in-row':'상대 돌 두 개가 나란히 있으면 빈자리를 먼저 막아요.',
 'four-in-row':'가운데 열부터 쌓아 가로와 대각선을 함께 노려요.',
 'flip-discs':'상대 돌을 양쪽에서 감싸요. 모서리를 잡으면 뒤집히지 않아요.',
 'dots-boxes':'네 번째 변을 그리면 내 땅이에요. 세 번째 변을 줄 때 조심해요.',
 'pawn-race':'앞으로 한 칸 움직여요. 상대 말은 대각선으로 잡아요.',
 'peg-jump':'바로 옆 구슬을 뛰어넘어서 그 뒤 빈칸에 착지해요.',
 'tower-hanoi':'큰 원반이 갈 기둥을 비우려면 작은 원반부터 다른 기둥에 모아요.',
 'river-cargo':'농부가 혼자 돌아오거나 짐을 다시 데려와도 돼요.',
 'water-jugs':'물병 하나를 가득 채운 다음 다른 병으로 부어 남는 양을 봐요.',
 'river-team':'배가 있는 쪽에서 인원을 골라요. 돌아올 사람도 생각하세요.',
 'last-stone':'상대에게 4개를 남기면 다음 차례에 끝낼 수 있어요.',
 'pour-colors':'한 병의 맨 위 색과 같은 색을 다른 병에서 찾아요.',
 'double-tiles':'큰 숫자를 한쪽 모서리에 두고 같은 숫자끼리 모아요.',
 'snake-trail':'먹이보다 먼저 벽까지 남은 칸을 보고 방향을 바꿔요.',
 'brick-bounce':'공이 내려올 곳을 예상해 막대를 미리 옮겨 놓아요.',
 'paddle-rally':'공을 받아친 다음 막대를 가운데로 돌려놓으면 다음 공이 쉬워요.',
 'tap-target':'시선은 가운데 두고 표적이 나타난 칸만 눌러요.',
 'moving-target':'표적 한가운데를 누르면 다음 표적이 나타나요.',
 'typing-line':'띄어쓰기와 마지막 문장 부호까지 똑같이 입력하세요.',
 'initial-quiz':'초성 한 개가 한 글자예요. 글자 수와 단서를 함께 봐요.',
 'word-ladder':'한 번에 알파벳 한 글자만 바꿔 목표 단어까지 이어요.',
 'binary-balance':'한 줄에 0과 1이 두 개씩 들어가요. 두 개가 찬 숫자부터 보세요.',
 'picture-logic':'줄 전체와 숫자가 같으면 그 줄을 모두 칠해요.',
 'mine-field':'숫자는 대각선까지 포함한 주변 여덟 칸의 지뢰 수예요.',
 'word-search':'단어의 첫 글자와 마지막 글자를 직선으로 이어요.',
 'make-twentyfour':'숫자 네 개를 한 번씩 써요. 6×4나 8×3도 떠올려 보세요.',
 'pipe-route':'왼쪽 위 입구부터 물이 끊긴 곳을 찾아 그 칸을 돌려요.',
 'color-code':'제자리 개수를 비교하려면 한 번에 한 칸의 색만 바꿔 보세요.',
 'knight-path':'가로 두 칸, 세로 한 칸 또는 그 반대예요. 모서리를 먼저 들러요.',
 'roof-dash':'공중에서 한 번 더 누르면 두 번째 점프가 나가요.',
 'neon-drive':'앞차가 있는 줄에서 노란 번개가 보이는 길은 안전해요.',
 'star-shutter':'별을 쫓지 말고 노란 틀 가운데 세로선을 보며 눌러요.',
 'firefly-mail':'집 번호를 두 개씩 끊어 외워요. 같은 집을 다시 들를 수도 있어요.',
 'fruit-scale':'담을 때마다 목표에서 현재 무게를 빼면 남은 무게를 알 수 있어요.',
 'beacon-bay':'등대는 가로와 세로를 밝혀요. 섬 뒤는 다른 등대가 필요해요.'
};
// Breadth-first from the target. Only mark a step that shortens the remaining route.
export function ladderNext(from,goal,words){
 const seen=new Set([goal]),queue=[goal];
 for(const word of queue){
  if(ladderLegal(from,word,words))return word;
  for(const candidate of words)if(!seen.has(candidate)&&ladderLegal(word,candidate,words)){
   queue.push(candidate);seen.add(candidate);
  }
 }
 return null;
}
// Search only for an actual continuation, with a cap on work per tap.
export function knightNext(path,goal){
 const visited=[...path];
 let budget=12000;
 function walk(){
  if(visited.length===goal)return true;
  if(--budget<0)return false;
  const choices=knightMoves(visited.at(-1),visited).sort((a,b)=>knightMoves(a,visited).length-knightMoves(b,visited).length);
  for(const cell of choices){
   visited.push(cell);
   if(walk())return true;
   visited.pop();
  }
  return false;
 }
 return walk()?visited[path.length]:undefined;
}

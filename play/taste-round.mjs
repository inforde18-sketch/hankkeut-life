import {shuffle} from './core.mjs';

// The four direction IDs stay stable for scores, keepsakes and old comparison links.
// Rotate a shuffled row over four slots, then use two different offsets again.
// Every direction appears in every position once or twice, never twice in a row.
export function choiceOrder(rng=Math.random){
 const row=shuffle([0,1,2,3],rng),first=shuffle([0,1,2,3],rng);
 const tail=shuffle(first.slice(0,3),rng).slice(0,2);
 const positions=shuffle([0,1,2,3],rng);
 return [...first,...tail].map(offset=>positions.map(i=>row[(i+offset)%4]));
}

// Short scenes are editorial copy, never a quote from a player's answer.
export const postcards={
 'weekend-style':{
 lines:['한 정거장 더 가면 주말이 시작돼요','약속 없는 오후도 멋진 계획이에요','좋은 주말엔 같이 웃은 사람이 남아요','내 손으로 만든 게 하나쯤 남는 일요일'],
 ask:'다음 토요일 두 시간이 빈다면 둘이 어디서 만날까요?',next:'walk-route'},
 'travel-style':{
 lines:['지도에 찍은 점들이 하루가 되는 재미','한 풍경에 오래 머무는 것도 여행이에요','여행 사진보다 오래가는 우리의 농담','길을 잘못 들어 만난 가게가 제일 좋아요'],
 ask:'여행 마지막 날 한 곳만 더 간다면 어디로 갈까요?',next:'photo-eye'},
 'cafe-style':{
 lines:['처음 마셔 본 한 잔이 오늘의 수확','햇살이 옮겨 가는 동안 천천히 한 모금','커피가 식는 줄도 모르는 수다가 좋아요','한 잔을 비우는 동안 한 페이지 완성'],
 ask:'우리가 단골이 될 카페에는 어떤 자리가 꼭 있어야 할까요?',next:'snack-map'},
 'desk-style':{
 lines:['물건마다 돌아갈 자리가 있는 책상','눈에 걸린 엽서 한 장에서 생각이 시작돼요','오래 앉을수록 편한 나만의 자리','손이 가는 순서대로 펼쳐 놓으면 준비 끝'],
 ask:'서로의 책상에서 딱 한 가지를 빌린다면 뭘 고를까요?',next:'creative-start-style'},
 'gift-style':{
 lines:['매일 쓰는 물건이 되면 선물 대성공','포장을 열면 우리만 아는 장면이 떠올라요','툭 던진 한마디를 기억해 뒀어요','선물에 다음 약속까지 담아 건네요'],
 ask:'둘이 주고받은 선물 중 아직도 생각나는 건 뭘까요?',next:'little-shop'},
 'rainy-day-style':{
 lines:['빗방울이 흐르는 창이 오늘의 영화관','보송한 이불에 빗소리까지 더하면 완벽','비 오는 날엔 새 책방 하나를 알아 가요','비가 그칠 때쯤 작은 작품 하나가 남아요'],
 ask:'비 때문에 약속이 바뀌면 둘이 뭘 하면 좋을까요?',next:'movie-night'},
 'creative-start-style':{
 lines:['생각이 흐릿할 땐 선부터 하나 그어요','한 줄만 잡히면 다음 장면이 따라와요','마음에 든 것들을 모아 공통점을 찾아요','일단 작게 만들어 봐야 감이 와요'],
 ask:'둘이 작은 포스터를 만든다면 각자 뭘 먼저 맡을까요?',next:'desk-style'},
 'team-play-style':{
 lines:['흩어진 의견을 다음 한 수로 모아요','화면 한구석의 단서도 그냥 지나치지 않아요','한 사람도 빠지지 않아야 재밌는 한 판','눌러 보고 바뀐 걸 보면 길이 보여요'],
 ask:'방 탈출에 딱 1분 남았다면 서로 무슨 일을 맡길까요?',next:'hobby-start-style'},
 'hobby-start-style':{
 lines:['첫 장부터 차근차근 읽는 재미','고수의 손끝을 보면 요령이 보여요','같이 헤매고 같이 웃는 첫 수업','첫날부터 작게라도 하나 만들어 봐요'],
 ask:'같이 하루만 배워 볼 수 있다면 뭘 해 볼까요?',next:'team-play-style'},
 'evening-style':{
 lines:['내일 아침을 가볍게 만드는 오늘의 정리','평범한 하루도 한 줄이면 기억이 돼요','잘 자라는 인사로 하루를 닫아요','오늘의 마지막 일정은 아무것도 안 하기'],
 ask:'하루 끝에 서로에게 들려주고 싶은 건 어떤 이야기인가요?',next:'music-pick'},
 'snack-map':{
 lines:['한 입 베어 물 때 나는 소리까지 맛있어요','입안에서 사르르 풀리는 한 조각','한 입에 눈이 번쩍 뜨이는 산뜻함','마지막 한 조각까지 달콤해야 제맛'],
 ask:'간식을 두 개 골라 반씩 나눠 먹는다면 무엇을 담을까요?',next:'cafe-style'},
 'music-pick':{
 lines:['좋은 곡은 발끝이 먼저 알아봐요','좋아하는 노래를 한 문장으로 기억해요','목소리 뒤에 숨은 작은 소리까지 들어요','다음 곡은 아직 모르는 노래였으면 해요'],
 ask:'지금 서로에게 한 곡씩 들려준다면 어느 부분부터 틀까요?',next:'evening-style'},
 'movie-night':{
 lines:['엔딩을 보자마자 첫 장면이 궁금해져요','불이 꺼지면 어디든 떠날 준비가 돼요','무심히 건넨 대사 한마디가 오래 남아요','영화가 끝나도 그 세계는 계속 돌아가요'],
 ask:'같이 본 영화에서 딱 한 장면을 다시 튼다면 어디일까요?',next:'bookstore-route'},
 'bookstore-route':{
 lines:['낯선 인물의 다음 하루가 궁금해요','질문 하나가 다음 책을 데려와요','한쪽을 오래 바라보는 것도 독서예요','책을 덮고 직접 해 볼 때가 제일 신나요'],
 ask:'서로에게 책 한 권을 골라 준다면 어느 코너로 갈까요?',next:'museum-walk'},
 'photo-eye':{
 lines:['다시 오지 않을 찰나를 기다려요','한 발 물러서서 그날의 공기까지 담아요','가까이 갈수록 이야기가 더 보여요','그날의 배경보다 함께 웃던 얼굴이 먼저'],
 ask:'같은 장소에서 각자 한 장씩 찍으면 뭐가 다를까요?',next:'travel-style'},
 'cooking-rhythm':{
 lines:['설거지까지 금방 끝나야 기분 좋은 한 끼','두 번째에도 그 맛이 나는 정확한 한 술','익숙한 메뉴에 낯선 재료를 더해 봐요','같이 만들 때부터 이미 즐거운 식사'],
 ask:'둘이 저녁을 만든다면 누가 메뉴를 고르고 누가 맛을 볼까요?',next:'gift-style'},
 'museum-walk':{
 lines:['작품 사이에 이어진 이야기를 따라가요','한 작품 앞에서 시간이 훌쩍 흘러요','손을 움직인 장면이 오래 기억에 남아요','다음 전시실은 눈길이 먼저 골라요'],
 ask:'전시를 나와서 서로에게 소개할 작품 한 점은 뭘까요?',next:'creative-start-style'},
 'festival-stop':{
 lines:['첫 소절만 들려도 발이 무대로 향해요','처음 맛본 한 접시로 축제를 기억해요','집에 가져갈 기념품은 내 손으로 만들어요','천천히 한 바퀴 도는 동안 축제가 보여요'],
 ask:'축제에서 한 시간만 함께 보낸다면 어디부터 갈까요?',next:'weekend-style'},
 'little-shop':{
 lines:['손님에게 꼭 맞는 첫 문장을 찾아요','오늘의 계절을 한 다발로 건네요','모르는 사이도 한 판이면 웃음이 터져요','쉬어 갈 자리와 따뜻한 한 잔을 내어요'],
 ask:'둘이 하루만 가게를 연다면 간판에 뭐라고 쓸까요?',next:'gift-style'},
 'walk-route':{
 lines:['모퉁이 너머 작은 가게가 궁금해요','그늘이 짙은 쪽으로 발걸음이 향해요','물이 흐르는 소리에 걸음을 맞춰요','오늘의 목적지는 걷다가 정할래요'],
 ask:'나란히 걷다가 갈림길이 나오면 어느 쪽으로 가 볼까요?',next:'weekend-style'}
};

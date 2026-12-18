import './play-count.mjs';
const grid=document.querySelector('[data-pico-grid]');
if(grid){
 const feedback=document.querySelector('[data-pico-feedback]');
 let solved=false;
 for(const [i,tile] of [...grid.children].entries()){
  tile.addEventListener('click',()=>{
   if(solved)return;
   solved=i===16;
   tile.textContent=solved?'○':'×';
   feedback.textContent=solved?'정답! 위에서 네 번째 줄, 두 번째 칸이에요.':'다른 칸을 골라 보세요.';
  });
 }
}

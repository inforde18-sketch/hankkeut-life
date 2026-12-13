// Rebuilding a board should not drop keyboard users back to the document body.
export function createStageRenderer(root,{beforeReplace=()=>{},keyboard=()=>false}={}){
 return(...nodes)=>{
  const old=document.activeElement,restore=keyboard()&&root.contains(old),identity=restore?{id:old.id,label:old.getAttribute('aria-label'),text:old.textContent,tag:old.tagName,grid:!!old.closest('.more-grid,.play-grid')}:null;
  beforeReplace();root.replaceChildren(...nodes.filter(n=>n!==null&&n!==undefined));
  if(!identity)return;
  queueMicrotask(()=>{
   if(root.contains(document.activeElement))return;
   const candidates=[...root.querySelectorAll('button,input,select,textarea,[tabindex]')].filter(n=>!n.disabled&&!n.hidden&&n.getClientRects().length),match=candidates.find(n=>identity.id?n.id===identity.id:identity.label?n.getAttribute('aria-label')===identity.label:n.tagName===identity.tag&&n.textContent===identity.text);
   const nextCell=identity.grid?candidates.find(n=>n.closest('.more-grid,.play-grid')):null,target=match||nextCell||root.querySelector('[data-keyboard-board],.maze-board,[data-level-board]')||root.querySelector('h2,h3');
   if(target){if(!target.hasAttribute('tabindex')&&!/^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(target.tagName))target.tabIndex=-1;target.focus({preventScroll:true});}
  });
 };
}

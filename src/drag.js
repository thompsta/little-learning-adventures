// Optional Pointer Events drag: tap is always available, including keyboard activation.
// No HTML5 drag-and-drop dependency, and a generous target card is the drop zone.
export function initDrag(root,{enabled,onDrop,onMiss=()=>{},doc=document,threshold=12}){
  let drag=null,ghost=null,suppressUntil=0;
  function reset(){
    if(ghost){ghost.remove();ghost=null;}
    if(drag){drag.node.classList.remove("dragging");try{drag.node.releasePointerCapture(drag.pointer);}catch{}}
    drag=null;
  }
  root.addEventListener("pointerdown",e=>{
    suppressUntil=0;
    if(!enabled()||e.button!==0||e.isPrimary===false||drag)return;
    const node=e.target.closest("[data-piece]");if(!node||node.disabled)return;
    drag={node,id:node.dataset.piece,pointer:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
    try{node.setPointerCapture(e.pointerId);}catch{}
  });
  root.addEventListener("pointermove",e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>=threshold){
      drag.moved=true;ghost=drag.node.cloneNode(true);ghost.classList.add("drag-ghost");ghost.removeAttribute("id");ghost.setAttribute("aria-hidden","true");ghost.tabIndex=-1;
      const rect=drag.node.getBoundingClientRect();ghost.style.width=rect.width+"px";ghost.style.height=rect.height+"px";doc.body.appendChild(ghost);drag.node.classList.add("dragging");
    }
    if(drag.moved){if(e.cancelable)e.preventDefault();ghost.style.left=e.clientX+"px";ghost.style.top=e.clientY+"px";}
  });
  root.addEventListener("pointerup",e=>{
    if(!drag||e.pointerId!==drag.pointer)return;
    const {moved,id}=drag;
    const target=moved?doc.elementFromPoint(e.clientX,e.clientY)?.closest("[data-target]"):null;
    reset();
    if(moved){suppressUntil=Date.now()+350;if(target&&!target.disabled&&root.contains(target))onDrop(id,target.dataset.target);else onMiss(id);}
  });
  root.addEventListener("pointercancel",e=>{if(drag?.pointer===e.pointerId){if(drag.moved)suppressUntil=Date.now()+350;reset();}});
  return {cancel:reset,ignoreClick:e=>e.detail!==0&&Date.now()<suppressUntil};
}

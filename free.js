// Independent of combat time. All coordinates refer to the playable canvas segment.
export function freeView(canvas,live,redraw,tap,angle){
 const pointers=new Map(),limit=(n,l,h)=>Math.max(l,Math.min(h,n))
 const v={x:0,z:0,zoom:1,pitch:null,clear(){pointers.clear()},reset(){v.x=v.z=0;v.pitch=null;v.zoom=1}}
 function pan(dx,dy){
  const [a,p,d]=angle(),s=.92*d/canvas.clientHeight,z=dy/Math.max(.32,Math.sin(p))
  v.x=limit(v.x-s*(dx*Math.cos(a)+z*Math.sin(a)),-21,26)
  v.z=limit(v.z-s*(z*Math.cos(a)-dx*Math.sin(a)),-21,26)
 }
 function zoom(f){v.zoom=limit(v.zoom*f,.09,1.65)}
 canvas.addEventListener('contextmenu',e=>{if(live())e.preventDefault()})
 canvas.addEventListener('wheel',e=>{
  if(!live())return
  e.preventDefault();zoom(Math.exp(limit(e.deltaY*(e.deltaMode?.034:.0013),-.55,.55)));redraw(0)
 },{passive:false})
 window.addEventListener('pointerdown',e=>{
  if(!live()||(e.target!==canvas&&!pointers.size))return
  const x=e.clientX,y=e.clientY,pan=e.button!==0||e.shiftKey
  pointers.set(e.pointerId,{x,y,sx:x,sy:y,pan,moved:pan})
  if(pointers.size>1)for(const p of pointers.values())p.moved=true
  canvas.setPointerCapture(e.pointerId)
 })
 canvas.addEventListener('pointermove',e=>{
  const p=pointers.get(e.pointerId)
  if(!p||!live())return
  const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y
  if(!p.moved&&Math.hypot(x-p.sx,y-p.sy)<6)return
  p.moved=true
  let yaw=0
  if(pointers.size>1){
   const q=[...pointers.values()].find(i=>i!==p)
   zoom(Math.max(12,Math.hypot(p.x-q.x,p.y-q.y))/Math.max(12,Math.hypot(x-q.x,y-q.y)))
   pan(dx/2,dy/2)
  }else if(p.pan)pan(dx,dy)
  else{
   yaw=-dx*5/canvas.clientWidth
   v.pitch=limit(angle()[1]+dy*2.25/canvas.clientHeight,.105,1.556)
  }
  p.x=x;p.y=y;redraw(yaw)
 })
 canvas.addEventListener('pointerup',e=>{
  const p=pointers.get(e.pointerId);pointers.delete(e.pointerId)
  if(live()&&p&&!p.moved&&Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<6){tap(e)}
 })
 for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>pointers.delete(e.pointerId))
 return v
}


import * as T from 'three'
// Ray test against visible coping and galleries first. The castle core
// occludes the far side. Snap floor hits into the open strips between turrets.
const surfaces=[],clip=T.MathUtils.clamp
function surface(x,z,a,b,low,high,pick){
 surfaces.push({box:new T.Box3(new T.Vector3(x-a,low,z-b),new T.Vector3(x+a,high,z+b)),pick})
}
for(const s of [-1,1]){
 surface(s*5.15,0,.32,4.4,0,1.84,p=>({x:s*5.15,z:clip(p.z,-3.2,3.2),h:1.8}))
 surface(0,s*4.35,5.2,.32,0,1.84,p=>({x:clip(p.x,-4,4),z:s*4.35,h:1.8}))
 surface(s*3.02,.89,.585,.72,2.23,2.52,p=>({x:s*3.1,z:clip(p.z,.76,1.02),h:2.52}))
}
surface(0,2.37,2.35,.585,2.23,2.52,p=>({x:clip(p.x,-1.85,1.85),z:2.45,h:2.52}))
surface(0,-2.58,.73,.585,2.23,2.52,p=>({x:clip(p.x,-.25,.25),z:-2.66,h:2.52}))
surface(0,-.4,2.6,1.89,0,2.24,null)
surface(0,2.36,3.08,.41,0,2.22,p=>({x:clip(p.x,-1.85,1.85),z:2.45,h:2.52}))
surface(0,-.67,1.99,1.33,2.24,3.35,null)
// A tap on a gable, pinnacle or corner turret selects a sentry perch.
// Current wall and tower slots retain their strict purchase rules.
for(const [x,z,h,r,base] of [
 [-.38,.025,5.68,.52,3.35],[1.33,-.27,4.68,.61,3.32],[-1.29,-.34,5.04,.54,3.32],
 [3.37,-1.17,4.21,.41,3.31],[-3.14,2.21,5.07,.51,2.52],[3.14,2.21,4.81,.51,2.52],
 [-2.45,-.31,6.36,.51,2.45],[2.44,-.49,6.03,.51,2.45],
 [-1.57,-2.34,7.22,.54,2.6],[1.48,-1.78,7.31,.46,3.4],[-.292,-1.23,9.52,.63,3.4],
 ...[-1,1].flatMap(i=>[-1,1].map(j=>[i*5.15,j*4.35,3.85,.64,1.74]))
])surface(x,z,r,r,base,h,()=>({x,z,h,guardOnly:true}))
const guardPoint=p=>({x:p.x,z:p.z,h:p.y,guardOnly:true})
const floor=new T.Plane(new T.Vector3(0,1,0),-.085)
export function pointOnMap(ray){
 let point=null,best=Infinity
 for(const {box,pick} of surfaces){
  const hit=ray.intersectBox(box,new T.Vector3())
  if(hit&&hit.distanceToSquared(ray.origin)<best){point=pick?.(hit)??guardPoint(hit);best=hit.distanceToSquared(ray.origin)}
 }
 if(best<Infinity)return point
 const p=ray.intersectPlane(floor,new T.Vector3())
 if(!p||Math.max(Math.abs(p.x),Math.abs(p.z))>11)return null
 let {x,z}=p
 if(Math.abs(x)<5.15&&Math.abs(z)<4.35){
  if(z>2.87&&Math.abs(x)<2.7)return {x:clip(x,-2.03,2.03),z:clip(z,3.41,3.59),h:0}
  if(z< -2.57&&Math.abs(x)<3.24)return {x:clip(x,-2.68,2.68),z:clip(z,-3.58,x<-.68&&x>-2.46?-3.56:-3.33),h:0}
  if(Math.abs(x)>3.25&&z>-.9&&z<1.75)return {x:Math.sign(x)*clip(Math.abs(x),4.05,4.37),z:clip(z,-.45,1.16),h:0}
  return guardPoint(p)
 }
 if(Math.abs(x)<6.16&&Math.abs(z)<5.36){
  if(Math.abs(x)-5.15>Math.abs(z)-4.35)x=Math.sign(x)*6.16
  else z=Math.sign(z)*5.36
 }
 return {x,z,h:0}
}

const faces=[
 '<path fill="#779bbe" d="M5 25V14a11 11 0 0 1 22 0v11L16 30Z"/><path fill="#172340" d="M7 14h18v7l-7 1v6h-4v-6l-7-1Z"/><path fill="#ffda7d" d="M3 12h26v3H3zM14 4h4v14h-4z"/>',
 '<g fill="#af673c"><circle cx="7" cy="9" r="6"/><circle cx="25" cy="9" r="6"/><circle cx="16" cy="17" r="13"/></g><ellipse fill="#ffe1a1" cx="16" cy="22" rx="8" ry="6"/><path stroke="#311931" stroke-width="3.5" stroke-linecap="round" d="M10 14v1m12-1v1m-7 5h2"/>',
 '<g fill="#e0f4ff"><ellipse cx="10" cy="10" rx="4" ry="10"/><ellipse cx="22" cy="10" rx="4" ry="10"/><ellipse cx="16" cy="21" rx="12" ry="9"/></g><path stroke="#814976" stroke-width="3" stroke-linecap="round" d="M11 20v1m10-1v1"/><path fill="#e788a6" d="M13 23h6l-3 3Z"/>',
 '<path fill="#f6c569" d="m16 1 4 9 10 1-8 7 2 11-8-6-9 6 2-11-7-7 10-1Z"/>',
 '<path fill="#6ce5fb" d="M16 1 27 13 16 31 5 13Z"/><path fill="#e7ffff" d="m16 1-2 13 13-1Z"/>',
 '<path fill="#fe804c" d="M17 1C24 10 30 13 27 22S8 34 5 22q-2-6 4-14l2 8Q18 10 17 1"/><path fill="#ffe384" d="M16 14Q4 32 18 29q8-3-2-15"/>',
 '<path fill="#cab0ff" d="M17 1 4 19h10l-2 12L29 12H18l6-11Z"/>'
]
export function muster(root,buy,cancel){
 const menu=document.createElement('aside'),pin=document.createElement('div')
 menu.id='muster';pin.id='musterPin';root.append(pin,menu)
 menu.setAttribute('role','dialog');menu.setAttribute('aria-label','部署选择')
 menu.innerHTML='<header><strong></strong><small></small><button aria-label="关闭部署" data-cmd="4">×</button></header><div></div><div></div><footer></footer>'
 menu.querySelector('button').onclick=cancel
 const buttons=faces.map((icon,j)=>{
  const btn=document.createElement('button'),code=[1,2,3,21,22,23,24][j]
  btn.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true">'+icon+'</svg><span>'+['盾卫','熊卫','兔卫','星弩','冰晶','熔炉','电弧'][j]+'</span><b></b>'
  if(j<3)btn.dataset.guard=code;else btn.dataset.cmd=code
  btn.onclick=()=>buy(code)
  menu.children[j<3?1:2].append(btn)
  return btn
 })
 const dice=document.createElement('button')
 dice.dataset.random='guard';dice.type='button'
 dice.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><g transform="rotate(-12 16 16)"><rect x="4" y="4" width="24" height="24" rx="6" fill="#ffd478"/><path stroke="#713b37" stroke-width="4.7" stroke-linecap="round" d="M10 10h.1M22 10h.1M16 16h.1M10 22h.1M22 22h.1"/></g></svg><span>随机守卫</span><b></b>'
 menu.children[1].style.gridTemplateColumns='repeat(4,1fr)'
 menu.children[1].append(dice)
 let roll=1
 dice.onclick=()=>buy(roll,true)
 let selection=null,msg='',signature=''
 const hide=()=>{delete menu.querySelector('button').dataset.cmd;selection=null;menu.hidden=pin.hidden=true;root.classList.remove('deploying')}
 hide()
 return {hide,get point(){return selection},open(point){
   roll=1+Math.floor(Math.random()*3);menu.querySelector('button').dataset.cmd=4;selection=point;msg=signature='';menu.hidden=pin.hidden=false;root.classList.add('deploying')
 },error(s){msg=s;signature=''},sync(u,cam,w,h){
   if(!selection)return
   const p=selection,k=[w,h,u[0],u[152],msg,p.i].join(':')
   if(k===signature)return
   signature=k
   const pt=new T.Vector3(p.x,p.h+.24,p.z).project(cam),x=(pt.x+1)*w/2,y=(1-pt.y)*h/2
   pin.style.left=x+'px';pin.style.top=y+'px'
   menu.querySelector('strong').textContent=p.guardOnly?'就近驻防':p.h>2?'内堡驻防':p.h?'城墙驻防':Math.abs(p.x)<5.15&&Math.abs(p.z)<4.35?'内院部署':'空地部署'
   menu.querySelector('small').textContent='守卫 '+u[152]+'/8　✦ '+u[0]
   const fee=[70,95,80][roll-1]
   dice.querySelector('b').textContent='✦ '+fee
   dice.classList.toggle('unavailable',u[152]>=8||u[0]<fee)
   dice.title='随机近邻驻防 · '+['盾卫','熊卫','兔卫'][roll-1]+' · '+fee+' 金币'
   menu.children[2].style.display=p.guardOnly?'none':'grid'
   buttons.forEach((b,j)=>{
    const price=j<3?[70,95,80][j]:u[17+j]
    b.querySelector('b').textContent='✦ '+price
    const reason=j<3&&u[152]>=8?'守卫已满':j>=3&&p.i<0?'塔位已满':u[0]<price?'金币不足':''
    b.classList.toggle('unavailable',!!reason)
    b.title=reason
   })
   menu.querySelector('footer').textContent=msg||('随机近邻 · 本次'+['盾卫','熊卫','兔卫'][roll-1]+' '+fee+' 金币')
   const mw=menu.offsetWidth,mh=menu.offsetHeight,gap=18
   let l=x-mw/2,top=y-mh-gap
   if(top<6){
    if(y+mh+gap<h-6)top=y+gap
    else{l=x<w/2?x+gap:x-gap-mw;top=y-mh/2}
   }
   menu.style.left=T.MathUtils.clamp(l,7,w-mw-7)+'px'
   menu.style.top=T.MathUtils.clamp(top,6,h-mh-6)+'px'
 }}
}

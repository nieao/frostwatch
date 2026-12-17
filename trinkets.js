export function trinkets(T,scene,cam,g,u,root,report,focus,restore,sfx,scars){
 const V=()=>new T.Vector3(),pick=document.createElement('div'),style=document.createElement('style')
 const names=['剩菜锅','汤碗','洗菜盆','扫把','拖把','抹布','肥皂','香水','啤酒瓶'],icons=['🍲','🍜','🥣','🧹','🪣','🧽','🧼','🧴','🍺']
 style.textContent=`#tower #junk8{position:absolute;z-index:9;left:50%;bottom:max(5px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(42cqw,420px);height:clamp(50px,7.8cqh,74px);border-radius:18px;border:1px solid #e2cd9b50;box-shadow:0 5px 18px #0008,inset 0 1px #ffffff22;background:linear-gradient(180deg,#172332f7,#050a15fa);overflow:hidden;isolation:isolate;user-select:none;touch-action:none;pointer-events:auto;cursor:grab;container-type:inline-size}
#tower #junk8[hidden],#tower #throw8[hidden]{display:none!important}
#tower #junk8::before{content:"";inset:3px 39.9%;position:absolute;background:linear-gradient(#a2c3ec42,#d8e6ff1a);border:1px solid #ffdc95a6;border-radius:13px;box-shadow:0 0 12px #ffd18b28}
#tower #junk8::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,#050916cf,transparent 18%,transparent 82%,#050916cf)}
#tower #junk8 button{position:absolute;left:40%;width:20%;top:0;height:100%;min-height:0;display:flex;align-items:center;justify-content:center;flex-direction:column;padding:0;gap:2px;line-height:1.12;touch-action:none;font-size:12px;font-weight:600;border:0;color:#d0d8e1;background:none;box-shadow:none;will-change:transform}
#tower #junk8 button[aria-current=true]{color:#fff0c9}
#tower #junk8 button[aria-pressed=true]{background:#cc872548;border-radius:12px}
#tower #junk8 b{font:clamp(19px,3.4vh,32px)/1.1 "Segoe UI Emoji",system-ui;pointer-events:none}
#tower #junk8 button span{pointer-events:none;white-space:nowrap}
#tower #throw8{position:absolute;z-index:8;transform:translate(-50%,-50%);width:65px;height:65px;padding:0;border-radius:50%;background:radial-gradient(transparent,#ffcd4f55);color:#fff;border:2px dashed #ffe77b;box-shadow:0 0 8px #fbab34;text-shadow:0 1px 4px black;font-size:14px;pointer-events:auto}
#throw8 span{background:#291804e8;padding:2px 6px;border-radius:6px}
#tower.handActive.wheel8 #rites38.handDeck{bottom:calc(max(5px,env(safe-area-inset-bottom)) + clamp(50px,7.8cqh,74px) + 17px);--cw:min(6.8cqw,10.7cqh,103px)}
@container hand (max-height:550px) and (min-width:640px){
 #tower #junk8{height:42px;left:45%;width:min(46cqw,340px);border-radius:12px}
 #tower #junk8 b{font-size:17px}
 #tower #junk8 button{font-size:11px}
 #tower.handActive.wheel8 #rites38.handDeck{bottom:calc(max(5px,env(safe-area-inset-bottom)) + 53px);--cw:clamp(43px,11.4cqh,54px)}
}
@container hand (max-width:639px) or (max-aspect-ratio:4/5){
 #tower #junk8{width:min(90cqw,378px);left:50%;height:54px}
 #tower #junk8 b{font-size:22px}
 #tower.handActive.wheel8 #rites38.handDeck{--cw:min(14.5cqw,8cqh,70px);bottom:calc(max(5px,env(safe-area-inset-bottom)) + 66px)}
 #tower.handActive.wheel8 #tdPanel{bottom:calc(max(5px,env(safe-area-inset-bottom)) + 75px + min(21cqw,11.6cqh,102px))}
}
`
 document.head.append(style);pick.id='junk8';pick.hidden=true
 pick.setAttribute('role','group');pick.setAttribute('aria-label','杂物轮盘，左右滑动选择，点中央拿起或向上拖出')
 const cards=names.map((name,i)=>{
  const b=document.createElement('button');b.id='junkCard'+i
  b.innerHTML='<b>'+icons[i]+'</b><span>'+name+'</span>';b.title=name+' · 左右滑动选择，向上拖动投掷'
  pick.append(b);return b
 })
 const mark=document.createElement('button')
 mark.id='throw8';mark.hidden=true;mark.innerHTML='<span>砸！</span>';mark.title='投向推荐目标'
 root.append(pick,mark)
 let cursor=0,destination=0,started=false,item=-1,targets=[],victim=null,flight=null,hold=null,reuse=0,drag=null,burst=0,age=0
 const wrap=n=>(n%9+9)%9,deltaFor=i=>wrap(i-Math.round(cursor)+4)-4
 const origin=V(),point=V(),scratch=V(),ray=V(),world=V(),plane=new T.Plane(new T.Vector3(0,1,0),0),caster=new T.Raycaster()
 function redraw(){
  cards.forEach((b,i)=>{
   const d=wrap(i-cursor+4.5)-4.5,k=Math.abs(d),center=wrap(Math.round(cursor))===i
   b.style.visibility=k>2.87?'hidden':'visible';b.tabIndex=center?0:-1
   b.setAttribute('aria-current',String(center));b.setAttribute('aria-pressed',String(item===i))
   b.style.transform='translateX('+(d*95)+'%) perspective(330px) rotateY('+(-d*16)+'deg) scale('+(1-.088*k)+')'
   b.style.opacity=String((1-.21*k)*(reuse>0?.65:1))
   b.lastChild.textContent=center&&reuse>0?Math.ceil(reuse)+' 秒':names[i]
  })
 }
 redraw()
 const geo=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.43,1,24),new T.SphereGeometry(.5,12,8),new T.TorusGeometry(.47,.04,6,25)],mats=new Map(),models=[]
 function part(parent,k,color,x,y,z,w,h,d,r=0){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.35,metalness:color===0x717988?.6:.08}))
  const m=new T.Mesh(geo[k],mats.get(color));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=r;if(k===3)m.rotation.x=Math.PI*.5
  parent.add(m);return m
 }
 function model(k){
  if(models[k])return models[k]
  let b=models[k]=new T.Group();scene.add(b)
  const p=(...a)=>part(b,...a),gold=0xf9bb52
  if(k<3){
   const c=[0x717988,0xfaf1e1,0x52bdcf][k]
   p(1,c,0,0,0,1,.4,1);p(3,c,0,.22,0,1.06,1.06,1.06);p(1,0xbb4612,0,.206,0,.94,.025,.94)
   for(let i=0;i<9;i++)p(0,[0x78b03f,0xffc850,0xf0e1af][i%3],.32*Math.sin(i*2),.24,.32*Math.cos(i*3),.15,.069,.098,i)
   if(k===0)for(let i of [-1,1])p(0,0x392833,i*.58,.08,0,.31,.1,.18)
  }else if(k<5){
   p(1,0xca8552,0,.16,0,.075,1.34,.075)
   p(0,k===3?0xb64125:0x56baca,0,-.4,0,.6,.14,.19)
   for(let i=-4;i<=4;i++)p(1,k===3?gold:0xc5e3dd,i*.077,-.6,0,.09,.44+.05*Math.sin(i),.17,i*.086)
  }else if(k===5){
   for(let i=-3;i<=3;i++)p(0,i%2?0xaee7ee:0x3376a7,i*.125,.065*Math.cos(i*2),0,.17,.065,.82,.31*Math.sin(i))
  }else if(k===6){
   p(2,0xf7a8c8,0,0,0,1,.46,.75);for(let i=0;i<6;i++)p(2,0xe0fffa,.28*Math.cos(i),.2+.1*Math.sin(i),.21*Math.sin(i),.13,.13,.13)
  }else if(k===7){
   p(0,0xce67cd,0,-.05,0,.65,.71,.39);p(0,gold,0,.4,0,.28,.24,.3);p(2,0xffd9da,0,-.05,.2,.38,.38,.08)
  }else{
   p(1,0x28783c,0,-.16,0,.42,.81,.42);p(2,0x28783c,0,.22,0,.42,.42,.42);p(1,0x28783c,0,.45,0,.19,.52,.19);p(1,gold,0,.71,0,.23,.08,.23);p(1,0xffd58e,0,-.14,0,.45,.33,.45)
  }
  return b
 }
 const splash=new T.Group();scene.add(splash);splash.visible=false
 const drops=Array.from({length:29},(_,i)=>part(splash,i%4?2:0,0xe67f26,0,0,0,.14,.14,.14))
 function noise(k,hit){
  const a=sfx();if(!a)return
  const tone=(hz,end,dur,gain,delay,type='sine')=>{
   const o=a.createOscillator(),v=a.createGain(),t=a.currentTime+delay;o.type=type
   o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+dur)
   v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(gain,t+.008);v.gain.exponentialRampToValueAtTime(.0001,t+dur)
   o.connect(v).connect(a.destination);o.start(t);o.stop(t+dur+.01)
  }
  if(!hit){tone(850,125,.38,.07,0,'triangle');return}
  tone(170,34,.25,.24,0,'triangle')
  const f=[445,830,507,125,86,114,1200,1430,707][k]
  if(k<3||k>=7)[1,1.51,2.65,3.24].forEach((n,i)=>tone(f*n,f*n*.975,.63-i*.08,.097/(i+1),.004*i))
  if(k===6||k===7)tone(440,1680,.28,.071,.04)
  const len=Math.round(a.sampleRate*.32),buf=a.createBuffer(1,len,a.sampleRate),d=buf.getChannelData(0)
  for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/len*5)
  const src=a.createBufferSource(),filt=a.createBiquadFilter(),gain=a.createGain();src.buffer=buf;filt.type='bandpass';filt.frequency.value=k===3?2700:1200;gain.gain.value=.24;src.connect(filt).connect(gain).connect(a.destination);src.start()
  if(k<3||k===4||k===6)for(let i=0;i<6;i++)tone(260+i*56,700+i*113,.07,.05,.03+i*.038)
 }
 function best(){
  let q=-1,p=null;const damage=scars()
  for(const e of targets){
   let n=(e.siege===2?5:e.siege?2:0)+(e.siege?Math.min(6,damage[e.side]*2):0)
   for(const a of targets)if((e.x-a.x)**2+(e.z-a.z)**2<=4.84)n++
   if(n>q){p=e;q=n}
  }
  return p
 }
 function clear(){
  if(hold)hold.visible=false
  hold=null;item=-1;drag=null;mark.hidden=true;victim=null;flight=null
 }
 function cancel(){
  const old=item>=0||burst>0;burst=0;splash.visible=false;clear();redraw()
  if(old)restore()
 }
 function choose(k){
  if(flight||reuse>0)return
  const o=best()
  if(!o){report('等僵尸靠近再砸',1);return}
  if(hold)hold.visible=false
  if(item<0)focus(o)
  item=k;victim=o.id;hold=model(k);hold.visible=true;redraw();mark.hidden=false
  report(names[k]+' · 拖到僵尸或点金圈，命中回气',1.6)
 }
 function display(h){
  const W=root.clientWidth,H=root.clientHeight
  const x=drag?.moving?drag.x:W*.65,y=drag?.moving?drag.y-38:H*.66
  ray.set(2*x/W-1,1-2*y/H,.5).unproject(cam).sub(cam.position).normalize()
  h.position.copy(cam.position).addScaledVector(ray,3.1)
  h.quaternion.copy(cam.quaternion);h.rotateX(.65);h.rotateZ(.28*Math.sin(age*4))
  h.scale.setScalar(Math.min(.57,.4*W/H+.16))
 }
 function target(){return targets.find(o=>o.id===victim)||best()}
 function launch(o){
  if(!hold||!o||flight)return
  display(hold);origin.copy(hold.position)
  flight={time:0,id:o.id};point.set(o.x,(o.y??o.h??0)+1,o.z);mark.hidden=true;drag=null
  noise(item,false)
 }
 function tap(x,y,w,h,ground){
  if(item<0)return false
  if(flight)return true
  let p=null,distance=Math.max(54,Math.min(w,h)*.1)
  for(const e of targets){
   scratch.set(e.x,e.y+1,e.z).project(cam)
   let d=Math.hypot((1+scratch.x)*w*.5-x,(1-scratch.y)*h*.5-y)
   if(Math.abs(scratch.z)<1&&d<distance){p=e;distance=d}
  }
  if(!p&&!ground){
   caster.setFromCamera({x:2*x/w-1,y:1-2*y/h},cam)
   ground=caster.ray.intersectPlane(plane,world)
  }
  if(p||ground)launch(p||ground)
  else report('对准僵尸再松手',1)
  return true
 }
 function hit(){
  const n=g.junk8(item,point.x,point.z)
  noise(item,true);splash.position.copy(point);burst=.72;splash.visible=true
  const colors=item<3?[0xe37a18,0xf9b22f,0x75b734,0xffedaa]:item===3?[0xdda256,0xe6c983]:item===8?[0x72a533,0xffec9a]:item===7?[0xf8bfed,0xb984ff]:[0x98dcff,0xf5ffff]
  for(let i=0;i<drops.length;i++){
   let c=colors[i%colors.length]
   if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c}))
   drops[i].material=mats.get(c)
  }
  report(['趁热吃！','汤来啦！','洗把脸！','扫地出门！','拖个地！','擦亮点！','当心脚滑！','香晕了！','干杯！'][item]+(n?' · 命中 '+n+' 只，天罚冷却 −'+(.8+.2*Math.min(3,n-1)).toFixed(1)+' 秒':' · 砸空了！'),1.55)
  reuse=2.2;clear();redraw()
 }
 mark.onpointerdown=e=>{if(e.isPrimary&&e.button===0)launch(target())}
 mark.onclick=e=>{if(e.detail===0)launch(target())}
 for(const e of ['pointerdown','pointerup','click']){pick.addEventListener(e,v=>v.stopPropagation());mark.addEventListener(e,v=>v.stopPropagation())}
 let gesture=null
 function shift(delta){
  if(flight)return
  if(item>=0)cancel()
  destination=Math.round(destination)+delta
 }
 pick.addEventListener('wheel',e=>{
  e.preventDefault();const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
  if(!flight&&delta){if(item>=0)cancel();destination=Math.round(destination)+Math.sign(delta)}
 },{passive:false})
 pick.onkeydown=e=>{
  if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();shift(e.key==='ArrowRight'?1:-1)}
 }
 pick.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||flight)return
  pick.setPointerCapture(e.pointerId)
  const x=e.clientX,slot=pick.clientWidth/5
  const index=wrap(Math.round(cursor+(x-pick.getBoundingClientRect().left)/slot-2.5))
  gesture={id:e.pointerId,x,y:e.clientY,slot,index,pos:cursor,prev:x,t:e.timeStamp,velocity:0,axis:''}
  destination=cursor
 }
 pick.onpointermove=e=>{
  const a=gesture;if(!a||a.id!==e.pointerId)return
  const dx=e.clientX-a.x,dy=e.clientY-a.y
  if(!a.axis&&Math.max(Math.abs(dx),Math.abs(dy))>8){
   if(item>=0)cancel()
   a.axis=dy<0&&-dy>Math.abs(dx)*1.15?'up':'roll'
   if(a.axis==='up'){destination=cursor=Math.round(a.pos)+deltaFor(a.index);choose(a.index);redraw()}
  }
  if(a.axis==='roll'){
   a.velocity=.4*a.velocity+.6*(a.prev-e.clientX)/Math.max(8,e.timeStamp-a.t)/a.slot
   a.prev=e.clientX;a.t=e.timeStamp;cursor=destination=a.pos-dx/a.slot;redraw()
  }else if(a.axis==='up'&&hold){
   const r=root.getBoundingClientRect()
   drag={moving:true,x:e.clientX-r.left,y:e.clientY-r.top}
  }
 }
 pick.onpointerup=e=>{
  const a=gesture;if(!a||a.id!==e.pointerId)return
  gesture=null
  if(a.axis==='roll')destination=Math.round(cursor+(e.timeStamp-a.t<95?Math.max(-2,Math.min(2,a.velocity*90)):0))
  else if(a.axis==='up'){if(drag&&a.y-e.clientY>55)tap(drag.x,drag.y,root.clientWidth,root.clientHeight,null);drag=null}
  else{
   destination=Math.round(cursor)
   const d=deltaFor(a.index)
   if(d)shift(d);else if(item>=0)cancel();else choose(a.index)
  }
 }
 pick.onpointercancel=()=>{gesture=null;destination=Math.round(cursor);if(item>=0)cancel()}
 cards.forEach((b,i)=>b.onclick=e=>{if(e.detail===0&&!flight&&!gesture){const d=deltaFor(i);if(d)shift(d);else if(item>=0)cancel();else choose(i)}})

 function update(dt,list,active){
  targets=list;age+=dt
  if(u[4]!==1)started=false
  if(!started&&active){cursor=destination=crypto.getRandomValues(new Uint32Array(1))[0]%9;started=true;redraw()}
  if(!active&&gesture){gesture=null;destination=Math.round(cursor)}
  if(!gesture&&cursor!==destination){
   cursor+=(destination-cursor)*(1-Math.exp(-18*dt))
   if(Math.abs(cursor-destination)<.006)cursor=destination
   redraw()
  }
  root.classList.toggle('wheel8',u[4]===1)
  pick.hidden=!active
  if(!active){
   if(item>=0||burst>0)cancel()
   splash.visible=false;burst=0
   if(u[4]!==1)reuse=0
   return
  }
  if(reuse>0){const old=Math.ceil(reuse);reuse=Math.max(0,reuse-dt);if(old!==Math.ceil(reuse))redraw()}
  if(burst>0){
   burst=Math.max(0,burst-dt);splash.visible=burst>0;if(!burst)restore()
   const t=1-burst/.72
   for(let i=0;i<drops.length;i++){
    const m=drops[i],a=i*2.4,r=(1.35+i%8*.34)*t,s=(.18+i%5*.033)*(1-t)
    m.position.set(r*Math.cos(a),t*(3.6+i%6*.78)-6.1*t*t,r*Math.sin(a))
    m.scale.set(s,.8*s+s*t,s);m.rotation.x=8*t+i
   }
  }
  if(!hold)return
  if(!flight){
   let o=target();if(!o){cancel();return}
   victim=o.id;focus(o,true);display(hold)
   scratch.set(o.x,o.y+1,o.z).project(cam)
   const w=root.clientWidth,h=root.clientHeight
   mark.style.left=Math.min(w-36,Math.max(36,(1+scratch.x)*w*.5))+'px'
   mark.style.top=Math.min(h-42,Math.max(h*.28,(1-scratch.y)*h*.5))+'px'
   return
  }
  const t=Math.min(1,(flight.time+=dt)/.46),o=targets.find(v=>v.id===flight.id)
  if(o)point.set(o.x,o.y+1,o.z)
  hold.position.lerpVectors(origin,point,t);hold.position.y+=Math.sin(t*Math.PI)*2.6
  hold.rotation.set(t*7.5,t*4.2,t*8);hold.scale.setScalar(.45+t*1.1)
  if(t>=1)hit()
 }
 return {update,cancel,tap,get aiming(){return item>=0}}
}


import {pact} from './pact.js'
import {heaven38} from './heaven38.js'
export function rites(T,scene,cam,g,u,root,report,cast,prepare){
 const fx=heaven38(T,scene),panel=document.createElement('div'),tip=document.createElement('button')
 let hand,aim=0,targets=[],buttons=[]
 panel.id='rites38';tip.id='aim38';tip.hidden=true
 root.append(panel,tip)
 const names=['','天雷','龙卷风','天火','圣光','冰雷','礼花炸弹']
 const lore=['','重击攀附者，击碎寒冰','卷起敌人，落地受伤','持续灼烧，融冰爆燃','光束照射，逐渐融化','冰封后碎裂，首领抗性','弧线落下 · 群体弹飞']
 const paths=['','M19 2 5 18h10l-3 12 15-18H17Z','M3 6Q18 0 29 7Q30 13 7 11M6 15Q26 13 24 18L10 20M12 24L19 23 14 29','M16 2C18 13 5 11 7 22Q9 30 17 29Q31 26 23 12L19 18Q22 10 16 2Z','M16 2V30M8 4L13 12 3 17 13 19 6 28M24 4L19 12 29 17 19 19 26 28','M16 2V30M4 9L28 23M4 23L28 9M11 5L16 9 21 5M11 27L16 23 21 27M4 15L10 13 9 7M23 25L22 19 28 17']
 paths.push('M16 2V11M5 6L11 12M27 6L21 12M2 17H10M30 17H22M10 28L14 20 16 13 19 20 23 28M4 25L8 22M28 25L24 22')
 panel.setAttribute('aria-label','天罚技能')
 function cancel(){for(const z of zones)z.b.hidden=true;tip.hidden=true;aim=0;root.classList.remove('casting38');sync()}
 tip.onclick=cancel
 names.slice(1).forEach((name,i)=>{
  const k=i+1,b=document.createElement('button')
  b.id='rite'+k;b.title=name+' · '+lore[k]
  b.style.setProperty('--gem',['','#ffd980','#8ae8d5','#ff9860','#fff3be','#83dcff','#ff92bc'][k])
  b.innerHTML='<svg viewBox="0 0 32 32" width="28" height="28"><path d="'+paths[k]+'" stroke="'+['','#ffd980','#8ae8d5','#ff9860','#fff3be','#83dcff','#ff92bc'][k]+'" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg><strong>'+name+'</strong><b></b>'
  b.onclick=()=>{
   if(aim===k){cancel();return}
   prepare();hand.summon(k);lastZone=-1;aim=k;root.classList.add('casting38');tip.hidden=false;tip.textContent=name+' · '+hand.info(k)+' · 点红 / 蓝圈　×';sync()
  }
  buttons[k]=b;panel.append(b)
 })
 function sync(){
  if(u[4]!==1&&aim){cancel();return}
  for(let k=1;k<=6;k++){
   const b=buttons[k],n=Math.ceil(u[k===6?276:264+k]),key=n+':'+(aim===k)+':'+u[4]
   if(b.dataset.key===key)continue
   b.dataset.key=key;b.disabled=u[4]!==1||n>0
   b.setAttribute('aria-pressed',String(aim===k));b.classList.toggle('cool',n>0)
   b.querySelector('b').textContent=n?n+'s':''
  }
 }
 sync()
 const pos=new T.Vector3()
 const zones=[]
 let lastZone=-1
 const radii=[0,4.3,4.7,4.5,3.5,4.4,4.15]
 for(let i=0;i<5;i++){
  const b=document.createElement('button');b.className='zone7'+(i?' hot':'');b.hidden=true
  b.style.setProperty('--c',i?'#ff5445':'#3bdfff');b.id=i?'breach'+i:'frostTarget'
  const label=document.createElement('span');b.append(label);root.append(b)
  const zone={b,label,id:null,x:0,y:0};zones.push(zone)
  b.onclick=e=>{e.stopPropagation();if(!aim||b.hidden)return
   const target=targets.find(o=>o.id===zone.id)
   if(target)release(target);else {lastZone=-1;scan()}
  }
 }
 function scan(){
  if(!aim||u[4]!==1){for(const z of zones)z.b.hidden=true;return}
  if(lastZone>=0&&performance.now()-lastZone<65)return
  lastZone=performance.now()
  const W=root.clientWidth,H=root.clientHeight,D=Math.max(48,Math.min(98,Math.min(W,H)*.115))
  const visible=[],placed=[]
  for(const o of targets){
   pos.set(o.x,o.y+.85,o.z).project(cam)
   const x=(1+pos.x)*W*.5,y=(1-pos.y)*H*.5
   if(Math.abs(pos.z)>1||x<22||x>W-22||y<35||y>H-28)continue
   let count=0
   for(const a of targets)if((a.x-o.x)**2+(a.z-o.z)**2<=radii[aim]**2)count++
   visible.push({o,x,y,count})
  }
  function mark(i,p,title){
   const z=zones[i],b=z.b;b.hidden=!p;if(!p)return
   let x=Math.max(44,Math.min(W-44,p.x)),y=Math.max(64,Math.min(H-D*.7,p.y))
   const gap=Math.max(60,D*1.03)
   search:for(let step=0;step<=12;step++){
    for(let j=0;j<16;j++){
     const a=(j%2?-1:1)*Math.ceil(j/2)*Math.PI/8
     const X=x+Math.sin(a)*gap*step/5,Y=y-Math.cos(a)*gap*step/5
     if(X<gap/2||X>W-gap/2||Y<gap/2+38||Y>H-gap/2-58)continue
     if(placed.every(q=>Math.hypot(q.x-X,q.y-Y)>=gap)){
      x=X;y=Y;break search
     }
    }
   }
   placed.push({x,y});z.id=p.o.id
   const shift=Math.hypot(x-p.x,y-p.y)
   b.style.setProperty('--len',(shift>D*.5?shift:0)+'px')
   b.style.setProperty('--dir',Math.atan2(p.y-y,p.x-x)+'rad')
   b.style.left=x+'px';b.style.top=y+'px';b.style.setProperty('--d',D+'px')
   if(z.label.textContent!==title)z.label.textContent=title
   b.dataset.count=title
  }
  visible.sort((a,b)=>b.count-a.count)
  for(let i=0;i<4;i++){
   const p=visible.find(q=>q.o.side===i&&q.o.siege===2)||visible.find(q=>q.o.side===i&&q.o.siege===1)
   mark(i+1,p,'南东北西'[i]+(p?.o.siege===2?'门受袭':'门攀爬'))
  }
  const best=visible.find(p=>p.count>=2&&placed.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>D*.9)&&p.count>=visible[0].count*.85)||visible[0]
  mark(0,best?.count>=2?best:null,'密集 '+(best?.count||0)+' 只')
 }
 function release(p){
  if(!aim)return false
  const n=p?g.cardCast(aim,p.x,p.z,hand.fire(aim)):0
  if(n>0){if(aim<6)fx.cast(aim,p.x,p.z);cast(aim,p.x,(p.y??p.h??0)+1,p.z);report(hand.play(aim,p.x,(p.y??p.h??0)+1,p.z)+(aim===6?'':' · '+n+' 只'),1.7);cancel()}
  else tip.textContent='未命中 · 重新点选敌群　×'
  return true
 }

 return {paint(dt){hand.paint(dt);scan()},install(){hand=pact(T,scene,cam,u,buttons)},start(){hand.start()},stats(){return hand?.stats()},cancel,sync,get targets(){return targets},get aiming(){return !!aim},
 reset(){hand?.clear();cancel();fx.reset();targets=[]},
 update(dt){
  sync()
  const v=new Float32Array(g.memory.buffer,g.status38(),397)
  targets.length=v[0]
  for(let j=0;j<v[0];j++){
   const i=1+j*11,o=targets[j]??={}
   o.siege=v[i+9];o.side=v[i+10];o.id=v[i];o.x=v[i+1];o.y=v[i+2];o.z=v[i+3];o.ice=v[i+4];o.fire=v[i+5];o.lift=v[i+6];o.kind=v[i+7];o.melt=v[i+8]
  }
  fx.update(dt,targets);hand.step(dt)
 },
 tap(x,y,w,h,ground){
  if(!aim)return false
  let best=Math.max(44,Math.min(w,h)*.1),p=ground
  for(const o of targets){
   pos.set(o.x,o.y+1.12,o.z).project(cam)
   let d=Math.hypot(x-(pos.x+1)*w/2,y-(1-pos.y)*h/2)
   if(Math.abs(pos.z)<1&&d<best){best=d;p=o}
  }
  return release(p)
 }}
}

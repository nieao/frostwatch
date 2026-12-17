import * as T from 'three'
// Work with the original stones in the Wasm wall buffer. No extra draw calls.
export function stonework(mesh){
 const sides=Array.from({length:4},()=>({stones:[],loss:0,hits:0,scars:0,due:0}))
 const m=new T.Matrix4(),pose=new T.Object3D(),colour=new T.Color()
 for(let i=0;i<mesh.count;i++){
  mesh.getMatrixAt(i,m)
  const [x,y,z]=m.elements.slice(12,15)
  const cap=Math.abs(y-1.746)<.002,base=Math.abs(y-1.615)<.002
  const brick=Math.abs(y-1.25)<.002&&Math.abs(m.elements[5]-.24)<.002
  if(!cap&&!base&&!brick)continue
  const side=Math.abs(Math.abs(z)-4.35)<.01?(z>0?0:2):(x>0?1:3)
  const offset=[x,-z,-x,z][side],w=side%2?4.35:5.15
  const rank=Math.round(offset*(side%2?5:6)/w)
  if(Math.abs(rank)>4)continue
  const c=new T.Color();mesh.getColorAt(i,c)
  sides[side].stones.push({i,x,y,z,cap,brick,rank,c,initial:m.clone(),progress:0,fall:false,delay:0})
 }
 let last=-1,repairs=0,version=0
 const e=new T.Euler()
 function reset(){
  for(const s of sides){
   s.loss=s.hits=s.scars=s.due=0
   for(const p of s.stones){
    mesh.setMatrixAt(p.i,p.initial);mesh.setColorAt(p.i,p.c)
    p.progress=0;p.fall=false;p.delay=0
   }
  }
  repairs=0;last=-1;mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
 function update(u){
  const t=u[87]
  if(t<last)reset()
  const dt=last<0?0:Math.max(0,t-last);last=t
  let changed=false
  for(let j=0;j<4;j++){
   const s=sides[j]
   s.scars+=Math.max(0,u[128+j]-s.loss);s.loss=u[128+j]
   if(u[137+j]>s.hits){s.hits=u[137+j];s.due=t+4.2}
  }
  while(repairs<u[143]){
   const s=sides.reduce((a,b)=>a.scars>=b.scars?a:b)
   if(s.scars)s.scars--
   repairs++
  }
  for(let j=0;j<4;j++){
   const s=sides[j],a=j*Math.PI/2
   const active=u[4]===1&&t<s.due
   const count=Math.min(7,s.scars*2+(active?2:0))
   for(const p of s.stones){
    const rank=Math.abs(p.rank)*2-(p.rank<0?1:0)
    const fall=rank<count
    if(fall!==p.fall){
     p.fall=fall
     p.delay=t+(fall?(p.cap?0:.055):p.cap?.16:0)+rank*.032
    }
    if(t<p.delay||dt===0)continue
    const f=Math.max(0,Math.min(1,p.progress+(fall?1.95:-1.54)*dt))
    if(p.progress===f)continue
    p.progress=f;changed=true
    if(!f){mesh.setMatrixAt(p.i,p.initial);mesh.setColorAt(p.i,p.c);continue}
    p.initial.decompose(pose.position,pose.quaternion,pose.scale)
    const arc=Math.sin(f*Math.PI)
    if(p.brick){
     pose.position.y-=.065*f
     pose.rotateZ(.08*f*Math.sign(p.rank||1))
    }else{
     const out=(p.cap?.98:.73)*f
     pose.position.x+=out*Math.sin(a)+.12*arc*Math.cos(a)
     pose.position.z+=out*Math.cos(a)-.12*arc*Math.sin(a)
     pose.position.y+=(p.cap?.46:.27)*arc-1.48*f*f
     pose.rotateX(f*(p.cap?4.3:2.6));pose.rotateZ(f*1.63)
     pose.scale.multiplyScalar(Math.max(.0001,1-Math.pow(f,5)))
    }
    pose.updateMatrix();mesh.setMatrixAt(p.i,pose.matrix)
    colour.copy(p.c).multiplyScalar(1-f*(p.brick?.79:.37))
    if(!fall)colour.lerp(new T.Color(2.6,1.46,.26),arc)
    mesh.setColorAt(p.i,colour)
   }
  }
  if(changed){mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;version++}
 }
 return {reset,update,snapshot:()=>({scars:sides.map(s=>s.scars),fallen:sides.map(s=>s.stones.filter(p=>p.cap&&p.progress>.98).length),version})}
}

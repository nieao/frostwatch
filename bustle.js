import * as T from 'three'

// The fair's deliveries run down the original entrance boulevard. The
// residents use the market apron and mill fields, never the combat grid.
export function addBustle(scene){
 const root=new T.Group();root.name='Mill and market folk';scene.add(root)
 const geometries=[new T.BoxGeometry(),new T.IcosahedronGeometry(.5),new T.CylinderGeometry(.5,.5,1,8)]
 const mats=new T.MeshLambertMaterial({emissive:0x140e16})
 const batches=geometries.map(g=>{
   const m=new T.InstancedMesh(g,mats,240)
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.receiveShadow=true
   m.frustumCulled=false;m.name='Village procession';root.add(m)
   return m
 })
 const pose=new T.Object3D(),base=new T.Object3D(),tmp=new T.Matrix4(),tint=new T.Color()
 const cream=0xffe6ba,brass=0xe8a746,ink=0x2a2233,boot=0x462937,skin=0xf6ae83,berry=0xb93744,green=0x258a84
 const pi=Math.PI,turn=2*pi,s=Math.sin,c=Math.cos
 let paint=true
 function locate(x,y,z,yaw,scale=1){
   base.position.set(x,y,z);base.scale.setScalar(scale);base.rotation.set(0,yaw,0);base.updateMatrix()
 }
 function part(shape,color,x,y,z,w,h,d,pitch=0,roll=0,yaw=0){
   pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(pitch,yaw,roll,'YXZ');pose.updateMatrix()
   const mesh=batches[shape],i=mesh.count++
   mesh.setMatrixAt(i,tmp.multiplyMatrices(base.matrix,pose.matrix))
   if(paint)mesh.setColorAt(i,tint.setHex(color))
 }
 function person(col,phase,job,x=0,y=0,z=0,fear=0,run=0,alarm=0){
   const walk=job===0,farmer=job===1,driver=job===2
   const bend=farmer?(.5+.5*s(phase))*(1-fear):0
   const bob=(walk?.023*Math.abs(c(phase)):.009*c(phase*2))-.072*bend+.048*run*Math.abs(c(phase))+.052*alarm
   const chest=y+.39+bob,lean=.128*bend
   part(2,col,x,chest,z+lean,.276,.323,.224,.48*bend)
   part(0,cream,x,chest-.044,z+lean+.107,.183,.187,.029,.45*bend)
   part(2,brass,x,chest+.109,z+lean+.04,.268,.043,.245)
   part(1,skin,x,chest+.248,z+lean*1.89,.323,.318,.314)
   part(1,boot,x,chest+.28,z+lean*1.89-.063,.35,.311,.289)
   part(2,farmer?brass:col,x,chest+.366,z+lean*1.89,.36,.135,.34)
   part(2,cream,x,chest+.319,z+lean*1.89,farmer?.513:.402,.034,farmer?.513:.402)
   for(const side of [-1,1]){
    const stride=driver?.94:side*((walk?.61:0)+run*(walk?.12:.69))*s(phase)
    part(1,ink,x+.063*side,chest+.247,z+lean*1.89+.132,.035,.049,.026)
    part(0,ink,x+.074*side,y+.174,z+.08*s(stride),.087,.229,.093,-stride)
    part(0,boot,x+.074*side,y+.059+.12*(1-c(stride)),z+.034+.193*s(stride),.105,.088,.169)
    const normal=walk?-.52*side*s(phase):farmer?.93+.47*bend:driver?1.23:side>0?2.5+.41*s(phase):.66
    const a=normal+(driver?.36*fear:fear*(1.31+.78*alarm-.55*side*run*s(phase)-normal))
    const bx=x+.171*side
    part(0,col,bx,chest+.069-.119*c(a),z+lean+.119*s(a),.091,.252,.093,-a)
    part(1,skin,bx,chest+.069-.244*c(a),z+lean+.244*s(a),.103,.113,.106)
   }
   if(farmer){
    const reach=.52+.145*bend+.09*fear
    part(0,0xbc7540,x+.172,chest-.081+.16*fear,z+reach-.124,.036,.765,.037,-.74-.58*fear)
    part(0,ink,x+.172,chest-.362+.349*fear,z+reach+.131+.104*fear,.229,.052,.12)
   }
 }
 function alertMark(y,level){
   const k=.001+level
   part(0,brass,0,y+.156*k,0,.066*k,.21*k,.066*k,0,-.15)
   part(1,cream,-.018*k,y,0,.089*k,.089*k,.089*k)
 }
 function cart(t,fear,alarm){
   const a=turn*t/24,side=.635*c(a),north=3.67*s(a)
   const yaw=Math.atan2(-.635*s(a)-.576*c(a),3.67*c(a))
   locate(-2.52+side-.157*north,.003,22.62+north,yaw)
   const phase=t*9.35+.62*s(a*2),bob=.035*Math.abs(s(phase))
   // Chestnut pony, staggered diagonals, swishing tail, brass harness.
   part(1,0xae5937,0,.62+bob,.748,.532,.524,.902)
   part(1,0xb76643,0,.848+bob,1.057,.354,.629,.364,.43)
   part(1,boot,0,.902+bob,.933,.213,.593,.16,.44)
   part(1,0xc7784f,0,1.082+bob,1.238,.376,.394,.486,.36)
   part(1,cream,0,1.006+bob,1.434,.31,.239,.278,.23)
   part(0,berry,0,1.083+bob,1.318,.38,.31,.04,.3)
   part(1,boot,.115*s(t*3),.52+bob,.283,.17,.618,.178,.361,.38*s(t*3))
   for(const q of [-1,1]){
    part(1,boot,q*.11,1.296+bob,1.151,.109,.227,.099,-.29,.19*-q)
    part(1,ink,q*.157,1.121+bob,1.256,.061,.069,.069)
    part(0,brass,q*.241,.592+bob,.882,.053,.278,.081,.29)
    part(0,0x714635,q*.301,.462,.164,.052,.068,1.509,.077)
    for(const r of [-1,1]){
     const k=.534*q*r*s(phase),z=.757+r*.25
     part(0,0x864330,q*.135,.308+.166*(1-c(k)),z+.181*s(k),.108,.469,.123,-k)
     part(0,boot,q*.135,.088+.397*(1-c(k)),z+.398*s(k),.131,.116,.179)
    }
   }
   part(0,0x9c5434,0,.323,-.577,.743,.176,1.101)
   part(0,berry,0,.521,-.666,.792,.362,.961)
   part(0,brass,0,.685,-.663,.822,.057,1.018)
   for(const q of [-1,1]){
    part(2,boot,q*.441,.275,-.633,.551,.104,.551,0,pi/2)
    part(2,brass,q*.503,.275,-.633,.423,.025,.423,0,pi/2)
    for(let i=0;i<3;i++)part(0,cream,q*.529,.275,-.633,.027,.473,.033,t*3.817+i*pi/3)
    part(1,ink,q*.55,.275,-.633,.099,.14,.14)
    for(const r of [-1,1])part(0,brass,q*.339,.97,-.731+r*.398,.054,.628,.055)
   }
   for(let i=-3;i<=3;i++){
     part(0,i%2?berry:cream,i*.129,1.348-.014*i*i,-.775,.149,.083,.994,0,-i*.196)
     part(1,i%2?berry:cream,i*.129,1.275-.014*i*i,-1.27,.168,.191,.085)
   }
   person(green,t*2,2,0,.43,-.069,fear,0,alarm)
   alertMark(1.48,alarm)
 }
 // x,z,rest heading,retreat vector,gate,coat,job,delay
 const routes=[
   [4.25,-18.065,pi+.09,2.21,-.13,2,0x759542,1,.39],
   [-19.46,-.641,pi-.13,-1.91,-.035,3,0xdf7c39,1,.57],
   [-12.36,17.22,pi-.21,-1.71,.043,0,berry,3,.24],
   [4.63,-14.43,-1.91,1.87,.076,2,0xc55667,3,.47]
 ]
 const folk=routes.map(()=>({})),gates=[{},{},{},{}]
 const approach=(a,b,d)=>a+Math.sign(b-a)*Math.min(d,Math.abs(b-a))
 let last=-1,stage=-1,clock=0,cartTime=0,walkTime=0,combat=false,age=0
 function tick(seconds,map,enabled=true,u){
  const restart=last<0||seconds<last||map!==stage
  const active=u?.[4]===1
  const dt=restart||!enabled||!root.visible?0:Math.min(.08,seconds-last)
  if(restart){
   clock=cartTime=walkTime=age=0;combat=false
   for(const f of folk)Object.assign(f,{d:0,yaw:0,pace:0,run:0})
   for(const g of gates)Object.assign(g,{lost:0,fear:0,shock:0})
  }
  last=seconds;stage=map;root.visible=!!enabled
  if(!enabled)return
  age=active===combat?age+dt:0
  for(let i=0;i<4;i++){
   const g=gates[i],loss=u?.[128+i]||0
   if(active&&(!combat||loss>g.lost))g.shock=1
   g.lost=loss
   g.shock=approach(g.shock,0,dt*1.38)
   g.fear=approach(g.fear,active?1:0,dt*(active?4:1.6))
  }
  combat=active;clock+=dt
  for(const mesh of batches)mesh.count=0
  const south=gates[0],east=gates[1]
  cartTime+=dt*(1+.66*south.fear+.42*south.shock)
  cart(cartTime,south.fear,south.shock)
  for(let i=0;i<routes.length;i++){
   const [x,z,yaw,dx,dz,side,col,job,delay]=routes[i],f=folk[i],g=gates[side]
   const target=active?(age>=delay?1:f.d):0
   const moving=target!==f.d
   const heading=moving?Math.atan2(dx,dz)+(active?0:pi):yaw
   const angle=heading-yaw-f.yaw
   f.yaw+=approach(0,Math.atan2(s(angle),c(angle)),dt*8)
   const step=moving&&c(angle)>.76
   f.run=approach(f.run,step?1:0,dt*7)
   const before=f.d
   if(step)f.d=approach(f.d,target,dt*(active?.88+.36*g.shock:.51))
   f.pace+=Math.abs(f.d-before)*22
   locate(x+dx*f.d,.012,z+dz*f.d,yaw+f.yaw)
   const fear=Math.max(g.fear,f.run,Math.min(1,f.d*5))
   person(col,clock*(job===1?2.3:4.3)+i+f.pace,job,0,0,0,fear,f.run,g.shock)
   alertMark(.996,g.shock)
  }
  // Keep opposite sides of the promenade paired, slowing at the two exits.
  const t=walkTime+=dt*(1+east.fear*(.82-1.78*Math.pow(s(walkTime*.358),8))+.35*east.shock)
  for(let k=0;k<2;k++){
    const a=t*.358+pi*k,d=2.26*s(a)
    locate(14.706+.207*c(a)-.113*d,-.011,6.63+d,Math.atan2(-.207*s(a)-.255*c(a),2.26*c(a)))
    person(k?green:0x7356ad,8*t+k,0,0,0,0,east.fear,east.fear,east.shock)
    alertMark(.996,east.shock)
  }
  for(const mesh of batches){
    mesh.instanceMatrix.needsUpdate=true
    if(paint)mesh.instanceColor.needsUpdate=true
  }
  paint=false
 }
 tick.root=root;tick(0,0)
 return tick
}

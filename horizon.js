import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Distant LOD of the five dry-land loops from festival/rides.js.
// Keep park coordinates and ride periods. No water rides in the combat square.
export function addHorizon(scene) {
 const root=new T.Group();root.name='Festival skyline';scene.add(root)
 const tau=Math.PI*2,V=(...v)=>new T.Vector3(...v)
 const navy=0x243d65,cream=0xffdfb6,gold=0xe5a551,cherry=0xd95163,mint=0x63bdae,blue=0x6d8ad5
 const shell=new T.MeshLambertMaterial({vertexColors:true,emissive:0x17152a})
 const lights=new T.MeshBasicMaterial({vertexColors:true})
 const base=[],bulbs=[],moving=[]
 function put(list,g,color,x,y,z){
   const c=new T.Color(color),arr=new Float32Array(g.attributes.position.count*3)
   for(let i=0;i<arr.length;i+=3)c.toArray(arr,i)
   g.setAttribute('color',new T.BufferAttribute(arr,3))
   const obj=new T.Object3D();obj.position.set(x,y,z);list.push({g,obj});return obj
 }
 function join(list){
   const inputs=list.map(({g,obj})=>{obj.updateMatrix();g.applyMatrix4(obj.matrix);return g.index?g.toNonIndexed():g})
   const geom=mergeGeometries(inputs)
   inputs.forEach(g=>g.dispose());list.forEach(({g})=>g.dispose());list.length=0
   return geom
 }
 function batch(list,material= shell,parent=root){
   const m=new T.Mesh(join(list),material);parent.add(m);return m
 }
 const box=(l,c,x,y,z,w,h,d)=>put(l,new T.BoxGeometry(w,h,d),c,x,y,z)
 const cyl=(l,c,x,y,z,r,b,h,n=10)=>put(l,new T.CylinderGeometry(r,b,h,n),c,x,y,z)
 const lamp=(l,x,y,z,r=.15)=>put(l,new T.OctahedronGeometry(r),0xffecaa,x,y,z)
 function rod(l,c,a,b,r){
   const m=a.clone().lerp(b,.5)
   cyl(l,c,m.x,m.y,m.z,r,r,a.distanceTo(b),6).quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
 }
 // The bronze-edged timber promenade reaches the reflecting pool.
 // Keep the entire pavilion below the south approach and inside the lake rim.
 for(let i=0;i<22;i++){
   const z=32.96-i*.42
   box(base,[0xb37d5f,0xc99571,0xba886a][i%3],25,.225,z,i<15?2.38:4.7,.18,.406)
 }
 for(const side of [-1,1]){
   const x=25+1.13*side
   for(let i=0;i<4;i++){
    const z=32.85-i*1.98
    cyl(base,navy,x,.31,z,.119,.15,1.47,7)
    cyl(base,gold,x,1.04,z,.18,.18,.115,7)
    lamp(bulbs,x,1.26,z,.182)
   }
   box(base,cream,x,.87,29.85,.092,.112,6.05)
   for(const z of [24.33,26.47]){
    const u=25+side*1.93
    cyl(base,navy,u,1.33,z,.112,.18,3.7,7)
    cyl(base,gold,u,.39,z,.225,.25,.29,7)
    lamp(bulbs,u,2.56,z,.243)
   }
 }
 cyl(base,gold,25,3.07,25.38,3.03,3.01,.127,8)
 cyl(base,0x25787c,25,3.61,25.38,1.07,3.09,1.02,8)
 cyl(base,cream,25,4.15,25.38,1.2,1.13,.17,8)
 cyl(base,navy,25,4.74,25.38,.08,1.32,1.15,8)
 lamp(bulbs,25,5.43,25.38,.224)
 for(let i=0;i<8;i++){
  const a=i*tau/8,dx=Math.cos(a),dz=Math.sin(a)
  rod(base,gold,V(25+dx*3.1,3.1,25.38+dz*3.1),V(25+dx*1.05,4.14,25.38+dz*1.05),.052)
 }
 // Water lilies cluster in shallows. The left bay stays open to boats.
 for(const a of [.15,.48,.77,1.04,1.81,2.07,2.32]){
   for(let j=0;j<8;j++){
    const t=a+.071*Math.sin(j*2.4),r=.935-.023*(j%4)
    const x=24+18*r*Math.cos(t),z=3+26*r*Math.sin(t),size=.33+(j%3)*.1
    if(Math.hypot(x,z+20)<38||Math.abs(x-25)<3)continue
    cyl(base,j%2?0x3c846d:0x79a45a,x,-.158+j*.004,z,size,size,.044,7)
    if(j%3===0){
     for(let k=0;k<4;k++){
      const u=k*tau/4
      put(base,new T.OctahedronGeometry(.15),k%2?0xffdeb9:0xfa91a8,x+.12*Math.cos(u),.018,z+.12*Math.sin(u)).scale.set(.78,1.36,.86)
     }
     lamp(bulbs,x,.113,z,.086)
    }
   }
 }
 // Mosaic promenade and inset path borders at the garden arch.
 for(let i=0;i<17;i++){
  const z=55.1-i*1.04,x=-8.95+(55-z)*.17
  for(let j=-2;j<=2;j++){
   const c=Math.abs(j)===2?0xd6a774:((j+i)%2?0x956462:0xaf7c69)
   box(base,c,x+j*1.29,.04,z,1.31,.051,1.07).rotation.y=-.165
  }
  if(i%3===1)box(base,cream,x,.076,z,.49,.027,.49).rotation.y=.62
 }
 for(const [x,z] of [[72,-8],[71,-41]]){
  for(let i=0;i<28;i++){
   const a=tau*i/28
   const dx=Math.sin(a),dz=Math.cos(a),r=x===72?7.7:6.75
   box(base,i%2?gold:cream,x+r*dx,.348,z+r*dz,r*.202,.088,.185).rotation.y=a
   if(!(i%2))lamp(bulbs,x+r*dx,.49,z+r*dz,.136)
  }
 }
 // Moon wheel. Pivoted cabins rotate around the axle but stay upright.
 const drum=[],rim=[],wheel=new T.Group();root.add(wheel);wheel.position.set(72,10.7,-8)
 cyl(base,navy,72,.16,-8,8,8,.32,24)
 for(const dz of [-1,1]){
   for(const j of [-1,1])rod(base,navy,V(72+j*5.6,.16,-8+dz*2.3),wheel.position,.28)
   put(drum,new T.TorusGeometry(8.5,.19,5,60),cream,0,0,dz*.42)
 }
 cyl(drum,gold,0,0,0,.82,.82,1.7).rotation.x=Math.PI/2
 for(const radius of [2.1,6.78])put(drum,new T.TorusGeometry(radius,.082,4,40),gold,0,0,.18)
 for(let i=0;i<20;i++){
   const a=tau*i/20,b=a+tau/20
   rod(drum,i%2?gold:cream,V(6.78*Math.sin(a),6.78*Math.cos(a),.18),V(8.45*Math.sin(b),8.45*Math.cos(b),.38),.055)
   lamp(rim,6.78*Math.sin(a),6.78*Math.cos(a),.29,.124)
 }
 // One GPU submission per paint scheme rather than per seat.
 function seats(parent,list,items,tilt,axis){
   const mesh=new T.InstancedMesh(join(list),shell,items.length)
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   parent.add(mesh)
   // Full swept envelope in the local space of the ride.
   mesh.boundingSphere=new T.Sphere(V(),11)
   moving.push(t=>{
     const angle=tilt(t)
     for(let j=0;j<items.length;j++){
       const seat=items[j]
       seat.rotation[axis]=angle;seat.updateMatrix();mesh.setMatrixAt(j,seat.matrix)
     }
     mesh.instanceMatrix.needsUpdate=true
   })
 }
 const cabins=Array.from({length:4},()=>[])
 for(let i=0;i<10;i++){
   const a=tau*i/10,x=8.45*Math.cos(a),y=8.45*Math.sin(a)
   rod(drum,blue,V(),V(x,y,0),.111)
   lamp(rim,x,y,.5,.26)
   const cabin=new T.Object3D();cabin.position.set(x,y,.87)
   cabins[i%4].push(cabin)
 }
 cabins.forEach((items,i)=>{
   const parts=[],c=[mint,cherry,blue,gold][i]
   cyl(parts,c,0,-1.25,0,.94,.74,.74,8)
   cyl(parts,0x5a96b2,0,-.53,0,.76,.81,.72,8)
   cyl(parts,c,0,-.11,0,.35,.97,.33,8)
   rod(parts,gold,V(0,0,-.86),V(0,0,0),.085)
   seats(wheel,parts,items,t=>-tau*t/26,'z')
 })
 batch(drum,shell,wheel);batch(rim,lights,wheel);moving.push(t=>wheel.rotation.z=tau*t/26)
 // Swing seats use the centrifugal angle shared by the original ten arms.
 const roof=[],pendulum=new T.Group();root.add(pendulum);pendulum.position.set(71,8.1,-41)
 cyl(base,navy,71,.15,-41,7,7,.3,24);cyl(base,cream,71,4,-41,.47,.74,8.5)
 cyl(roof,cherry,0,.89,0,.15,5.76,2.1,24)
 cyl(roof,gold,0,-.12,0,5.81,5.75,.29,24)
 const chairs=[[],[]]
 for(let i=0;i<10;i++){
   const a=tau*i/10,chair=new T.Object3D()
   chair.position.set(5.18*Math.sin(a),0,5.18*Math.cos(a))
   chair.rotation.order='YXZ';chair.rotation.y=a
   chairs[i%2].push(chair)
   rod(roof,cream,V(0,1.96,0),V(Math.sin(a)*5.7,-.05,Math.cos(a)*5.7),.078)
 }
 chairs.forEach((items,i)=>{
   const arm=[]
   for(const d of [-.28,.28])rod(arm,gold,V(d,0,0),V(d,-4.2,0),.061)
   box(arm,i?cream:cherry,0,-4.28,0,.87,.19,.77)
   box(arm,mint,0,-4.06,-.31,.84,.49,.13)
   seats(pendulum,arm,items,t=>-.45*Math.pow(Math.abs(Math.sin(Math.PI*t/23)),.55),'x')
 })
 batch(roof,shell,pendulum);moving.push(t=>pendulum.rotation.y=tau*3*t/23)
 function loop(points,tint,period,cars){
   const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)),true,'centripetal'),len=curve.getLength()
   const side=u=>{const d=curve.getTangentAt(u);return V(-d.z,0,d.x).normalize()}
   for(const sign of [-1,1]){
     const rails=Array.from({length:100},(_,i)=>curve.getPointAt(i/100).addScaledVector(side(i/100),sign*.63))
     put(base,new T.TubeGeometry(new T.CatmullRomCurve3(rails,true),120,.125,5,true),tint,0,0,0)
   }
   const n=cars===3?72:48
   for(let i=0;i<n;i++){
     const u=i/n,p=curve.getPointAt(u),d=curve.getTangentAt(u)
     box(base,cream,p.x,p.y-.1,p.z,1.85,.135,.23).rotation.y=Math.atan2(d.x,d.z)
     if(i%4||p.y<.84)continue
     for(const sign of [-1,1]){
       const q=p.clone().addScaledVector(side(u),.73*sign)
       rod(base,navy,q,V(q.x+sign*.37,.07,q.z),.148)
       lamp(bulbs,q.x,q.y,q.z,.22)
     }
   }
   const car=[]
   box(car,tint,0,.62,0,1.65,.8,2.28)
   box(car,cream,0,.78,0,1.72,.16,2.31)
   box(car,navy,0,1.24,-.81,1.46,.58,.29)
   const train=new T.InstancedMesh(join(car),shell,cars)
   train.frustumCulled=false;root.add(train)
   const temp=new T.Object3D(),dir=V()
   moving.push(t=>{
     const f=(t/period)%1,progress=cars===3?(f<.31?f*.77:.2387+(f-.31)*(.7613/.69)):f
     for(let j=0;j<cars;j++){
       const u=(progress+1-j*2.6/len)%1
       curve.getPointAt(u,temp.position);curve.getTangentAt(u,dir)
       temp.lookAt(dir.add(temp.position));temp.updateMatrix();train.setMatrixAt(j,temp.matrix)
     }
     train.instanceMatrix.needsUpdate=true
   })
 }
 loop([[-61,1.9,45],[-50,3.3,32],[-57,18,14],[-76,22,10],[-95,5,22],[-92,10.7,39],[-94,3.8,58],[-77,1.9,66],[-63,1.9,58]],cherry,24,3)
 loop([[53,.58,47],[61,.58,42],[81,.58,44],[92,.58,55],[84,.58,66],[68,.58,70],[54,.58,64],[48,.58,55]],mint,31,2)
 loop([[-58,.70,-49],[-62,1.8,-42],[-77,3.4,-42],[-85,3.0,-54],[-78,1.2,-65],[-63,.68,-65],[-56,.68,-57]],gold,27,2)
 for(let i=0;i<7;i++){
   const a=i*.86
   put(base,new T.OctahedronGeometry(1+i%3*.43),i%2?blue:0xa36cae,-71+Math.cos(a)*5.5,1.2,-54+Math.sin(a)*5.5).scale.set(.72,1.8,.77)
 }
 batch(base);batch(bulbs,lights)
 const tick=seconds=>{for(const move of moving)move(seconds)}
 tick(0);return tick
}

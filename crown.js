import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Architectural layer for the central keep. Inputs are the same foundation
// centres, tower radii and heights as festival/world.js, before postcard scaling.
export function addCrown(scene) {
 const root=new T.Group()
 root.name='Crown of the evening star'
 root.scale.setScalar(1/3.25)
 root.position.set(0,-.032,20/3.25)
 scene.add(root)
 const pi=Math.PI, tau=pi*2, V=(...a)=>new T.Vector3(...a)
 const brass=0xcb8234,gold=0xffce68,ivory=0xffdeb8,rose=0xb76360,iron=0x202748
 const tile=[0x253841,0x2a4653,0x1b2a35,0x375364]
 const masonry=[],metal=[],glass=[],cloth=[]
 const lit=new T.MeshBasicMaterial({vertexColors:true})
 function add(batch,g,col,x,y,z){
   const color=new T.Color(col),rgb=new Float32Array(g.attributes.position.count*3)
   for(let j=0;j<rgb.length;j+=3)color.toArray(rgb,j)
   g.setAttribute('color',new T.BufferAttribute(rgb,3))
   const o=new T.Object3D()
   o.position.set(x,y,z);batch.push({g,o});return o
 }
 function pack(group,name,material){
   const pieces=group.map(({g,o})=>{
     o.updateMatrix()
     g.applyMatrix4(o.matrix)
     if(!g.index)return g
     const out=g.toNonIndexed();g.dispose();return out
   })
   const geo=mergeGeometries(pieces)
   pieces.forEach(g=>g.dispose());group.length=0
   const m=new T.Mesh(geo,material)
   m.name=name;m.receiveShadow=material.isMeshStandardMaterial===true
   root.add(m)
 }
 const box=(l,c,x,y,z,w,h,d)=>add(l,new T.BoxGeometry(w,h,d),c,x,y,z)
 const beam=(l,c,a,b,r)=>{
   const mid=a.clone().lerp(b,.5)
   const o=add(l,new T.CylinderGeometry(r,r,b.distanceTo(a)+.018,6,1,true),c,mid.x,mid.y,mid.z)
   o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())
 }
 function ring(l,c,x,y,z,r,d,a=0){
   const o=add(l,new T.TorusGeometry(r,d,5,24),c,x,y,z)
   o.rotation.y=a;return o
 }
 function disk(l,c,x,y,z,r,a){
   const o=add(l,new T.CylinderGeometry(r,r,.13,24),c,x,y,z)
   o.rotation.set(pi/2,a,0,'YXZ')
 }
 // Clock and tracery share one local façade plane, rotated to face outward.
 function roseWindow(x,y,z,r,yaw,clock=false){
   const ca=Math.cos(yaw),sa=Math.sin(yaw)
   const face=(u,v,w)=>V(x+r*(u*ca+w*sa),y+r*v,z+r*(w*ca-u*sa))
   const pt=(a,r,d)=>face(Math.sin(a)*r,Math.cos(a)*r,d)
   const mount=face(0,0,-.31)
   const socket=add(masonry,new T.CylinderGeometry(.96*r,.86*r,.62*r,24),iron,mount.x,mount.y,mount.z)
   socket.rotation.set(pi/2,yaw,0,'YXZ')
   disk(masonry,iron,x,y,z,r,yaw)
   for(const k of [1,.81]){
     const p=face(0,0,.078)
     ring(metal,k===1?brass:gold,p.x,p.y,p.z,k*r,.047*r,yaw)
   }
   for(let j=0;j<(clock?12:8);j++){
     const a=tau*j/(clock?12:8)
     if(clock){
       beam(glass,0xffdf93,pt(a,.745,.087),pt(a,j%3?.635:.524,.087),r*.035)
     }else{
       const q=pt(a,.47,.106)
       const petal=add(glass,new T.OctahedronGeometry(1),j%2?0x72defe:0xff967a,q.x,q.y,q.z)
       petal.rotation.set(0,yaw,-a,'YXZ')
       petal.scale.set(r*.164,r*.314,r*.082)
     }
   }
   const q=face(0,0,.16)
   add(glass,new T.IcosahedronGeometry(.16*r),0xffdb85,q.x,q.y,q.z)
   if(clock){
     beam(metal,gold,q,pt(-1.03,.51,.15),.065*r)
     beam(metal,gold,q,pt(.98,.679,.15),.05*r)
   }
 }
 // Gold-edged, overlapping courses follow the original six-point lathe.
 // Each lip projects farther than the underlying cone, covering its seam.
 const towers=[
   [-10.2,-12.8,1.89,10],[10.2,-12.8,1.84,9.3],
   [-7.97,-21,1.7,14.6],[7.92,-21.6,1.66,13.5],
   [-5.1,-27.6,1.7,17.2],[4.8,-25.8,1.33,18.7],
   [-.95,-24,2.1,23.8],[10.95,-23.8,1.13,9.1],[-11.4,-25,1.3,9.1],
   [-3.25,-17.9,.81,15.8],[2.4,-17.9,.81,15.8]]
 for(const [i,[x,z,r,h]] of towers.entries()){
   const R=r*1.13,H=r*2.65,y=h+.12,main=i===6
   const rows=[[0,1.12*R],[.23,1.047*R],[H*.25,.869*R],[H*.54,.63*R],[H*.80,.36*R],[H,.082]]
   const n=main?28:20
   for(let k=0;k<rows.length-1;k++){
     const [b,rb]=rows[k],[t,rt]=rows[k+1]
     const flange=k===0?.03:.071
     // Each course overhangs a darker reveal. Build these in the existing
     // lathe to avoid one mesh per row of slate.
     const profile=[new T.Vector2(rb-.135,b)]
     const courses=Math.max(1,Math.round((t-b)/.31))
     const step=(t-b)/courses
     for(let row=0;row<courses;row++){
       const rr=rb+(rt-rb)*row/courses
       profile.push(new T.Vector2(rr+flange,b+row*step),new T.Vector2(rr+(rt-rb)/courses,b+(row+1)*step))
     }
     add(masonry,new T.LatheGeometry(profile,n),k?tile[(i+k)%4]:iron,x,y,z)
     if(k===1||k===3&&r>1.2){
       ring(metal,k===1?gold:brass,x,y+b,z,rb+flange,.052).rotation.x=pi/2
     }
   }
   const ribs=main?12:6
   for(let j=0;j<ribs;j++){
     const a=tau*j/ribs+pi/ribs
     const spine=([u,v])=>V(x+(v+.042)*Math.sin(a),y+u,z+(v+.042)*Math.cos(a))
     for(let k=1;k<rows.length;k++)
       beam(metal,main?gold:brass,spine(rows[k-1]),spine(rows[k]),main?.063:.044)
   }
   add(metal,new T.CylinderGeometry(.085,.192,.294,10),gold,x,y+H-.114,z)
   if(main||i<6){
     const tip=y+H
     const rise=main?2.32:1.63
     beam(metal,brass,V(x,tip,z),V(x,tip+rise,z),.054)
     add(glass,new T.OctahedronGeometry(main?.34:.208),0xffda81,x,tip+rise,z).scale.y=1.43
     cloth.push({x,y:tip+rise-.13,z,w:main?3.8:2.25,h:main?1.08:.57,phase:i*.47})
   }
   // Offset front towers get lancets facing the side avenues.
   if(i<6){
     const sign=x>0?1:-1,a=sign*pi/2
     for(const k of [-1,0,1]){
       const tilt=a+k*.63,sa=Math.sin(tilt),ca=Math.cos(tilt)
       const p=(u,v,d)=>V(x+(r*.98+d)*sa+u*ca,h-.95*r+v,z+(r*.98+d)*ca-u*sa)
       const u=r*.132,v=r*.354
       const centre=p(0,0,.036)
       const pane=add(glass,new T.OctahedronGeometry(1),k?0xffc775:0x7fddff,centre.x,centre.y,centre.z)
       pane.rotation.y=tilt;pane.scale.set(u,v,.114)
       for(let side of [-1,1])for(let e of [-1,1])beam(metal,brass,p(0,e*v,.04),p(side*u,0,.04),.041)
     }
   }
 }
 // The clock occupies the gap above the gable and below the main cornice.
 for(let j=0;j<4;j++){
   const a=pi*.5*j
   roseWindow(-.95+2.023*Math.sin(a),20.81,-24+2.023*Math.cos(a),1.44,a,j%2===0)
 }
 // Front and rear pediments. A paired border follows the roof pitch.
 for(const side of [-1,1]){
   const z=side>0?-17.82:-26.14
   roseWindow(-.5,14.83,z,1.33,side>0?0:pi)
   for(const s of [-1,1]){
     beam(masonry,ivory,V(-.5,17.6,z-.15*side),V(-.5+s*6.19,13.06,z-.15*side),.251)
     beam(metal,gold,V(-.5,17.6,z),V(-.5+s*6.19,13.06,z),.071)
   }
 }
 // Raised folded metal ridge and alternating rafter trim.
 beam(metal,gold,V(-.5,17.6,-26.3),V(-.5,17.6,-17.74),.129)
 for(let i=0;i<6;i++)for(let s of [-1,1]){
   const z=-18.2-i*1.56
   beam(metal,i%5===0?gold:brass,V(-.5,17.62,z),V(-.5+s*6.2,13.1,z),.083)
 }
 // Twin buttresses: each curve starts inside the outer turret and ends
 // inside the adjacent high tower. A smaller arch ties into the gallery.
 for(const sign of [-1,1]){
   const x0=sign>0?10.95:-11.4,z0=sign>0?-23.8:-25
   const x1=sign>0?7.92:-7.97,z1=sign>0?-21.6:-21
   const h=sign>0?13.5:14.6
   for(const [x,z,u,v,low,high] of [
     [x0,z0,x1,z1,7.77,h-.92],[sign*10.2,-12.8,x1,z1,7.2,h-1.82],
     [sign>0?4.8:-5.1,sign>0?-25.8:-27.6,-.95,-24,15.94,20.8]]){
     const start=V(x,low,z),end=V(u,high,v)
     const curve=new T.QuadraticBezierCurve3(start,V(x,high-.28,z),end)
     add(masonry,new T.TubeGeometry(curve,12,.328,7,false),ivory,0,0,0)
     for(const level of [0,.276]){
       const a=start.clone(),b=end.clone();a.y+=level;b.y+=level
       beam(level?metal:masonry,level?brass:rose,a,b,level?.083:.292)
     }
     const pillar=start.clone().lerp(end,.52)
     beam(masonry,ivory,pillar,curve.getPoint(.72),.162)
   }
   // The arch is an existing opening. Keep the working gate and its
   // approach unobstructed; only frame the inner palace façade.
   const x=sign*3.64
   box(masonry,ivory,x,3.4,-10.87,.64,6.8,.72)
   box(metal,gold,x,5.65,-10.81,.85,.22,.9)
   box(masonry,iron,x,3.58,-10.438,1.03,3.76,.112)
   box(metal,gold,x,3.66,-10.349,.513,.513,.105).rotation.z=pi/4
   for(let j of [-1,1])box(metal,brass,x+.494*j,3.58,-10.336,.058,3.77,.08)
   beam(masonry,ivory,V(x,5.68,-10.89),V(0,7.85,-10.89),.187)
   beam(metal,gold,V(x,5.77,-10.73),V(0,7.94,-10.73),.088)
 }
 roseWindow(0,6.754,-10.55,.951,0)
 pack(masonry,'Slate, sandstone and arch ribs',new T.MeshStandardMaterial({vertexColors:true,roughness:.72}))
 pack(metal,'Gilded eaves',new T.MeshStandardMaterial({vertexColors:true,roughness:.37,metalness:.37}))
 pack(glass,'Lantern glass',lit)
 // A single indexed ribbon batch with pole-fixed roots and split ends.
 const geo=new T.BufferGeometry(),segments=10,vertices=[],indices=[],colors=[]
 for(const [i,f] of cloth.entries()){
   for(let j=0;j<=segments;j++)for(let k=0;k<3;k++){
     const index=vertices.length/3
     vertices.push(f.x,f.y,f.z)
     const color=new T.Color(k===2?0xe6b772:i===6?0xca2343:0x8b1e37)
     color.multiplyScalar(.72+.21*Math.sin(j*1.25+f.phase)+.06*k)
     colors.push(...color.toArray())
     if(j<segments&&k<2)indices.push(index,index+1,index+3,index+1,index+4,index+3)
   }
 }
 const pos=new T.Float32BufferAttribute(vertices,3)
 geo.setIndex(indices);geo.setAttribute('position',pos.setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const flags=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 flags.name='Swallowtail standards';flags.frustumCulled=false;root.add(flags)
 let last=-1
 function update(time,stage){
   if(stage!==last){
     last=stage
     lit.color.setHex([0xfffaff,0xcffbff,0xffbcf1][stage]??0xffffff)
   }
   let n=0
   for(const f of cloth)for(let j=0;j<=segments;j++){
     const t=j/segments
     const gust=.71+.29*Math.sin(time*1.1+f.z*.11)
     const wave=gust*Math.sin(time*3.8+f.phase-t*7)+.16*Math.sin(time*6.2-t*14.3+f.phase*.36)
     for(let k=0;k<3;k++){
       const edge=k===1?Math.max(0,(t-.65)*.73):0
       pos.setXYZ(n++,f.x+f.w*(t-edge),f.y-f.h*(k===0?0:k===1?.79:1)+t*(.14*wave-.16-.17*(1-gust)),f.z+t*(.5*wave+.27))
     }
   }
   pos.needsUpdate=true
 }
 update(0,0)
 return update
}



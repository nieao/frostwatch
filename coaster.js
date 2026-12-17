import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
// The rail, carriages and hanging hands sample one C++ curve.
export function coaster(scene,g,u){
 const root=new T.Group(),tau=Math.PI*2,V=T.Vector3
 scene.add(root)
 const brass=0xf7a951,ink=0x244466,ivory=0xffebac
 const steel=new T.MeshStandardMaterial({roughness:.35,metalness:.29}),bulb=new T.MeshBasicMaterial()
 const cube=new T.BoxGeometry(),round=new RoundedBoxGeometry(1,1,1,2,.14),orb=new T.SphereGeometry(.5,10,7)
 const pose=new T.Object3D(),color=new T.Color(),batches=new Map()
 function part(geo,c,x,y,z,w,h,d,a=0,lit=false,pitch=0){
  const mat=lit?bulb:steel,k=geo.id+'-'+mat.id
  if(!batches.has(k))batches.set(k,{geo,mat,list:[]})
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(pitch,a,0,'YXZ');pose.updateMatrix()
  batches.get(k).list.push([pose.matrix.clone(),c])
 }
 function flush(group){
  for(const {geo,mat,list} of batches.values()){
   const mesh=new T.InstancedMesh(geo,mat,list.length)
   list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.setHex(c))})
   mesh.receiveShadow=mat===steel;group.add(mesh)
  }
  batches.clear()
 }
 g.rail(0);const radius=u[90]
 const rails=[[],[]]
 for(let i=0;i<192;i++){
  const a=i*tau/192,s=Math.sin(a),c=Math.cos(a)
  g.rail(a/.78)
  const y=u[89]+2.06
  for(let n=0;n<2;n++){
   const r=radius+(n?1:-1)*.31
   rails[n].push(new V(s*r,y,c*r))
  }
  if(!(i%2))part(cube,ink,radius*s,y+.03,radius*c,.11,.095,.89,a)
  if(!(i%3))part(orb,i%6?0x7ffffb:ivory,(radius+.43)*s,y+.08,(radius+.43)*c,.125,.125,.125,a,true)
  if(i%16===8){
   const r=radius+1.06
   part(cube,ink,r*s,y/2,r*c,.126,y,.18,a)
   part(cube,ink,(radius+.36)*s,y+.19,(radius+.36)*c,.17,.17,1.62,a)
   part(cube,brass,(radius+.77)*s,y-.19,(radius+.77)*c,.086,.096,1.05,a,false,-.76)
   for(let H of [.24,y-.65,y+.21])part(round,brass,r*s,H,r*c,.28,.17,.31,a)
   part(orb,ivory,r*s,y+.48,r*c,.25,.42,.25,a,true)
   part(round,ink,r*s,.12,r*c,.54,.39,.54,a)
  }
 }
 flush(root)
 for(const points of rails)root.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points,true),256,.056,7,true),new T.MeshStandardMaterial({color:brass,metalness:.32,roughness:.29})))
 // Additive warm pools sit just above the paving, no fullscreen bloom pass.
 const staticParts=root.children.slice()
 const cars=[]
 for(let i=0;i<4;i++){
  const car=new T.Group(),red=[0xe74648,0x18a4ad,0xac53cd,0xef6240][i]
  root.add(car);cars.push(car)
  part(round,red,0,.44,0,1.07,.53,1.31)
  part(round,brass,0,.25,0,1.12,.12,1.35)
  part(round,ink,0,.72,-.19,.83,.14,.8)
  part(round,red,0,.83,-.49,1,.38,.19)
  
  for(let k of [-1,1]){
   part(cube,brass,k*.591,-.265,0,.057,1.02,.058)
   part(round,0xffc855,k*.447,-.77,0,.36,.079,.078)
   part(orb,ivory,k*.275,-.77,0,.091,.091,.091,0,true)
   part(round,ivory,k*.54,.51,0,.05,.09,1.07)
   part(orb,ivory,k*.31,.47,.644,.18,.18,.12,0,true)
   part(round,ink,k*.32,1.204,0,.21,.18,.56)
   part(cube,brass,k*.32,.95,-.22,.07,.52,.08)
   part(orb,0xff6040,k*.32,.47,-.66,.12,.12,.08,0,true)
  }
  if(!i){
   part(orb,brass,0,.72,.4,.67,.49,.53)
   part(orb,0xfff8ce,0,.74,.618,.37,.32,.18,0,true)
  }
  flush(car)
  // The carriage must stay opaque when a support in front of it fades.
  for(const m of car.children)if(m.isMesh)m.material=m.material.clone()
 }
 const lamp=new T.PointLight(0xffb452,22,5.7,1.6)
 lamp.position.set(0,.06,.98);cars[0].add(lamp)
 const gates=[]
 const gmap=document.createElement('canvas');gmap.width=gmap.height=64
 const ctx=gmap.getContext('2d'),gradient=ctx.createRadialGradient(32,32,0,32,32,32)
 gradient.addColorStop(0,'#ffefd9');gradient.addColorStop(.2,'#ffbc6c66');gradient.addColorStop(1,'#ff8a2600')
 ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64)
 const map=new T.CanvasTexture(gmap)
 const glow=new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.55})
 const head=new T.Sprite(glow);head.scale.setScalar(1.18);head.position.set(0,.74,.76);cars[0].add(head)
 const pools=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map,transparent:true,opacity:.4,depthWrite:false,blending:T.AdditiveBlending}),4)
 root.add(pools)
 for(let i=0;i<4;i++){
  const a=i*tau/4,x=Math.sin(a)*5.96,z=Math.cos(a)*5.18
  const l=new T.PointLight(0xffbb76,8,4.6,1.7)
  pose.position.set(x,.118,z);pose.rotation.set(0,0,0);pose.scale.setScalar(3.9);pose.updateMatrix();pools.setMatrixAt(i,pose.matrix);l.position.set(x,1.75,z);root.add(l);gates.push(l)
 }
 return {root,staticParts,update(t,k,tactical){
  if(steel.transparent!==tactical){
   steel.transparent=tactical;steel.opacity=tactical?.66:1;steel.depthWrite=!tactical;steel.needsUpdate=true
   for(const mesh of root.children)if(mesh.geometry?.type==='TubeGeometry'){
    mesh.material.transparent=tactical;mesh.material.opacity=tactical?.52:1;mesh.material.depthWrite=!tactical;mesh.material.needsUpdate=true
   }
  }
  g.rail(t)
  cars.forEach((o,i)=>{const j=88+4*i;o.position.fromArray(u,j);o.position.y+=.77;o.rotation.y=u[j+3]})
  gates.forEach((l,i)=>{l.color.setHex([0xffa454,0x68ecff,0xff60bb][k]);l.intensity=5+1.5*Math.sin(3*t+i)+.45*Math.sin(12*t+i)})
 }}
}

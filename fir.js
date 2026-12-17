import {sprays,winterKeep} from './scenery.js'
import * as T from 'three'
// The bark and shale instances use opaque weathered materials.
export function grove(parent){
 winterKeep(parent)
 const spray=sprays(parent)
 let seed=361,random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const lumps=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({roughness:.86}),650)
 const obj=new T.Object3D(),tint=new T.Color()
 let n=0
 function put(x,y,z,w,h,r,a,s,c){
  obj.position.set(x,y,z);obj.rotation.set(0,a,s,'YXZ');obj.scale.set(w,h,r);obj.updateMatrix()
  lumps.setMatrixAt(n,obj.matrix);lumps.setColorAt(n++,tint.setHex(c).multiplyScalar(.74+random()*.34))
 }
 function spruce(x,z,h){
  put(x,h*.43,z,h*.017,h*.53,h*.018,0,0,0x503a2c)
  for(let k=0;k<63;k++){
   const v=k/63,y=h*(.15+.855*v),radius=(1.-.94*v)*(.16+.103*random())*h
   spray(x,y,z,k*2.4+random()*.3,radius,(random()-.5)*.83,.61+.36*v+.24*random())
  }
 }
 for(let i=0;i<66;i++){
  const a=2.4*i,r=16+random()*10
  const radius=(Math.sin(a)>.5 && Math.cos(a)>.08 && Math.cos(a)<.83)?r+22:r; spruce(radius*Math.cos(a),radius*Math.sin(a),2.1+random()*5.3)
 }
 for(const [x,z,h] of [[-7,4,3],[-7.8,4.3,1.7],[6.6,-3.8,3.7],[7.2,-3.3,2.6],[12,4,3.6],[12.6,4.8,2.4],[-6,-6,4.4]])spruce(x,z,h)
 for(let i=0;i<370;i++){
  const a=random()*6.283,x=7.385+5.55*Math.cos(a),z=7.08+8*Math.sin(a)
  if(Math.abs(x)<5.4&&z<4.7)continue
  const w=.034+.21*random()**3
  put(x,-.055,z,w*1.52,w*.73,w,a,random()-.5,0x655f56)
  if(w>.15)put(x,.03,z,w*1.39,w*.44,w*.86,a,0,0xdae5e8)
 }
 lumps.count=n;lumps.castShadow=lumps.receiveShadow=true;parent.add(lumps)
}


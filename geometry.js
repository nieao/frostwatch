import * as T from 'three'
import {makeWorld} from './festival/world.js'
import {addCrown} from './crown.js'
import fs from 'fs'
async function exportMap(){
 const root=new T.Group(),park=(await makeWorld({},()=>{},{tabletop:true,fortress:true})).scene
 park.scale.setScalar(1/3.25);park.position.z=20/3.25;park.position.y=-.032;root.add(park);addCrown(root)
 const g=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync('core.wasm')),{env:{sine:Math.sin,cosine:Math.cos}}).exports
 const n=g.rampart(),data=new Float32Array(g.memory.buffer,g.data(),18*n)
 const shapes=[new T.BoxGeometry(),new T.SphereGeometry(.5,8,5),new T.CylinderGeometry(.5,.5,1,16),new T.ConeGeometry(.5,1,16),new T.SphereGeometry(.5,6,4),null,new T.DodecahedronGeometry(.5),new T.CylinderGeometry(.325,.5,1,16)]
 for(let i=0;i<data.length;i+=18){
 let s=data[i];if(!shapes[s])continue
 let m=new T.Mesh(shapes[s],new T.MeshStandardMaterial({color:data[i+1],emissive:s===4?0xffaa46:0}))
 m.matrixAutoUpdate=false;m.matrix.fromArray(data,i+2);root.add(m)
 }
 root.updateMatrixWorld(true)
 let grid=Buffer.alloc(144*96*144*4),tri=0
 root.traverse(m=>{
 if(!m.isMesh)return
 let geo=m.geometry,attr=geo.attributes.position,idx=geo.index,mat=m.material
 let a=new T.Vector3(),b=a.clone(),c=a.clone(),p=a.clone(),col=new T.Color()
 function vertex(v,i){v.fromBufferAttribute(attr,idx?idx.getX(i):i).applyMatrix4(m.matrixWorld).multiplyScalar(8).add(new T.Vector3(72,1,72))}
 for(let i=0;i<(idx?.count||attr.count);i+=3){
 vertex(a,i);vertex(b,i+1);vertex(c,i+2)
 if(Math.min(a.y,b.y,c.y)>95||Math.max(a.y,b.y,c.y)<1.6||Math.min(a.x,b.x,c.x)>144||Math.max(a.x,b.x,c.x)<0||Math.min(a.z,b.z,c.z)>144||Math.max(a.z,b.z,c.z)<0)continue
 let steps=Math.min(220,Math.ceil(Math.max(a.distanceTo(b),a.distanceTo(c),b.distanceTo(c))*1.5)+1)
 col.copy(mat.color);if(attr&&geo.attributes.color)col.fromBufferAttribute(geo.attributes.color,idx?idx.getX(i):i)
 b.sub(a);c.sub(a);tri++
 for(let j=0;j<=steps;j++)for(let k=0;k<=steps-j;k++){
 p.copy(a).addScaledVector(b,j/steps).addScaledVector(c,k/steps)
 let x=Math.floor(p.x),y=Math.floor(p.y),z=Math.floor(p.z)
 if(x<0||x>=144||z<0||z>=144||y<1||y>=96)continue
 let q=4*(x+144*(y+96*z))
 grid[q]=Math.min(240,25+col.r*180);grid[q+1]=Math.min(240,25+col.g*180);grid[q+2]=Math.min(240,25+col.b*180);grid[q+3]=mat.emissive?.r>.5?2:1
 }
 }
 })
 fs.writeFileSync('castle.vox',grid);console.log(n,tri)
}
exportMap()

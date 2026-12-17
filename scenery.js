// Wind-swept fir sprays. One procedurally grown needle mask, mipmapped once.
// All distances in defence coordinates. Never touch the simulation RNG.
import * as T from 'three'
function needleMap(){
 let state=87712
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const width=256,height=128,buf=new Uint8Array(width*height*4)
 function dab(x,y,r,col){
  for(let j=Math.max(0,Math.floor(y-r));j<=Math.min(height-1,y+r);j++){
   for(let i=Math.max(0,Math.floor(x-r));i<=Math.min(width-1,x+r);i++){
    if((i-x)**2+(j-y)**2>r*r)continue
    let k=(j*width+i)*4
    buf[k]=col[0];buf[k+1]=col[1];buf[k+2]=col[2];buf[k+3]=255
   }
  }
 }
 function line(x,y,u,v,r,c){
  let n=Math.ceil(Math.hypot(u-x,v-y))
  for(let i=0;i<=n;i++){let t=i/n;dab(x+t*(u-x),y+t*(v-y),r*(1-.41*t),c)}
 }
 line(0,64,248,64,5,[79,63,47])
 for(let s of [-1,1])for(let i=0;i<25;i++){
  let x=4+i*9,dx=15+rand()*29,dy=s*(23+rand()*23)*(1-i/32)
  line(x,64,x+dx,64+dy,2,[32,50,44])
  for(let k=0;k<38;k++){
   let t=rand(),v=64+t*dy,u=x+t*dx
   let lum=rand()*24
   line(u,v,u+3+rand()*13,v+(rand()-.2)*s*17,1.44,[24+lum,53+lum,48+lum])
  }
  for(let k=0;k<18;k++){
   let t=rand()*.86
   const shade=145+rand()*73
   dab(x+dx*t+rand()*7,64+dy*t+(rand()-.5)*8,2.3+rand()*3.6,[shade,shade+12,shade+25])
  }
 }
 const map=new T.DataTexture(buf,width,height)
 map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipMapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true
 return map
}
export function sprays(parent){
 const geometry=new T.BufferGeometry(),xyz=[],uv=[],idx=[]
 for(let i=0;i<=3;i++)for(let j=0;j<=2;j++){
  const u=i/3,v=j-1
  xyz.push(u,-u*.44+u*u*.32-.15*Math.abs(v),v*.34)
  uv.push(u,.5+.5*v)
  const a=i*3+j
  if(i<3&&j<2)idx.push(a,a+1,a+3,a+1,a+4,a+3)
 }
 geometry.setIndex(idx);geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.computeVertexNormals()
 const bough=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({map:needleMap(),alphaTest:.37,side:T.DoubleSide}),5000)
 bough.name='Nordmann fir sprays';bough.count=0
 parent.add(bough)
 const o=new T.Object3D(),tint=new T.Color()
 return (x,y,z,angle,length,roll,brightness)=>{
  o.rotation.set(roll,angle,-.12,'YXZ');o.position.set(x,y,z);o.scale.setScalar(length);o.updateMatrix()
  bough.setMatrixAt(bough.count,o.matrix);bough.setColorAt(bough.count++,tint.setScalar(brightness))
 }
}
// Mount all dressings onto permanent gate masonry and drums, away from
// moving crenels and individual destructible wall stones.
export function winterKeep(parent){
 let state=1668
 const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const basic=new T.MeshLambertMaterial()
 const beam=new T.InstancedMesh(new T.BoxGeometry(),basic,1900)
 const ice=new T.InstancedMesh(new T.ConeGeometry(.5,1,5,1,true),new T.MeshPhongMaterial({color:0xbdd7e2,specular:0xadcde3,shininess:48}),900)
 beam.name='Clockwork tracery and gate straps';ice.name='Eave frost'
 beam.count=ice.count=0;parent.add(beam,ice)
 const pose=new T.Object3D(),tint=new T.Color()
 function box(x,y,z,a,w,h,d,col,roll=0){
  pose.position.set(x,y,z);pose.rotation.set(0,a,roll,'YXZ');pose.scale.set(w,h,d);pose.updateMatrix()
  beam.setMatrixAt(beam.count,pose.matrix);beam.setColorAt(beam.count++,tint.setHex(col))
 }
 function drop(x,y,z,max){
  let l=.028+rnd()**2*max,r=.012+.16*l
  pose.position.set(x,y-.5*l,z);pose.rotation.set(Math.PI,0,(rnd()-.5)*.13);pose.scale.set(r,l,r);pose.updateMatrix()
  ice.setMatrixAt(ice.count++,pose.matrix)
 }
 const iron=0x2c2927,bronze=0x91673c,snow=0xdce7ec
 for(let face=0;face<4;face++){
  const a=face*Math.PI*.5,c=Math.cos(a),s=Math.sin(a),r=face%2?5.15:4.35,w=face%2?4.35:5.15
  function piece(u,y,t,...args){box(c*u+s*(r+t),y,c*(r+t)-s*u,a,...args)}
  // Heavy oak jambs, recessed portcullis ironwork and bolt heads.
  for(let i=-4;i<=4;i++){
   const len=1.05-.014*i*i
   piece(i*.13,.105+.5*len,.269,.117,len,.037,i%3===1?0x563c30:0x44312d)
   for(let y of [.31,.83])piece(i*.13,y,.316,.029,.029,.018,bronze,Math.PI/4)
  }
  for(let y of [.31,.83])piece(0,y,.298,1.2,.069,.02,iron)
  piece(0,.66,.303,.034,1.09,.043,iron)
  for(let dir of [-1,1]){
   let u=dir*2.83
   for(let y of [.89,1.06,1.21])piece(u,y,.46,.202,.021,.164,iron)
   for(let e of [-1,1])piece(u+e*.083,1.05,.53,.016,.33,.018,iron)
   piece(u,1.239,.453,.252,.056,.246,bronze)
   piece(u,1.272,.453,.247,.033,.221,snow)
   for(let i=0;i<7;i++){
    const x=dir*(.079+i*.078)
    piece(x,1.25-.49*Math.max(0,Math.abs(x)-.19),.313,.071,.128,.079,i%3===1?0x847567:0x9e9484,-dir*.51)
   }
  }
  for(let j=0;j<64;j++){
   const u=(rnd()-.5)*(2*w-1.21)
   drop(c*u+s*(r+.272),1.435,c*(r+.272)-s*u,.16)
  }
  const X=w*c+r*s,Z=r*c-w*s
  for(let k=0;k<8;k++){
   const angle=k*Math.PI*.25
   function radial(u,y,d,w,h,t,col,roll){
    box(X+u*Math.cos(angle)+d*Math.sin(angle),y,Z-u*Math.sin(angle)+d*Math.cos(angle),angle,w,h,t,col,roll)
   }
   for(let j of [-1,1])radial(j*.068,1.65,.535,.022,.375,.052,iron)
   radial(0,1.65,.562,.02,.36,.023,bronze)
   radial(0,1.70,.565,.154,.024,.027,iron)
   radial(0,1.472,.535,.206,.035,.085,bronze)
   for(let j=0;j<7;j++){
    const b=angle+j*.111
    drop(X+.643*Math.sin(b),2.136,Z+.643*Math.cos(b),.21)
   }
  }
  for(let j=0;j<12;j++){
   // courses follow the original conical roof and the lower flared brim
   const y=2.19+j*.086
   const radius=Math.max(.695*(3.39-y)/1.26,.715*(2.70-y)/.54)+.004
   const n=Math.max(8,Math.floor(radius*33))
   for(let k=0;k<n;k++){
    const b=(k+.5*(j%2))*Math.PI*2/n
    box(X+Math.sin(b)*radius,y,Z+Math.cos(b)*radius,b,2*radius*Math.tan(Math.PI/n)*.981,.039,.044,rnd()<.13?0xaebbc6:[0x202a34,0x283746,0x38424b,0x354960][k%4])
   }
  }
 }
}

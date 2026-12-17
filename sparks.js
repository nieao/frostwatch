import * as T from 'three'
// Burst positions are in simulation space. Never advance the game RNG.
export function festivalSparks(scene,g){
 const count=420, pool=Array.from({length:count},()=>({end:-1})),geo=new T.BufferGeometry()
 const xyz=new T.BufferAttribute(new Float32Array(3*count),3),rgb=new T.BufferAttribute(new Float32Array(3*count),3)
 geo.setAttribute('position',xyz);geo.setAttribute('color',rgb)
 const mat=new T.ShaderMaterial({vertexColors:true,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
 vertexShader:'varying vec3 tint;void main(){tint=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(230./gl_Position.w,2.,22.);}',
 fragmentShader:'varying vec3 tint;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(tint,(1.-smoothstep(0.,1.,r))*(1.+3.*exp(-r*10.)));}'})
 const mesh=new T.Points(geo,mat);mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh)
 let slot=0,last=-1,wave=0,crashes=0
 const pads=new Int32Array(8),colors=[0xffb340,0xff8740,0x43eaff,0xff5222,0xc795ff]
 function burst(t,x,y,z,hue,wide){
  const c=new T.Color(hue),n=wide?75:30
  for(let i=0;i<n;i++){
   const p=pool[slot++%count],a=i*2.39996,v=i/n,s=(wide?5:2.3)*Math.sqrt(1-v*v)
   Object.assign(p,{x,y,z,c,start:t,end:t+(wide?1.32:.72)*(.7+.3*Math.cos(i*17)),vx:s*Math.cos(a),vz:s*Math.sin(a),vy:(wide?8:4)*v-(wide?3:0)})
  }
 }
 return (t,u,active)=>{
  mesh.visible=false
  if(!active||t<last){last=-1;for(const p of pool)p.end=-1;if(!active)return}
  for(let i=0;i<8;i++){
   const k=24+i*4,level=u[k+2]+10*u[k+3]
   if(last>=0&&level&&level!==pads[i])burst(t,u[k],1.55+g.padY(i),u[k+1],colors[u[k+2]],false)
   pads[i]=level
  }
  if(last>=0&&u[4]===1&&!wave){
   burst(t,-6,5,-3,0xff9831,true);burst(t+.29,6,5,-3,0x63dbff,true)
  }
  if(last>=0&&u[107]>crashes&&u[112]===6)burst(t,u[113],u[114],u[115],0xffb64a,false)
  wave=u[4];crashes=u[107];last=t
  let j=0
  for(const p of pool)if(p.end>t&&p.start<=t){
   const a=t-p.start,b=2.8*(p.end-t)/(p.end-p.start)
   xyz.setXYZ(j,p.x+p.vx*a,p.y+p.vy*a-4*a*a,p.z+p.vz*a)
   rgb.setXYZ(j++,p.c.r*b,p.c.g*b,p.c.b*b)
  }
  if(j){geo.setDrawRange(0,j);xyz.needsUpdate=rgb.needsUpdate=mesh.visible=true}
 }
}

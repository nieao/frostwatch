// One additive draw for both kings in the last wave. No per-frame allocations.
export function specter(T,scene){
 const geo=new T.BufferGeometry(),p=new Float32Array(2*56*3),c=new Float32Array(p.length),r=new Float32Array(p.length/3)
 for(const [name,buf,n] of [['position',p,3],['glow',c,3],['radius',r,1]])geo.setAttribute(name,new T.BufferAttribute(buf,n).setUsage(T.DynamicDrawUsage))
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{px:{value:1}},vertexShader:`
 attribute vec3 glow;attribute float radius;uniform float px;varying vec3 tint;
 void main(){tint=glow;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(radius*px*projectionMatrix[1][1]/gl_Position.w,1.6,180.);}`,
 fragmentShader:`varying vec3 tint;
 void main(){vec2 q=gl_PointCoord*2.-1.;float d=dot(q,q);gl_FragColor=vec4(tint,smoothstep(0.,1.,1.-d)*(.55+exp(-d*23.)));}`})
 const cloud=new T.Points(geo,mat);cloud.frustumCulled=false;cloud.visible=false;cloud.renderOrder=3;scene.add(cloud)
 const {sin,cos}=Math
 let n=0
 function emit(x,y,z,size,a,k){
  const j=n*3;p[j]=x;p[j+1]=y;p[j+2]=z;r[n++]=size
  c[j]=a*(k===0?.68:.08);c[j+1]=a*(k===2?1:k===1?.48:.12);c[j+2]=a*(k===2?.48:1)
 }
 return (targets,time,height)=>{
  n=0
  if(targets)for(const o of targets){
   if(o.kind!==6||n>=112)continue
   const t=time+o.id%13,x=o.x,y=o.y,z=o.z
   const pulse=.77+.22*sin(t*5)+.09*sin(t*9)
   emit(x,y+1.77,z,4.35,pulse*.64,0)
   for(let i=0;i<3;i++){
    const a=2.094*i+t*1.85,X=x+cos(a)*.97,Z=z+sin(a)*.97,Y=y+1.68+.4*sin(2*a+t)
    emit(X,Y,Z,1.52,pulse*.62,i);emit(X,Y,Z,.35,1.34,i)
   }
   for(let i=0;i<49;i++){
    const life=(i*.618+t*(.39+.037*(i%7)))%1,a=i*17+t*1.4+life*2.6,d=.78+.48*sin(i*5+life*3)+.26*life
    emit(x+cos(a)*d,y+.38+life*3.83,z+sin(a)*d,.11+.16*sin(life*3.14),1.18*sin(life*3.14),i%3)
   }
  }
  cloud.visible=n>0
  if(n){mat.uniforms.px.value=height*.5;geo.setDrawRange(0,n);for(const key in geo.attributes)geo.attributes[key].needsUpdate=true}
  return n
 }
}

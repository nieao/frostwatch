// A camera-relative apparition. The impact and the far end of the ribbon
// remain in the simulation's coordinate system as the player orbits.
export function makeGod(T,scene,cam){
 const root=new T.Group()
 root.name='Celestial court'
 scene.add(root)
 const {sin,cos,PI,max,min}=Math, TAU=2*PI
 const V=(...v)=>new T.Vector3(...v)
 const local=new T.Object3D(),aim=V(),ndc=V(),palm=V(),axis=V(),v=V(),mid=V()
 const yAxis=V(0,1,0),paint=new T.Color(),white=0xfff6d9,ink=0x151622,gold=0xffc263,skin=0xd59a75
 const cloth=[0x255387,0x482064,0x922818],fold=[0x152949,0x201633,0x46161e],hair=[0xe6f5ff,0x23203e,0x481b16],light=[0x67efff,0xb997ff,0xff8934]
 const shaders=[]
 const [atlas,folded,down]=[COURT,'gather','strike'].map((src,i)=>{
  if(i&&globalThis.frostBoot){
   const tex=new T.Texture()
   globalThis.frostBoot.get(src).then(data=>{
    const image=new Image()
    image.onload=()=>{tex.image=image;tex.needsUpdate=true}
    image.src=data
   })
   tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
   return tex
  }
  if(i)src=i===1?MUDRA:FALL
  const tex=new T.TextureLoader().load(src)
  tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
  return tex
 })
 const mudra=[[197,181],[565,184],[964,195],[1343,167],[209,504],[570,510],[959,511],[1352,527],[198,871],[590,872],[959,871],[1355,868]]
 const hit=[[119,282],[486,283],[890,290],[1337,279],[133,621],[499,622],[886,619],[1266,621],[105,966],[503,965],[883,964],[1271,963]]
 const bust=new T.PlaneGeometry(4.5,4,56,48)
 const points4=bust.attributes.position
 for(let i=0;i<points4.count;i++){
  const x=points4.getX(i),y=points4.getY(i)
  points4.setZ(i,.23-.092*x*x+.105*Math.exp(-4*(x*x+(y-.93)**2)))
 }
 const vest=new T.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{sheet:{value:atlas},seal:{value:folded},release:{value:down},weights:{value:new T.Vector3()},row:{value:0},base:{value:new T.Vector2()},opacity4:{value:0},shine:{value:0},accent:{value:new T.Color()}},
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 st;uniform sampler2D sheet,seal,release;uniform vec3 weights;uniform float row;uniform vec2 base;uniform float opacity4,shine;uniform vec3 accent;
  void main(){
    vec4 openHand=texture2D(sheet,base+vec2(st.x*.249,.330*st.y));
    vec4 prayer=texture2D(seal,vec2(base.x+st.x*.249,(1024.-row*338.-337.+st.y*335.)/1024.));
    vec4 casting=texture2D(release,vec2(base.x+st.x*.249,(1024.-row*337.-336.+st.y*334.)/1024.));
    vec3 k=weights*vec3(prayer.a,openHand.a,casting.a);
    float aSum=dot(k,vec3(1.));
    vec4 tex=vec4((k.x*prayer.rgb+k.y*openHand.rgb+k.z*casting.rgb)/max(aSum,.001),aSum);
    float mist=smoothstep(.005,.11,st.y)*smoothstep(0.,.065,min(st.x,1.-st.x));
    float a=smoothstep(.045,.94,tex.a)*mist*opacity4;
    if(a<.01)discard;
    vec3 skin=tex.rgb*(.91+.19*st.y)+accent*(.045+shine*.17)*pow(1.-st.y,2.);
    gl_FragColor=vec4(skin,a);
    #include <colorspace_fragment>
  }`})
 const icon=new T.Mesh(bust,vest);icon.renderOrder=12.5;root.add(icon)
 const anchors=[[121,117],[472,130],[918,143],[1360,205],[109,420],[473,424],[864,426],[1241,465],[87,831],[537,827],[866,851],[1267,818]]
 const colors=[0x92cfff,0xffd179,0xff6232,0x74f0bc,0xff8a39,0x5df3af,0x74adff,0x79ffe1,0xffc256,0xc6eaff,0xffeed2,0xd8adff]
 let who=0

 function batch(geometry,count,cloud=false){
  const uniforms={fade:{value:1},time:{value:0}}
  shaders.push(uniforms)
  const material=new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:!cloud,depthTest:true,
   vertexShader:`
   varying vec3 hue,nrm,pt;
   void main(){
    pt=position;
    hue=instanceColor;
    mat3 f=mat3(modelViewMatrix*instanceMatrix);
    nrm=normalize(f*(normal/vec3(dot(f[0],f[0]),dot(f[1],f[1]),dot(f[2],f[2]))));
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
   fragmentShader:`
    uniform float fade,time;
    varying vec3 hue,nrm,pt;
    void main(){
     vec3 n=normalize(nrm);
     float wrap=.46+.54*dot(n,normalize(vec3(-.4,.82,.57)));
     float fres=pow(1.-clamp(n.z,0.,1.),2.6);
     vec3 radiance=hue*(.33+1.08*wrap)+fres*vec3(.43,.52,.65);
     float alpha=fade;
     ${cloud?`
     float curl=sin(5.*pt.y+time*2.4+2.*sin(pt.x*4.+time))*cos(7.*pt.z-time);
     alpha*=smoothstep(.03,.76,n.z)*(.65+.13*curl);
     radiance=(.37+wrap*.72+.09*curl)*hue+vec3(.28,.23,.19)*fres;
     `:`
     radiance+=.41*pow(max(0.,dot(n,normalize(vec3(-.19,.46,.89)))),29.);
     `}
     gl_FragColor=vec4(radiance,alpha);
     #include <colorspace_fragment>
    }`
  })
  const mesh=new T.InstancedMesh(geometry,material,count)
  // Set up instanceColor before the first shader compile.
  mesh.setColorAt(0,paint);mesh.count=0;mesh.frustumCulled=false;mesh.renderOrder=cloud?13:12
  root.add(mesh);return mesh
 }
 const orb=batch(new T.SphereGeometry(1,14,10),138)
 
 const gem=batch(new T.OctahedronGeometry(1),155)
 const hoop=batch(new T.TorusGeometry(1,.018,5,60),18)
 const fog=batch(new T.SphereGeometry(1,12,8),36,true)
 const meshes=[orb,gem,hoop,fog]
 function put(m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,gain=1){
  local.position.set(x,y,z);local.scale.set(w,h,d)
  local.rotation.set(rx,ry,rz,'YXZ');local.updateMatrix()
  m.setMatrixAt(m.count,local.matrix)
  m.setColorAt(m.count++,paint.setHex(c).multiplyScalar(gain))
 }
 function limb(m,c,a,b,width,gain=1){
  mid.copy(a).lerp(b,.5);v.subVectors(b,a)
  local.position.copy(mid);local.scale.set(width,v.length(),width)
  local.quaternion.setFromUnitVectors(yAxis,v.normalize());local.updateMatrix()
  m.setMatrixAt(m.count,local.matrix);m.setColorAt(m.count++,paint.setHex(c).multiplyScalar(gain))
 }
 // Instanced lightning segments use a separate additive pass.
 const arcs=new T.InstancedMesh(new T.CylinderGeometry(.9,1,1,6),new T.MeshBasicMaterial({transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,fog:false}),96)
 arcs.frustumCulled=false;arcs.renderOrder=15;arcs.count=0;root.add(arcs);meshes.push(arcs)
 const buffers=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(240*3),3)
 buffers.setAttribute('position',points)
 const sparks=new T.Points(buffers,new T.ShaderMaterial({
  uniforms:{tint:{value:new T.Color()},alpha:{value:0},diam:{value:4}},
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:'uniform float diam;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=diam*(.54+.46*abs(sin(position.x*36.)));}',
  fragmentShader:'uniform vec3 tint;uniform float alpha;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(tint*2.8,alpha*(1.-smoothstep(0.,1.,d)));}'
 }))
 sparks.renderOrder=16;sparks.frustumCulled=false;root.add(sparks)
 let t=0,k=0,rank=1,side=1,showOnly=false
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
 function clear(){root.visible=false;t=0}
 function cast(element,x=0,y=0,z=0,level=1,preview=false,id=0){
  who=id;vest.uniforms.row.value=Math.floor(who/4);vest.uniforms.base.value.set((384*(who%4)+.7)/1536,(1024-[338,678,1023][Math.floor(who/4)])/1024)
  showOnly=preview
  clear();aim.set(x,y,z);k=max(0,min(2,element|0));rank=max(1,min(3,level|0))
  cam.updateMatrixWorld();side=ndc.copy(aim).project(cam).x>0?-1:1
  root.visible=true;step(0)
 }
 function smooth(a,b){const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
 const tip=V(),prev=V(),next=V(),ray=V()
 function step(dt){
  if(!root.visible)return
  t+=max(0,dt||0)
  if(t>=2.2){clear();return}
  const arrive=smooth(0,.42),exit=smooth(1.64,2.2),lift=smooth(.23,.62),strike=showOnly?0:smooth(.62,.83),ease=smooth(1.05,1.66)
  const fade=smooth(0,.26)*(1-exit),pulse=strike*(1-ease)
  const c=colors[who]
  for(const m of meshes)m.count=0
  for(const u of shaders){u.fade.value=fade;u.time.value=t}
  cam.updateMatrixWorld()
  const proj=cam.projectionMatrix.elements
  const distance=max(cam.near*1.32+.25,min(6,cam.position.distanceTo(aim)*.43))
  const h=(.142+.006*rank)*min(1,cam.aspect*1.27)
  const sx=showOnly?0:side*(cam.aspect<.8?.19:.32),sy=.258+(reduced?0:.47*(1-arrive)+.42*exit)
  root.position.set((sx+proj[8])*distance/proj[0],(sy+proj[9])*distance/proj[5],-distance).applyMatrix4(cam.matrixWorld)
  root.quaternion.copy(cam.quaternion);root.scale.setScalar(h*distance/proj[5]);root.updateMatrixWorld()
  const bob=.047*sin(t*3.5)
  icon.position.set(0,1.72+bob,0)
  vest.uniforms.opacity4.value=fade;vest.uniforms.shine.value=pulse
  vest.uniforms.accent.value.setHex(c)
  // Three painted poses, with only brief exposure overlaps at the cuts.
  const row=vest.uniforms.row.value
  const ready=folded.image&&down.image
  vest.uniforms.seal.value=ready?folded:atlas;vest.uniforms.release.value=ready?down:atlas
  const hold=ready?1-smooth(.32,.405)+smooth(1.68,1.8):0
  const castWeight=ready&&!showOnly?smooth(.556,.651)*(1-smooth(1.43,1.54)):0
  const open=1-hold-castWeight
  vest.uniforms.weights.value.set(hold,open,castWeight)
  const px=(open*(anchors[who][0]%384)+hold*(mudra[who][0]%384)+castWeight*(hit[who][0]%384))/384
  const py=open*(anchors[who][1]-[0,339,679][row])/340+hold*(mudra[who][1]-338*row)/338+castWeight*(hit[who][1]-337*row)/337
  palm.set((px-.5)*4.5,3.72+bob-4*py,.35)
  const width=who===2?1.53:who===1?1.23:1.05
  for(let i=0;i<3;i++){
   let r=width+.1*i+.05*pulse
   put(hoop,i===1?c:gold,0,2.39+bob,-.48,r,r,r,0,0,t,1.12)
  }
  for(let j=0;j<48;j++){
   const a=j*TAU/48+t*.19,r=width+.30
   put(gem,j%3?gold:c,r*sin(a),2.39+bob+r*cos(a),-.49,.022,j%4?.044:.16,.023,0,0,-a,1.85)
  }
  // Six independent radial seals for the six-arm manifestation.
  if(who===2)for(let j=0;j<6;j++){
   const a=TAU*(j+.5)/6+t*.3
   put(hoop,c,2.12*sin(a),1.93+1.75*cos(a),.31,.22,.22,.22,0,0,a,2)
  }
  const radius=(.048+.052*lift+.07*pulse)*(1-.58*hold)
  put(orb,c,palm.x,palm.y,palm.z,radius,radius,radius,0,0,0,3.4)
  put(hoop,white,palm.x,palm.y,palm.z,radius*1.42,radius*1.42,radius*1.42,.63,t*3,0,3)
  for(let i=0;i<25;i++){
   let a=i*2.39996+t*.85,r=.33+1.37*(i%7)/6
   put(fog,i%3?0xc4dae5:c,cos(a)*r,.061+.12*sin(i*3.2+t*4)-.078*r,sin(a)*r*.64,.55+.14*sin(i),.29+.071*sin(t*4+i),.44)
  }
  // Rank controls the number of independently shaped streams.
  tip.copy(aim);root.worldToLocal(tip)
  axis.subVectors(tip,palm)
  const travel=showOnly?0:smooth(.656,.83),energy=travel*(1-smooth(1.03,1.44))
  arcs.material.opacity=energy*.86;arcs.material.color.setHex(c)
  if(energy>.001){
   for(let j=0;j<rank;j++){
    prev.copy(palm)
    for(let i=1;i<=22;i++){
     const u=i/22*travel,a=TAU*j/rank+u*13-t*9
     const wobble=sin(u*PI)*(k===1?.39:.153)*(1+.073*axis.length())
     next.copy(palm).addScaledVector(axis,u)
     next.x+=wobble*(k===1?sin(71*i+j+Math.floor(t*19)):sin(a))
     next.y+=wobble*cos(k===1?i*27+j+Math.floor(t*22):a)
     limb(arcs,j?c:white,prev,next,(.046+.021*rank)*(1+u*.84)*(j?.58:1),j?2:1.7)
     prev.copy(next)
    }
   }
   for(let i=0;i<3;i++){
    let size=(.49+((t*2.64+i/3)%1)*1.45)*(1+.076*axis.length())
    put(hoop,c,tip.x,tip.y,tip.z,size,size,size,.57,0,t,2)
   }
  }
  sparks.material.uniforms.tint.value.setHex(c)
  sparks.material.uniforms.alpha.value=fade
  sparks.material.uniforms.diam.value=4+rank
  for(let i=0;i<240;i++){
   const a=i*2.39996+t*(i%2?2.2:-1.9),u=(i*.618+t*.67)%1
   if(i<112||energy<.01){
    let r=1.45-.45*u+.25*sin(i)
    points.setXYZ(i,r*cos(a),u*3.46,.74*r*sin(a))
   }else{
    const f=u*travel,r=(.12+.34*sin(i*4))*(1+.06*axis.length())
    ray.copy(palm).addScaledVector(axis,f)
    points.setXYZ(i,ray.x+cos(a)*r,ray.y+r*sin(a)+.15*sin(t*21+i),ray.z)
   }
  }
  points.needsUpdate=true
  for(const m of meshes){
   m.visible=m.count>0
   if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  }
 }
 clear()
 return {cast,step,clear}
}

import * as T from 'three'

// Village plots in combat units. Keep the north street set back beyond
// the wave entries, and leave gaps for the orchard and the three rail loops.
const plots=[
 [-14.6,-6.3],[-13.2,-4.4],[-13.1,-1.8],[-13.05,1.45],
 [-14,-12.2],[-13.25,-14.25],[-11.45,-15.25],[-12.8,-16.5],
 [-4,-13.43],[-1.91,-13.36],[2.13,-13.5],[4.21,-13.35],[6.28,-13.15],[8.28,-13.35],[10.1,-13.42],
 [-5.93,-17.6],[-3.83,-17.83],[1.03,-16.25],
 [14.4,-11.3],[15.05,-9.25],[17.1,-8.9],[17.25,-4],[16.48,-1.99],[16.3,.05],
 [-10.83,14.5],[-9.15,15.79],[-8.1,17.71],[1.94,13.48],[2.16,15.45],[4.5,19.4],[6.56,19.89]
]
const old=[[-47,11],[-45,1],[-39,-6],[37,-31],[44,-32]]
const tau=Math.PI*2
export function addBorough(scene){
 const root=new T.Group();root.name='Clockmaker borough';root.position.y=-.032;scene.add(root)
 const timber=0x653e39,honey=0xc07a46,dark=0x392e3b,cream=0xffe1af,brass=0xf4a74c
 const bone=[0xecc297,0xffdaa2,0xe8b7ae,0xd7d1aa,0xf7c799,0xf1d4bf]
 const tile=[0x28486c,0x29706e,0xad4a43,0x4d4766,0x86404e,0x395e79]
 const glow=new T.MeshBasicMaterial()
 const matte=new T.MeshLambertMaterial({emissive:0x110b12})
 const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(.5),spire=new T.ConeGeometry(.5,1,8)
 const drum=new T.CylinderGeometry(.5,.5,1,8),taper=new T.CylinderGeometry(.355,.5,1,10)
 const triangle=new T.Shape().moveTo(-.5,0).lineTo(.5,0).lineTo(0,1).closePath()
 const pediment=new T.ExtrudeGeometry(triangle,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
 const groups=new Map(),local=new T.Object3D(),origin=new T.Object3D(),colour=new T.Color(),rotors=[]
 function site(x,z,yaw=0){
  origin.position.set(x,0,z);origin.rotation.set(0,yaw,0);origin.updateMatrix()
 }
 function part(g,c,x,y,z,w,h,d,a=0,bright=false,roll=0,pitch=0){
  local.position.set(x,y,z);local.scale.set(w,h,d);local.rotation.set(pitch,a,roll,'YXZ');local.updateMatrix()
  const id=g.id*2+Number(bright)
  if(!groups.has(id))groups.set(id,{g,mat:bright?glow:matte,list:[]})
  groups.get(id).list.push([new T.Matrix4().multiplyMatrices(origin.matrix,local.matrix),c])
 }
 const box=(...a)=>part(cube,...a)
 function beam(c,x1,y1,x2,y2,z,r){
  box(c,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),r,r,0,false,Math.atan2(y2-y1,x2-x1))
 }
 function flush(parent,label){
  for(const {g,mat,list} of groups.values()){
   const mesh=new T.InstancedMesh(g,mat,list.length)
   mesh.name=label
   list.forEach(([matrix,tint],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,colour.setHex(tint))})
   mesh.computeBoundingSphere();mesh.receiveShadow=mat===matte
   parent.add(mesh)
  }
  groups.clear()
 }
 function fenestration(x,y,z,w,h,colour,yaw=0){
  const s=Math.sin(yaw),c=Math.cos(yaw)
  box(dark,x,y,z,w+.058,h+.07,.054,yaw)
  box(colour,x+s*.035,y,z+c*.035,w,h,.031,yaw,true)
  box(timber,x+s*.06,y,z+c*.06,.024,h,.023,yaw)
  box(honey,x+s*.063,y+h*.07,z+c*.063,w,.026,.026,yaw)
 }
 function house(i,x,z){
  site(x,z,Math.atan2(-x,-z)+.13*Math.sin(i*12.3))
  const w=1.07+(i%4)*.06,d=1.03+.073*(i%3),h=.92+(i*7%5)*.153
  const rise=w*(.48+.081*(i%3)),e=d*.5,roof=tile[(i+Math.floor(i/5))%tile.length],plaster=bone[i%bone.length]
  const angle=Math.atan2(2*rise,w),span=Math.hypot(w*.5,rise)
  box(0x80747a,0,.065,0,w+.075,.16,d+.045)
  box(plaster,0,h*.5+.06,0,w,h-.1,d)
  part(pediment,cream,0,h-.015,0,w,rise,d)
  for(const sign of [-1,1]){
   const side=sign*w*.5
   box(roof,side*.5,h+rise*.5,0,span+.19,.097,d+.24,0,false,-sign*angle)
   box(dark,side+sign*.071,h-.052,0,.079,.099,d+.28)
   // Painted ridge bands on each roof slope.
   for(const u of [.29,.59,.87])box(0x554251,side*u,h+rise*(1-u)+.068,0,.033,.027,d+.25,0,false,-sign*angle)
   beam(timber,side*1.1,h-rise*.1,0,h+rise,e+.134,.066)
   box(timber,side,h*.5,0,.077,h,d+.047)
   box(plaster,side+sign*.044,h*.5,0,.018,h-.176,d-.11)
   for(const dir of [-1,1]){
    box(timber,side,h*.5,dir*e,.086,h+.04,.086)
    box(timber,side*.56,h*.5,dir*e,.064,h,.059)
   }
   box(honey,side+sign*.052,h*.65,0,.042,.061,d)
   fenestration(side+sign*.056,h*.42,0,.266,.31,0xffd582,sign*Math.PI/2)
   fenestration(side*.67,h*.64,e+.02,.188,.246,i%4?0xffd482:0xffaf62)
   beam(timber,side*.39,h+.01,side*.4,h+rise*.55,e+.033,.045)
   beam(timber,side*.08,h+.035,side*.46,h+rise*.47,e+.045,.045)
  }
  for(const y of [.14,h*.41,h-.04])box(timber,0,y,0,w+.086,.059,d+.086)
  box(dark,0,h+rise+.058,0,.101,.09,d+.34)
  box(timber,0,h+rise*.44,e+.022,.063,rise*.94,.06)
  box(timber,0,.415,e+.025,.322,.67,.064)
  box(honey,0,.412,e+.073,.226,.564,.038)
  part(gem,brass,.069,.409,e+.113,.058,.055,.055)
  box(0x7c655b,0,.081,e+.143,.43,.161,.26)
  // The flue passes through the sloped roof and has a terracotta lip.
  const ax=i%2?w*.282:-w*.282
  box(0xb56d54,ax,h+rise*.78,-.18,.188,rise*.91,.193)
  box(0x753d39,ax,h+rise*1.23,-.18,.252,.088,.237)
  box(dark,ax,h+rise*1.23+.046,-.18,.143,.016,.135)
  if(h>1.19){
   for(let k=0;k<5;k++)box(k%2?cream:roof,(k-2)*.132,.938,e+.196,.132,.058,.362,0,false,0,.28)
   box(timber,0,.851,e+.353,.69,.072,.072)
  }
 }
 plots.forEach(([x,z],i)=>house(i,x,z))
 // Dress the five approach-side cottage footprints, preserving the
 // original mesh and the open carriageway under the central roller coaster.
 old.forEach(([x,z],i)=>{
  site(x/3.25,(z+20)/3.25)
  const paint=tile[(i+1)%6],angle=Math.atan2(2.23,2.75)
  for(const sign of [-1,1]){
   box(paint,sign*.423,1.378,0,1.185,.052,1.511,0,false,-sign*angle)
   box(dark,sign*.828,1.038,0,.089,.088,1.525)
   for(const u of [-.621,0,.621])box(timber,sign*.742,.535,u,.065,1.062,.076)
   for(const y of [.127,.83])box(honey,sign*.745,y,0,.072,.056,1.28)
   fenestration(sign*.758,.558,.282,.205,.312,0xffcd79,sign*Math.PI/2)
   beam(cream,sign*.864,1.025,0,1.758,.767,.048)
   beam(cream,sign*.864,1.025,0,1.758,-.767,.048)
   box(0xbf9654,sign*.382,1.454,0,.047,.069,1.548,0,false,-sign*angle)
  }
  box(brass,0,1.758,0,.083,.067,1.586)
  box(timber,0,1.353,.73,.057,.752,.071)
  box(dark,1.59/3.25,1.57,-.28,.196,.074,.201)
 })
 function field(x,z,w,d,a){
  site(x,z,a)
  box(0x8d6042,0,.041,0,w,.078,d)
  for(let j=0;j<9;j++){
   const v=(j-4)*d/9
   box(j%3?0xbba353:0x8c973c,0,.115,v,w-.18,.105,d/12)
   for(let k=0;k<8;k++){
    const c=[0xd9bd58,0xc99248,0x97b556,0xe2cd78][(k+j)%4]
    part(gem,c,(k-3.5)*(w-.24)/8,.199,v,.32,.33+.097*Math.sin(k*3+j),.245)
   }
  }
  for(const s of [-1,1]){
   for(let i=-3;i<=3;i++)box(timber,w*i/6,.202,s*d*.5,.066,.425,.065)
   for(const y of [.16,.308])box(honey,0,y,s*d*.5,w,.053,.038)
  }
 }
 field(4.23,-19.52,3.42,2.14,.09)
 field(-19.83,-1.84,2.66,1.84,-.13)
 function market(x,z,yaw,tint){
  site(x,z,yaw)
  box(timber,0,.22,0,1.2,.44,.64)
  box(honey,0,.45,0,1.31,.089,.75)
  for(let j=-3;j<=3;j++){
   const c=j%2?cream:tint,u=j*.202
   for(const dir of [-1,1])box(c,u,1.043,dir*.217,.204,.054,.538,0,false,0,dir*.48)
   box(c,u,.867,.447,.202,.166,.049)
   for(let k=-1;k<=1;k++)part(gem,k?0xe77639:0x91aa53,u,.563,k*.192,.192,.19,.21)
  }
  for(const s of [-1,1])for(const q of [-1,1])box(timber,s*.56,.536,q*.26,.067,1.084,.068)
 }
 market(-4.1,-15.75,.11,0xd45b53)
 market(3.29,-15.04,-.14,0x4a9b97)
 market(5.01,-15.13,.04,0xd98d41)
 market(-12.8,18,Math.PI-.13,0xb54658)
 market(16.72,-6.16,-1.53,0x428ca0)
 function mill(x,z,yaw,scale){
  site(x,z,yaw)
  part(taper,cream,0,1.48*scale,0,1.83*scale,2.99*scale,1.83*scale)
  for(const y of [.24,1.5,2.77]){
   const r=(2-.179*y)*scale
   part(drum,timber,0,y*scale,0,r,.113*scale,r)
  }
  part(spire,0x8e413b,0,3.38*scale,0,1.86*scale,.94*scale,1.86*scale)
  part(gem,brass,0,3.93*scale,0,.224*scale,.28*scale,.224*scale)
  for(let i=0;i<8;i++){
   const a=i*tau/8,s=Math.sin(a),c=Math.cos(a)
   box(timber,.725*s*scale,1.95*scale,.725*c*scale,.067,1.51*scale,.062,a)
   box(0xffca62,.77*s*scale,1.1*scale,.77*c*scale,.183,.287*scale,.074,a,true)
  }
  box(timber,0,.42*scale,.854*scale,.42,.842*scale,.131)
  box(honey,0,.39*scale,.942*scale,.318,.734*scale,.087)
  const rotor=new T.Group()
  rotor.position.set(x+1.046*scale*Math.sin(yaw),2.43*scale,z+1.046*scale*Math.cos(yaw))
  rotor.rotation.order='YXZ';rotor.rotation.y=yaw;rotor.scale.setScalar(scale)
  root.add(rotor);rotors.push(rotor)
 }
 mill(9.19,-16.8,-.425,1)
 mill(-19.64,2.14,1.65,.86)
 flush(root,'Market lanes')
 site(0,0)
 for(const rotor of rotors){
  for(let j=0;j<4;j++){
   const a=j*tau/4
   function vane(c,x,y,z,w,h,d){box(c,x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z,w,h,d,0,false,a)}
   vane(timber,0,.984,0,.085,2.08,.101)
   vane(cream,.209,1.37,-.046,.346,1.228,.062)
   for(let i=0;i<6;i++)vane(i%5?0xdbb370:0xb85641,.205,.801+i*.236,.002,.423,.048,.055)
   vane(honey,.393,1.369,.003,.044,1.23,.053)
  }
  box(brass,0,0,.062,.33,.33,.233,0,false,.7854)
  flush(rotor,'Windmill sails')
 }
 const tick=(seconds,stage)=>{
  const t=seconds*.532+.128*Math.sin(.44*seconds)
  rotors[0].rotation.z=t;rotors[1].rotation.z=.53+t*1.13
  glow.color.setHex([0xffdba3,0xefd2b2,0xffc773][stage]??0xffdba3)
 }
 tick.root=root;tick(0,0)
 return tick
}




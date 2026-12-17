import {front,chime} from './front.js'
import {conductor} from './score.js'
import {installGameplay} from './gameplay.js'
import {reflectionStats} from './winter.js'
import {grove} from './fir.js'
import {dressWinter,reflection,toggleGI} from './winter.js'
import {show41} from './show41.js'
import {squad41} from './squad41.js'
import {sound40} from './sound40.js'
import {rites} from './rites38.js'
import {pointOnMap,muster} from './muster.js'
import {stonework} from './masonry36.js'
import {addWeather} from './weather36.js'
import {addBustle} from './bustle.js'
import {detailController,budget} from './balance35.js'
import {festivalSparks} from './sparks.js'
import {addBorough} from './borough.js'
import {addCrown} from './crown.js'
import {magicHour} from './seasons.js'
import {lightPass} from './light34.js'
import {filmRig} from './director.js'
import {freeView} from './free.js'
import {addNature} from './nature.js'
import {coaster} from './coaster.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),root=document.querySelector('main')
const g=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob(WASM),c=>c.charCodeAt(0))),{env:{sine:Math.sin,cosine:Math.cos}}).exports
const buf=new Float32Array(g.memory.buffer,g.data(),180000),h=new Float32Array(g.memory.buffer,g.stats(),32)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.1,140),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
scene.fog=new T.FogExp2(0x56558e,.024)
const sky=new T.Mesh(new T.SphereGeometry(95,36,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;void main(){vec3 d=normalize(v);float y=max(0.,d.y);vec3 col=mix(vec3(.99,.56,.48),vec3(.31,.26,.59),smoothstep(-.13,.16,d.y));col=mix(col,vec3(.035,.055,.21),smoothstep(.06,.52,y));float m=distance(d,normalize(vec3(.36,.32,-1.)));col+=vec3(1.,.82,.49)*(.96-smoothstep(.062,.064,m)*.96+.35*exp(-8.*m));vec2 p=d.xy*175.;float n=fract(sin(dot(floor(p),vec2(34.3,77.8)))*3981.);col+=step(.984,n)*(1.-smoothstep(.0,.2,length(fract(p)-.5)));gl_FragColor=vec4(col,1.);}`}))
scene.add(sky)
scene.add(new T.HemisphereLight(0xd4d9ff,0xffacc3,1.39))
let key=new T.DirectionalLight(0xffd3ad,2.06);key.position.set(-12,18,9);key.castShadow=true;Object.assign(key.shadow.camera,{left:-18,right:18,top:22,bottom:-18,far:65});key.shadow.mapSize.set(3072,3072);key.shadow.normalBias=.025;key.shadow.bias=-.00025;scene.add(key)
let rim=new T.DirectionalLight(0x7bbfff,3.1);rim.position.set(4,6,-12);scene.add(rim)
for(let x of [-2.7,2.7]){let light=new T.PointLight(0xff993d,39,7);light.position.set(x,2.5,-5.9);scene.add(light)}
let light=new T.PointLight(0xffc869,10,4);scene.add(light)
const geo=[new T.BoxGeometry(),new T.SphereGeometry(.5,16,12),new T.CylinderGeometry(.5,.5,1,16),new T.ConeGeometry(.5,1,16),new T.SphereGeometry(.5,8,5),new T.CircleGeometry(.5,20).rotateX(-Math.PI/2),new T.DodecahedronGeometry(.5),new T.CylinderGeometry(.325,.5,1,16),new T.RingGeometry(.477,.5,48).rotateX(-Math.PI/2)]
const flat=new T.MeshBasicMaterial(),shadow=new T.MeshBasicMaterial({transparent:true,opacity:.47,depthWrite:false}),lit=new T.MeshStandardMaterial({roughness:.64,metalness:.08})
// World-space stone grain, warm lamp pools and fine seams on masonry.
const masonry=lit.clone()
masonry.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 worldP;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nworldP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;')
 s.fragmentShader='varying vec3 worldP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 wp=worldP;vec2 uv=wp.xz+wp.y*vec2(.463,.739);
 vec3 rn=fract(vec3(uv.xyx)*vec3(31.354,38.967,9.163));
 rn+=dot(rn,rn.yzx+19.31);
 float fleck=fract((rn.x+rn.y)*rn.z);
 float grain=sin(uv.x*7.2+sin(uv.y*4.9))*cos(uv.y*5.6);
 float falloff=1.-smoothstep(4.,16.,distance(cameraPosition,wp));
 diffuseColor.rgb*=1.+(.12*(fleck-.5)+grain*.032)*falloff;
 if(wp.y<.13){
   vec2 d=vec2(abs(wp.x)-10.42,mod(wp.z+7.65,3.8)-1.9);
   float lamp=exp(-.45*dot(d,d));
   diffuseColor.rgb*=.78+.18*cos(wp.x*.32)+vec3(.78,.27,.05)*lamp;
 }else if(wp.y>.2&&wp.z< -7.27&&wp.y<5.4&&wp.x*wp.x>11.){
   float row=wp.y*3.9;
   vec2 brick=fract(vec2(wp.x*1.38+.5*mod(floor(row),2.),row));
   float mortar=min(.3*min(brick.x,1.-brick.x),min(brick.y,1.-brick.y));
   diffuseColor.rgb*=.83+.17*smoothstep(.0,.04,mortar);
 }`)
}
const rounded=new RoundedBoxGeometry(1,1,1,1,.09)
const chooseDetail=detailController(geo,rounded), adapt=budget()
const silk=lit.clone();silk.roughness=.47;silk.metalness=.11


const color=new T.Color(),mat=new T.Matrix4()
function upload(list,n,src=buf){
 let counts=Array(9).fill(0)
 for(let i=0;i<n*18;i+=18)counts[src[i]]++
 for(let k=0;k<9;k++){
 let mesh=list[k];if(!mesh||mesh.instanceMatrix.count<counts[k]){
 if(mesh){scene.remove(mesh);mesh.dispose()}
 mesh=list[k]=new T.InstancedMesh(list!==fixed&&k===0?rounded:geo[k],k===5?shadow:k===4||k===8?flat:list===fixed?masonry:silk,Math.max(1,counts[k]*(list===fixed?1:2)))
 mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.castShadow=list!==moving&&k!==4;scene.add(mesh)
 }mesh.count=0}
 for(let i=0;i<n*18;i+=18){if(src!==buf&&(src[i+1]===0x15182e||src[i+1]===0xff6d5b))continue;let m=list[src[i]],j=m.count++;m.setMatrixAt(j,mat.fromArray(src,i+2));m.setColorAt(j,color.setHex(src[i+1]))}
 for(let m of list)if(m.count){m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true}
}
const walls=[],fixed=[],moving=[],parts=g.build();upload(fixed,parts);renderer.shadowMap.needsUpdate=true
const glow=document.createElement('canvas');glow.width=glow.height=64;const ctx=glow.getContext('2d'),grad=ctx.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'#ffeda3');grad.addColorStop(.24,'#ff942851');grad.addColorStop(1,'#ff782000');ctx.fillStyle=grad;ctx.fillRect(0,0,64,64)
let dots=[];for(let i=0;i<parts*18;i+=18)if(buf[i]==4)dots.push(...buf.subarray(i+14,i+17))
let gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(dots,3));const halos=new T.Points(gg,new T.PointsMaterial({map:new T.CanvasTexture(glow),size:2.8,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));scene.add(halos)
let mode=0,quality=1,w,H,portrait=false,t=0,keys={},stickX=0,stickZ=0,buttons=0,hand=null,distant=false
import {makeWorld} from './festival/world.js'
import {addHorizon} from './horizon.js'
let surroundings,spinPark=()=>{},tourAngle=0,viewType=0,train,breeze,relocate=false,currentPitch=1.23,currentDist=33,landscapeShown=false,loading=null
const tide={value:0}
function refinePark(root){
 root.traverse(obj=>{
   if(!obj.isMesh)return
   const m=obj.material
   if(!m||!m.emissive)return
   if(m.color.getHex()===0x6795bb){
     m.color.setHex(0x217b99);m.metalness=.03;m.normalScale.set(.045,.05);m.roughness=.62
     m.onBeforeCompile=s=>{
      s.uniforms.vTime=tide
      s.vertexShader='varying vec3 pond;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npond=position;')
      s.fragmentShader='uniform float vTime;varying vec3 pond;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=(pond.xz-vec2(24.,3.))/vec2(18.,26.);
      vec2 q=pond.xz;
      q+=.43*vec2(sin(q.y*.8+.3*vTime)+cos(q.x*.6),cos(q.x*.69-vTime*.35)+sin(q.y*1.05));
      float wave=sin(q.y*2.1+sin(q.x*.73+vTime)+.74*vTime)*cos(.91*q.x-vTime*.3)+.72*sin(q.x*1.17+q.y*2.43-vTime*.81);
      wave+=.32*sin(q.x*2.4+q.y*4.5+vTime*.67);
      float edge=smoothstep(.67,1.01,length(p)+.028*wave);
      diffuseColor.rgb=mix(vec3(.013,.123,.238),vec3(.14,.56,.62),edge);
      diffuseColor.rgb+=.012*wave+vec3(.18,.24,.25)*smoothstep(1.38,1.84,wave);
      `)
     }
   }
 })
}
const radar=[],markPoint=new T.Vector3()
function enemyMarkers(){
 if(!defense||mode!==1||tracking)return
 const n=g.enemyData(),data=new Float32Array(g.memory.buffer,n,1+36*5)
 let used=0
 for(let i=0;i<data[0];i++){
   const j=1+i*4,x=data[j],z=data[j+1],kind=data[j+2]
   let cross=x*Math.cos(tourAngle)-z*Math.sin(tourAngle),along=x*Math.sin(tourAngle)+z*Math.cos(tourAngle)
   const rear=along<0&&Math.abs(cross)<=4&&-along<=(viewType===1?9:viewType===2?3.4:5.6)&&data[145+i]<3.1
   if(!rear&&kind!==6&&!(data[j+3]<.999&&currentDist>23))continue
   if(!radar[used]){
     let mark=document.createElement('span');mark.className='rear';$('tower').append(mark);radar.push(mark)
   }
   let el=radar[used++],p=markPoint.set(x,data[145+i],z).project(cam)
   const cls=rear?'rear':kind===6?'rear hp king':'rear hp'
   if(el.className!==cls)el.className=cls
   if(!rear)el.style.setProperty('--life',Math.round(100*data[j+3])+'%')
   el.hidden=Math.abs(p.z)>1||Math.abs(p.x)>1||Math.abs(p.y)>1;const label=rear?'·巡甲快霜医王'[kind]:'';if(el.textContent!==label)el.textContent=label
   el.style.transform='translate('+((p.x+1)*w/2-10)+'px,'+((1-p.y)*H/2-10)+'px)'
 }
 for(let k=used;k<radar.length;k++)radar[k].hidden=true
}

const borough=new T.Group(),regalia=new T.Group(),drawPark=lightPass(renderer)
let changeWeather,turnMill,flutter,streetLife
const air=new T.Group();scene.add(air);air.visible=false
let stone,weather
const people=new T.Group();scene.add(people);people.visible=false
scene.add(regalia,borough);regalia.visible=borough.visible=false
const sparks=festivalSparks(scene,g)
const postcard=new T.Group()
postcard.scale.setScalar(1/3.25)
postcard.position.set(0,-.032,20/3.25)
scene.add(postcard);postcard.visible=false
// A camera-centred sky keeps a horizon behind the near-ground action shots.
const dusk=new T.Mesh(sky.geometry,new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{night:{value:new T.Color()},tick:{value:0}},
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform vec3 night;uniform float tick;
 float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);}
 float cloudNoise(vec2 p){vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 n=normalize(v);
 float up=max(n.y,0.);
 vec3 solar=normalize(vec3(-11.,8.,-18.));
 float sd=length(n-solar);
 vec2 coord=n.xz/(.21+up);
 float haze=sin(coord.x*3.+sin(coord.y*2.))*.23+sin(coord.y*5.+coord.x*.7+tick*.025)*.1;
 vec3 c=mix(vec3(.36,.44,.56),vec3(.034,.086,.16),smoothstep(.0,.76,up+haze*.22));
 vec2 cu=coord*2.7+tick*.009;
 float cum=.52*cloudNoise(cu)+.26*cloudNoise(cu*2.15)+.13*cloudNoise(cu*4.4)+.06*cloudNoise(cu*9.)+.03*cloudNoise(cu*21.);
 c=mix(c,vec3(.076,.106,.15),smoothstep(.24,.79,cum));
 c+=vec3(1.,.53,.19)*(.53*exp(-sd*4.)+3.1*exp(-sd*14.)+14.*(1.-smoothstep(.019,.022,sd)));
  gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
}))
scene.add(dusk);dusk.visible=false
const ambient=scene.children.find(s=>s.isHemisphereLight)
async function preparePark(){
 if(!loading)loading=makeWorld(PARKTEXTURES,(n,total)=>window.frostBoot.texture(n,total),{tabletop:true,fortress:true}).then(world=>{
   surroundings=world
   const root=world.scene
   refinePark(root);spinPark=addHorizon(root)
   upload(walls,g.rampart());stone=stonework(walls[0]);weather=addWeather(air);breeze=addNature(root);train=coaster(scene,g,u);postcard.add(root)
   grove(borough);streetLife=addBustle(people);turnMill=addBorough(borough);flutter=addCrown(regalia);changeWeather=magicHour(root)
   for(const group of [borough,regalia,root])group.traverse(o=>{
    if(o.isMesh&&(o.material.isMeshStandardMaterial||o.material.isMeshLambertMaterial)&&o.material.color.getHex()!==0x217b99&&o.material.color.getHex()!==0x739266){
     o.castShadow=true;o.receiveShadow=true
    }
   })
   film.dress(borough,false,true);film.dress(regalia);film.dress(root,false,true);train.staticParts.forEach(m=>film.dress(m,true));walls.forEach(m=>film.dress(m));dressWinter({traverse:f=>f({material:silk})},true);dressWinter(scene)
   renderer.shadowMap.needsUpdate=true;dirty=true
 })
 return loading
}
function setLandscape(enabled){
 if(landscapeShown===enabled)return
 landscapeShown=enabled
 for(const m of walls)m.visible=enabled
 air.visible=people.visible=regalia.visible=borough.visible=dusk.visible=enabled;postcard.visible=enabled;if(train)train.root.visible=enabled
 for(const i of fixed)i.visible=!enabled
 halos.visible=!enabled
 ambient.intensity=enabled?.64:1.39
 key.position.set(...(enabled?[-11,8,-18]:[-12,18,9]))
 const ext=enabled?25:18
 Object.assign(key.shadow.camera,{left:-ext,right:ext,bottom:-ext,top:enabled?ext:22})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.normalBias=enabled?.043:.025;key.shadow.bias=enabled?-.00038:-.00025
 key.shadow.radius=enabled?2:1
 if(!enabled){key.intensity=2.06;rim.intensity=3.1;ambient.color.setHex(0xd4d9ff);ambient.groundColor.setHex(0xffacc3)}
 for(let i of scene.children)if(i.isPointLight&&i!==light&&i.distance!==8)i.visible=!enabled
 renderer.shadowMap.needsUpdate=true
}
function aim(){
 cam.near=.1
 const preview=mode===7,wide=H<=440&&w/H>=1.7
 const tilt=currentPitch=preview?.167:free.pitch??(viewType===1?.83:viewType===2?1.54:1.065)
 let az=tourAngle
 const factor=Math.max(1,(portrait&&viewType!==1?.916:1.04)/cam.aspect)
 const dist=currentDist=preview?22*Math.max(1,.70/cam.aspect):(viewType===1?(portrait?36:42):wide?31:portrait?30:33)*factor*free.zoom
 cam.position.set(Math.sin(az)*dist*Math.cos(tilt),dist*Math.sin(tilt),Math.cos(az)*dist*Math.cos(tilt))
 if(!preview){cam.position.x+=free.x;cam.position.z+=free.z}
 const rise=defense&&swarm&&!preview?2.25:0;cam.position.y+=rise;cam.lookAt(preview?0:free.x,preview?2.8:rise,preview?0:free.z)
 if(preview&&shore){
 cam.position.set(8.5+.65*Math.sin(t*.18),.83,12.15);cam.lookAt(1.6,2.,1.8)
 }
 cam.fov=preview?(shore?58:42):49
 cam.setViewOffset(w,H,preview?(portrait?0:shore?-w*.10:-w*.17):wide?w*.054:0,preview?(portrait?H*.20:0):wide?0:portrait?H*.022:H*.036,w,H)
 scene.fog=new T.Fog(scene.background,dist+6,dist+33)
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
const chaseQ=new T.Quaternion(),chaseP=new T.Vector3(),startPos=new T.Vector3(),startQ=new T.Quaternion()
let convoy39=false,tracking=false,chaseTime=-10,chaseDelay=0
function track(on){
 if(on)goods.cancel()
 convoy39=false
 if(on)divine.cancel()
 closeDraft()
 endShow();tracking=on;chaseTime=u[87];chaseDelay=0
 $('tower').classList.toggle('tracking',on)
 $('follow').classList.toggle('active',on)
 $('follow').textContent=on?'下车':'跟车'
 if(on&&u[10]>=0)order(4)
}
$('follow').onclick=()=>{if(film.active){track(true);aim()}else if(tracking)recenter();else track(true)}
function chase(){
 if(swarm){
  const a=u[320]*.39-.78-.10,s=Math.sin(a),c=Math.cos(a)
  const dist=Math.max(11.3,8.9/cam.aspect),r=9.15+dist
  cam.position.set(r*s+2.4*c,6.82+dist*.09,r*c-2.4*s)
  cam.lookAt(8.5*s,3.92+.55*Math.sin(2*a+.45),8.5*c)
  if(convoy39&&u[320]<2.1){
    const q=u[320]/2.1,w=q*q*(3-2*q)
    cam.position.lerpVectors(startPos,cam.position,w);cam.quaternion.slerpQuaternions(startQ,chaseQ.copy(cam.quaternion),w)
   }
   cam.near=.18;cam.fov=50;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  scene.fog.near=r+1;scene.fog.far=r+28
  if(convoy39&&u[320]>9.65){
   const q=Math.min(1,(u[320]-9.65)/2),blend=q*q*(3-2*q)
   chaseP.copy(cam.position);chaseQ.copy(cam.quaternion)
   free.reset();tourAngle=viewType=0;aim()
   cam.position.lerp(chaseP,1-blend);cam.quaternion.slerp(chaseQ,1-blend);cam.updateMatrixWorld()
  }
  chaseTime=u[87];return
 }
 const elapsed=Math.max(0,u[87]-chaseTime);chaseTime=u[87]
 chaseDelay=T.MathUtils.damp(chaseDelay,u[111]>.5?.61:.04,u[111]>.5?2.1:1.3,elapsed)
 const a=u[87]*.78-.255-chaseDelay,s=Math.sin(a),c=Math.cos(a),radius=9.15+Math.max(7.9,6.4/cam.aspect)
 cam.position.set(radius*s+2*c,5.34+.24*Math.cos(a*2)+chaseDelay*1.7,radius*c-2*s)
 const lookY=2.94+.43*Math.sin(2*a+.45)-.85*chaseDelay
 cam.near=Math.min(radius-9.85,(cam.position.y-.22)/(.54+(cam.position.y-lookY)/(radius-8.65)))
 cam.lookAt(8.65*s,lookY,8.65*c)
 cam.fov=51;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 scene.fog.near=radius+1;scene.fog.far=radius+30
}
function orbitBy(d){closeDraft();if(tracking)track(false);tourAngle+=d;aim();layoutPads();dirty=true}
$('orbitLeft').onclick=()=>orbitBy(-Math.PI/2)
$('orbitRight').onclick=()=>orbitBy(Math.PI/2)
$('lens').onclick=()=>{
 free.reset();viewType=(viewType+1)%3
 $('lens').textContent=['全景','俯视','战术'][viewType]
 orbitBy(0)
}
const draft=muster($('tower'),purchase,()=>order(4))
function closeDraft(){
 if(!draft.point)return
 draft.hide();g.defenseStep(0,4);lastLayout=''
}
function propose(p){
 team.close()
 calling=relocate=false;sellUntil=-1;tdUntil=0
 g.defenseStep(0,p.slot?10+p.i:4);draft.open(p);lastLayout='';towerHUD();tone(360,630,.08)
}
function purchase(code,random=false){
 const p=draft.point
 if(!p||mode!==1||!defense)return
 const ok=g.place37(code<=3?(random?-41:-40):p.i,p.x,p.z,p.h,code)
 if(ok!==1){
  draft.error(({'-3':'守卫已满 8 位','-4':'金币不足，击退敌人可获得金币','-5':'位置太挤，点另一处部署','-6':'已有 8 座塔，可在休整时搬迁'})[ok]||'请选择战区内的空地或城墙')
  draft.sync(u,cam,w,H);tone(190,110,.12);return
 }
 draft.hide();lastLayout='';if(code>=21)team.reveal(p.i)
 say((code<4?['','盾卫','熊卫','兔卫'][code]+'就位':towerNames[code-20]+'已建成')+(p.h>2?' · 内堡':p.h?' · 城墙':Math.abs(p.x)<5.15&&Math.abs(p.z)<4.35?' · 内院':' · 外场'))
 tone(350,780,.18);towerHUD()
}
function pickGround(e){
 if(tracking&&!divine.aiming){recenter();return}
 const rect=canvas.getBoundingClientRect()
 ray.setFromCamera({x:2*(e.clientX-rect.left)/w-1,y:1-2*(e.clientY-rect.top)/H},cam)
 const p=pointOnMap(ray.ray)
 if(goods.aiming&&goods.tap(e.clientX-rect.left,e.clientY-rect.top,w,H,p))return
 if(divine.tap(e.clientX-rect.left,e.clientY-rect.top,w,H,p))return
 if(team.open){team.close();return}
 if(!relocate){const built=team.pick(e.clientX-rect.left,e.clientY-rect.top,w,H);if(built>=0){order(10+built);return}}
 if(!p){closeDraft();say('请点内堡、城墙或战区空地');return}
 if(relocate&&u[11]){
  if(g.place37(u[10],p.x,p.z,p.h,0)!==1){say('此处不能搬迁，请换个位置');return}
  relocate=false;order(4);say('搬迁完成 · 等级保留');return
 }
 let i=-1,best=Infinity
 for(let j=0;j<8;j++){
  const d=Math.hypot(p.x-u[24+j*4],p.z-u[25+j*4])
  if(u[26+j*4]){if(Math.abs(g.padY(j)-p.h)<.01&&d<.89){order(10+j);return}}
  else if(d<best){i=j;best=d}
 }
 propose({...p,i})
}
const free=freeView(canvas,()=>defense&&mode===1&&!show.playing,orbitBy,pickGround,()=>[tourAngle,currentPitch,currentDist])
function returnFromTown(){if(!tracking&&Math.max(Math.abs(free.x),Math.abs(free.z))>13)recenter()}
function recenter(){free.reset();tourAngle=viewType=0;$('lens').textContent='全景';orbitBy(0)}
$('centerCam').onclick=recenter
function bearing(){
 if(!defense||mode!==1)return
 for(let i=0;i<4;i++){
  const a=i*Math.PI/2
  const p=new T.Vector3(Math.sin(a)*11.72,.75,Math.cos(a)*11.72).project(cam)
  const b=$('bearing'+i)
  if(p.y<-.57&&!portrait&&!(H<=440&&cam.aspect>=1.7)&&Math.abs(p.x)<.37)p.x= p.x<0?-.38:.38
  b.style.left=Math.max(20,Math.min(w-20,(p.x+1)*w/2))+'px'
  b.style.top=Math.max(23,Math.min(H-22,(1-p.y)*H/2))+'px'
  b.textContent='南东北西'[i]+' '+u[70+i]
  b.classList.toggle('safe',u[70+i]===0)
 }
}


let dirty=true;function resize(){dirty=true;
 let rect=canvas.getBoundingClientRect();w=rect.width;H=rect.height;portrait=w/H<.8
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2050000/(w*H)))*quality);renderer.setSize(w,H,false);cam.near=.1;cam.clearViewOffset();cam.aspect=w/H
 setLandscape(defense||mode===7);sky.visible=!mode||mode===5||mode===6;scene.background=new T.Color(0x262449);if(sky.visible){scene.fog=new T.FogExp2(0x56558e,.024);cam.position.set(portrait?2:1.6,portrait?1.56:1.42,portrait?7.8:7.15);cam.fov=portrait?61:46;cam.lookAt(portrait?1.18:1.25-.86*cam.aspect,portrait?(mode===7?.15:.83):1.28,3);if(mode===5){let a=album===6?1.48:album===2?1.15:1;cam.position.set(1.65,1.37*a,3+3.8*a);cam.fov=portrait?68:46;cam.lookAt(portrait?1.25:1.25-.78*cam.aspect*a,(portrait?.68:1.24)*a,3)}}
 else{let d=Math.max(1,1.19/cam.aspect);scene.fog=new T.Fog(0x262449,22.67*d-2,22.67*d+28);cam.position.set(0,15*d,17*d);cam.lookAt(0,0,1.2);cam.fov=52
 if(defense||mode===7)aim()
 }
 atmosphere();cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
new ResizeObserver(resize).observe(canvas)
import {opening} from './opening.js'
const dance=opening(T,scene,cam,light,()=>{aim();$('tower').hidden=false;$('pause').hidden=false;order(1,true);mixScore()})
let ac,sound,muted=false,score
let peakWave=0;let level=.47,graphics='auto'
try{let prefs=JSON.parse(localStorage.getItem('frost.v2.settings'));if(prefs&&adapt.setMode(prefs.graphics)){graphics=prefs.graphics;level=prefs.level}}catch{}
function prepareScore(){if(!score){score=conductor(ac);score.volume(level)}}
function mixScore(){
 if(!score)return
 if(!u[4])peakWave=0;else if(u[4]===1&&(u[19]>0||u[1]<=7||swarm&&(u[146]>=8||u[7]>=6)))peakWave=u[2]
 let key=mode===2||document.hidden?'':mode===7?'ready':mode===1||mode===3?
  u[4]===2?'win':u[4]===3?'loss':!u[4]?'ready':peakWave===u[2]?'boss':'battle':''
 if(dance.active){key='';dance.sync(mode===1&&!document.hidden,muted?0:Math.min(.95,level*1.5))}
 score.step(key,muted,sound?.focusGain()||0,show.playing)
}
function cue7(k){if(!muted){unlock();chime(ac,k)}}
function unlock(){
 ac??=new AudioContext();if(ac.state==='suspended')ac.resume();prepareScore();mixScore()
}
window.addEventListener('pointerdown',unlock,{once:true,capture:true})
window.addEventListener('keydown',unlock,{once:true,capture:true})
document.addEventListener('visibilitychange',mixScore)
function options(){
 const q=$('renderQ'),v=$('volumeQ'),dia=$('prefs')
 q.value=graphics;v.value=Math.round(level*100)
 function change(){graphics=q.value;adapt.setMode(graphics);dirty=true;level=v.value/100;$('dbQ').textContent=v.value+'%';score?.volume(level);mixScore()
 try{localStorage.setItem('frost.v2.settings',JSON.stringify({graphics,level}))}catch{}}
 q.onchange=v.oninput=change;change()
 $('customQ').onclick=()=>{unlock();dia.showModal()}
 dia.onkeydown=e=>e.stopPropagation()
 dia.onclick=e=>{if(e.target===dia)dia.close()}
}
let buttonX=0
window.addEventListener('pointerdown',e=>{const rect=canvas.getBoundingClientRect();buttonX=Math.min(.8,Math.max(-.8,2*(e.clientX-rect.left)/rect.width-1))},true)

function music(){sound?.mute(mode!==1||muted||document.hidden);mixScore();$('sound').textContent=muted?'开声':'静音';$('customQ').hidden=mode!==7}
function tone(a,b,d=.19){if(!ac||muted)return;let o=ac.createOscillator(),v=ac.createGain(),s=ac.currentTime;o.type='triangle';o.frequency.setValueAtTime(a,s);o.frequency.exponentialRampToValueAtTime(b,s+d);v.gain.setValueAtTime(defense?.095/(1+cam.position.length()*.018):.18,s);v.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(v)
 if(defense&&ac.createStereoPanner()){
  const pan=ac.createStereoPanner();pan.pan.value=buttonX;v.connect(pan).connect(ac.destination)
 }else v.connect(ac.destination)
 o.start();o.stop(s+d)}
$('sound').onclick=()=>{muted=!muted;music()}
const u=new Float32Array(g.memory.buffer,g.defenseData(),324)
let swarm=false,warning38=0,end38=0
const show=show41(T,scene,cam,g,buf,$('tower'),()=>sound)
const team=squad41(T,scene,cam,g,u,$('tower'),say,()=>{divine.cancel();closeDraft();calling=relocate=false;if(u[10]>=0)order(4)})
let difficulty=0
const choices41=[...$('diff41').children]
choices41.forEach((b,i)=>b.onclick=()=>{
 difficulty=i;choices41.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)))
})
import {specter} from './specter.js'
const aura=specter(T,scene)
let motes=0
import {trinkets} from './trinkets.js'
let savedFocus=null
function focus8(o,follow=false){
 if(follow){
  if(!savedFocus)return
  free.x+=(o.x-free.x)*.13;free.z+=(o.z-free.z)*.13;aim();return
 }
 divine.cancel();team.close();closeDraft();calling=relocate=false
 if(tracking||film.active)recenter()
 if(!savedFocus)savedFocus={x:free.x,z:free.z,zoom:free.zoom,pitch:free.pitch,az:tourAngle}
 const az=Math.atan2(o.x,o.z)
 free.x=o.x;free.z=o.z;free.pitch=.93;free.zoom=portrait?.44:.415
 tourAngle=az;aim();layoutPads();dirty=true
}
function restore8(){
 if(!savedFocus)return
 const {az,...v}=savedFocus;savedFocus=null;Object.assign(free,v);tourAngle=az;aim();layoutPads();dirty=true
}
const goods=trinkets(T,scene,cam,g,u,$('tower'),say,focus8,restore8,()=>{if(muted)return null;unlock();return ac},()=>stone.snapshot().scars)
const divine=rites(T,scene,cam,g,u,$('tower'),say,(k,x,y,z)=>k===6?show.bomb(x,z):sound?.cast(k,x,y,z),()=>{
 goods.cancel();if(tracking||film.active)recenter();cue7('summon');team.close();closeDraft();calling=relocate=false;if(u[10]>=0)order(4)
})
const film=filmRig(cam,scene,u,g,$('filmTitle'),tone)
let calling=false
function endShow(){
 film.stop()
 $('tower').classList.remove('cinema')
 $('cinema').textContent='电影';$('cinema').setAttribute('aria-pressed','false')
}
$('cinema').onclick=()=>{
 if(film.active){track(false);orbitBy(0);return}
 if(calling)order(4)
 track(true);film.start();$('tower').classList.add('cinema')
 $('follow').textContent='跟车';$('cinema').textContent='退出';$('cinema').setAttribute('aria-pressed','true')
}
$('express').onclick=()=>{
 if(g.expressWave()){returnFromTown();tone(335,910);say('加急入场 · 守住额外得 32 金币',2);towerHUD()}
}
$('assist').onclick=()=>{
 calling=true;lastLayout='';towerHUD()
}
let defense=false,album=0,pose=0,spin=-.2,swipe=null,festival=null,landing='park',tdUntil=0,tdText='',lastLayout='',sellUntil=-1
const cast=[
 ['金羽守卫','靠近敌人自动挥掌。用冲刺穿过尸群，或把敌人甩向城门两侧的金钟。'],
 ['夜巡客','紫衣、缓步、成群出现。用它撞向后排，或让它撞钟击退附近同伴。'],
 ['铁盔卫士','沉重的护甲抵抗击退。第二波起能隔空震门。塔防中会减免星弩伤害。'],
 ['赤焰飞脚','红衣短腿，速度最快。它会突然转向追击你，提前冲刺或用冰晶塔拦截。'],
 ['霜冠使者','靠近后释放寒气减慢守卫。塔防中免疫冰晶减速，适合用星弩集火。'],
 ['翡翠医师','定期为附近受伤的同伴恢复生命。先把它从队伍里拎走，再逐个击退。'],
 ['暮夜君王','紫金王冠，无法被拎起。塔防第 4 波和第 8 波登场，漏过一位城门就会损失 10 点。']]
let shore=false;let map=1,stars=[0,0,0]
const maps=[['星光乐园','新手推荐 · 先在四面各建一座塔'],['霜雪花园','四门布防 · 熔炉对霜冠伤害提高 80%'],['紫月长街','暮夜突围 · 电弧对医师伤害提高 80%']]
function starText(i){return '★'.repeat(i)+'☆'.repeat(3-i)}
async function selectMap(){
 $('defend').disabled=true;$('defend').textContent='正在载入…'
 try{await preparePark()}catch(e){window.frostBoot.fail(e);$('detail').textContent='雪景未能载入，请刷新重试。';console.error(e);loading=null;return}
 finally{$('defend').disabled=false;$('defend').textContent='环城塔防'}
 if(mode!==0&&mode!==3)return
 tourAngle=.43;map=1;defense=false;stone.reset();
 try{let record=JSON.parse(localStorage.getItem('frost.v2.stars'));if(Array.isArray(record))stars=[0,1,2].map(k=>Math.min(3,Math.max(0,record[k]|0)))}catch{}
 $('worlds').replaceChildren()
 maps.forEach(([name,desc],i)=>{if(i!==1)return
  const b=document.createElement('button');b.id='map'+i;b.innerHTML='<strong>八波守城</strong><i>'+starText(stars[i])+'</i><span>建塔布防，迎战君王</span>'
  b.onclick=()=>{swarm=false;map=i;defense=true;tourAngle=0;viewType=0;$('lens').textContent='全景';begin()}
  $('worlds').append(b)
 })
 const flood=document.createElement('button')
 flood.id='horde38';flood.innerHTML='<strong>僵尸飞车</strong><i>48 只</i><span>攀杆夺车，礼花清场</span>'
 flood.onclick=()=>{swarm=true;defense=true;map=1;begin()}
 $('worlds').append(flood)
 state(7)
}
function scoreStars(){
 const score=u[1]===20?3:u[1]>=10?2:1
 stars[map]=Math.max(stars[map],score)
 try{localStorage.setItem('frost.v2.stars',JSON.stringify(stars))}catch{}
 return starText(score)
}
$('waterCam').onclick=()=>{shore=!shore;$('waterCam').setAttribute('aria-pressed',String(shore));$('waterCam').textContent=shore?'城堡全景':'湖畔近景';aim()}
 $('mapHome').onclick=()=>{$('mapHome').textContent='间接光　'+(toggleGI()?'开':'关')}
$('mapAgain').onclick=selectMap
function atmosphere(){
 const k=1
 key.color.setHex([0xffd3ad,0xc2efff,0xff98bf][k])
 rim.color.setHex([0x7bbfff,0x49edff,0xb767ff][k])
 if(landscapeShown){
  key.color.setHex([0xffdc9d,0xffca91,0xff9479][map]);key.intensity=[3.55,4.9,2.65][map]
  rim.color.setHex([0x82bdff,0x68b5ff,0xac7bff][map]);rim.intensity=[1.59,.36,2.34][map]
  ambient.color.setHex([0xa9c8ff,0xb9e8ff,0x9f9cef][map])
  ambient.groundColor.setHex([0xfba27b,0x9bbae1,0xc873aa][map])
 }
 masonry.color.setHex([0xffffff,0xc4edff,0xb69be1][k])
 if((defense||mode===7)&&scene.fog){scene.fog.color.setHex([0x262449,0x919faf,0x3e1b54][k]);scene.background.copy(scene.fog.color)}
}


const rides=[['star','星光守城'],['grab','拎起抛掷'],['palm','如来神掌'],['spring','弹簧大楼'],['parade','失重巡游'],['wind','逆风送信'],['orbit','失重听证'],['bell','钟楼还债'],['challenge','片场挑战']]
async function enterPark(which){
 if(document.readyState==='loading')await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}))
 if(festival||![0,6].includes(mode))return
 landing=which;state(4);festival=document.createElement('iframe');festival.id='festival';festival.title='星光王国乐园'
 const source=$('parkData').textContent.trim()
 festival.srcdoc=new TextDecoder().decode(Uint8Array.from(atob(source),c=>c.charCodeAt(0)))
 document.body.append(festival)
}
addEventListener('message',e=>{
 if(!festival||e.source!==festival.contentWindow)return
 if(e.data==='festival-ready')festival.contentWindow.postMessage({type:'festival-open',mode:landing},'*')
 if(e.data==='festival-exit'){festival.remove();festival=null;goHome()}
})
for(let [name,title] of rides){
 let b=document.createElement('button');b.textContent=title;b.dataset.mode=name;b.onclick=()=>enterPark(name);$('entries').append(b)
}
$('visit').onclick=()=>enterPark('park')
$('trials').onclick=()=>state(6)
$('backToMenu').onclick=$('home').onclick=$('leave').onclick=goHome
function goHome(){defense=false;until=tdUntil=0;state(0);selectMap()}
function showAlbum(i){
 album=(i+7)%7;spin=-.18;pose=0;state(5)
 $('number').textContent='CHARACTER　/　0'+(album+1)+'　·　07'
 $('actorName').textContent=cast[album][0];$('power').textContent=cast[album][1]
 setPose(0)
}
function setPose(i){pose=i;[...$('poses').children].forEach((b,k)=>b.classList.toggle('active',i===k))}
$('album').onclick=()=>showAlbum(0)
$('next').onclick=()=>showAlbum(album+1);$('prev').onclick=()=>showAlbum(album-1)
;[...$('poses').children].forEach((b,i)=>b.onclick=()=>setPose(i))
canvas.addEventListener('pointerdown',e=>{if(mode===5){swipe=e.clientX;canvas.setPointerCapture(e.pointerId)}})
canvas.addEventListener('pointermove',e=>{if(swipe!==null&&mode===5){spin+=(e.clientX-swipe)*.015;swipe=e.clientX}})
canvas.addEventListener('lostpointercapture',()=>swipe=null)
const towerNames=['','星弩','冰晶','熔炉','电弧'], towerTips=['','高速单体','范围减速','范围灼击','跳跃连锁']
function say(text,duration=1.6){tdText=text;tdUntil=t+duration}
function order(cmd,after=false){
 if(dance.active)return
 if(divine.aiming)divine.cancel()
 closeDraft()
 if(!defense||mode!==1)return
  if(calling){
  calling=false;lastLayout=''
  if(cmd>=40&&cmd<=43){
   if(g.rally(cmd-40)){say('南东北西'[cmd-40]+'门增援 · 拦截最多 3 只');tone(370,740,.3)}
   else say('这一路已经安全')
   towerHUD();return
  }
 }
 if(cmd===36&&u[10]>=0){const i=u[10];propose({i:-1,x:u[24+i*4],z:u[25+i*4],h:g.padY(i),guardOnly:true});return}
 if(cmd===34){relocate=true;say('轻点新位置搬塔 · 不消耗金币',4);return}
 relocate=false
 if(cmd===33&&sellUntil<t){sellUntil=t+2;lastLayout='';say('再次点击确认出售');return}
 sellUntil=-1
 const c=u[0],old=u[11]
 if(!after&&cmd===1&&u[2]===1&&!u[4]){
  unlock();team.close();if(tracking||film.active)recenter();$('tower').hidden=true;$('pause').hidden=true
  dance.start(ac,muted?0:Math.min(.95,level*1.5));mixScore();return
 }
 const intro=cmd===1&&swarm&&!tracking&&!u[4]
 g.defenseStep(0,cmd)
 if(cmd===1&&u[4]===1)cue7('launch');if(intro&&u[4]===1){startPos.copy(cam.position);startQ.copy(cam.quaternion);track(true);convoy39=true}
 if(u[17]===-1){say('金币不足，击退敌人可赚取金币');tone(170,95)}
 else if(u[17]===-3)say('周围已有塔，请换个位置')
 else if(u[17]===-2)say('等待敌人入场')
 else if(cmd===2)tone(810,42,.55)
 else if(cmd===33){tone(540,220);say(towerNames[old]+' 已售出　+'+(u[0]-c)+' 金币')}
 else if(cmd===35){tone(430,620,.08);say('优先选择 · '+['最前方','高生命','登墙和突入者'][u[59]],1)}
 else if(cmd>=21){tone(250,810);say(towerNames[u[11]]+(cmd===31?' · 强攻':cmd===32?' · 广域':' 已建成'));g.defenseStep(0,4)}
 else if(cmd===1){returnFromTown();say('第 '+u[2]+' 波来袭');tone(220,530)}
 else {tone(390,490,.09);tdUntil=0}
 lastLayout='';towerHUD()
}
function layoutPads(){bearing()}
function towerHUD(){
 if(mode!==1||!defense)return
 let r=u[4],chosen=u[10],kind=u[11],branch=u[12],boss=u[19]>0
 team.sync();draft.sync(u,cam,w,H)
 let signature=[u[144],u[146],u[152],u[159],u[59],calling,Math.ceil(u[120]),u[121],u[124],u[127],u[0],u[1],u[2],r,u[5],u[9],chosen,kind,branch,Math.ceil(u[8]),sellUntil>=t,t<tdUntil,tdText,Math.ceil(u[19]),u[15],...u.slice(70,74),w,H].join(',')
 if(lastLayout===signature)return;lastLayout=signature
 $('cash').textContent='✦ '+u[0];$('wall').textContent='城门 '+u[1]
 $('round').textContent=swarm?'僵尸飞车':'波次 '+u[2]+'/8'
 const fix=!r&&u[1]<20&&u[141]<2&&u[142]!==u[2],gain=Math.min(2,20-u[1])
 // Distinct controls prevent a press on a spell becoming a purchase on release.
 divine.sync()
 $('mend').hidden=!fix;$('mend').disabled=!fix||u[0]<gain*22
 $('mend').textContent='修门 '+gain*22
 $('mend').title='恢复 '+gain+' 点生命，消耗 '+gain*22+' 金币'
 $('rate').textContent=u[9]+'×';$('send').disabled=!!r;$('send').textContent=r?'剩 '+u[5]+' 只':'迎战第 '+u[2]+' 波'
 $('tdmsg').textContent=t<tdUntil?tdText:boss?'暮夜君王　'+Math.ceil(u[19])+'%':''
 $('controls').hidden=chosen>=0||calling
 $('assist').hidden=!r;$('express').hidden=!!r||swarm
 $('assist').disabled=u[120]>0
 $('assist').textContent=u[120]>0?'增援 '+Math.ceil(u[120]):'增援'
 $('send').textContent=r?(u[124]?'急 · ':'剩 ')+u[5]+' 只':swarm?'发车迎战':'迎战 '+u[2]
 let opts=$('choices');opts.replaceChildren()
 function option(cmd,label,note){
 let b=document.createElement('button');b.dataset.cmd=cmd;b.textContent=label
 if(note){let n=document.createElement('b');n.textContent=note;b.append(n)}
 b.onclick=()=>order(cmd);opts.append(b)}
 let text=''
 if(calling){
 text='选一路拦截 · 驻守 7 秒，最多 3 只'
 for(let i=0;i<4;i++){
  option(40+i,'南东北西'[i]+'门',u[70+i]?'来敌 '+u[70+i]:'安全')
  opts.lastChild.disabled=!u[70+i]
 }
 option(4,'×')
 }else if(chosen<0){
 text=u[121]>=0?'南东北西'[u[121]]+'门驻守 · 已拦 '+u[127]+'/3':r?'下一位 · '+(u[15]?cast[u[15]][0]:'全员已入场')+'　击退 '+u[7]:u[2]===1?'点空地建塔 · 先守四面，再升小队':(u[2]===4||u[2]===8?'君王即将抵达 · 优先升级':'休整时间 · 建塔或升级')
  if(fix)text='修门 +'+gain+' 生命 · 每波限一次 · 还可修 '+(2-u[141])+' 次'
 }else if(!kind&&!draft.point){
 text='选择防御塔 · 点别处调整位置'
 for(let i=1;i<=4;i++)option(20+i,towerNames[i]+' '+u[19+i],towerTips[i])
 }else if(kind){
 text=towerNames[kind]+' · '+(branch?branch===1?'强攻':'广域':towerTips[kind])+'　射程 '+u[60].toFixed(1)
 if(!branch){option(31,'强攻 '+u[13],'伤害 +73%');option(32,'广域 '+u[13],['','延伸射程','扩散冰霜','扩大火圈','连锁 5 只'][kind])}
 option(35,['最前','高血','守墙'][u[59]],'切换目标')
 option(36,'驻防','附近')
 if(!r)option(34,'搬迁','免费')
 option(33,sellUntil>=t?'确认出售':'出售','回收 '+u[14])}
 if(chosen>=0&&!draft.point)option(4,'×')
 if(swarm&&r&&u[84])text='挤上列车 '+u[84]+'/16　撞落 '+u[323]+' 只'
 if(chosen<0&&!calling&&r&&u[144])text='内堡告急 · '+u[144]+' 只突入　'+u[146]+' 只破城'
 if(chosen<0&&!calling&&r&&u[152]&&!u[144]&&!u[84])text='守卫 '+u[152]+'/8　接敌 '+u[159]+'　击退 '+u[7]
 $('brief').textContent=text
 $('forecast').textContent=chosen<0&&!calling&&!r?['巡','甲','快','霜','医','王'].map((label,j)=>u[63+j]?label+' × '+u[63+j]:'').filter(Boolean).join('　'):''
 layoutPads()
}

$('mend').onclick=()=>{
 if(mode!==1||!defense||u[4]!==0)return
 const hp=g.repairGate()
 if(hp){
  stone.update(u)
  const hurt=stone.snapshot().scars.map((v,i)=>v?'南东北西'[i]:'').join('')
  tone(392,784,.34);say('修复 +'+hp+'　−'+hp*22+' 金币 · '+(hurt?hurt+'仍受损':'全部复原'),2.1);towerHUD()
 }
};$('rate').onclick=()=>order(3);$('send').onclick=()=>order(1)
$('defend').onclick=selectMap
function towerUpdate(dt){
 let blows=u[147],chain=u[132],state0=u[4],kills=u[7],hp=u[1],old=u.slice(75,82),crash=u[107],overWall=u[108]
 const urgent=u[124],before7=u[323];g.defenseStep(dt*film.rate(),0);if(u[323]>before7)cue7("crash")
 show.observe(dt*film.rate()*u[9],true,state0===1&&u[4]===0,state0===1&&u[4]>=2)
 if(state0===1&&u[4]>=2){goods.cancel();recenter();team.close();divine.cancel();free.zoom=.8;free.pitch=.68;aim()}
 if(convoy39&&u[320]>11.65&&!u[84]&&!u[111])recenter()
 divine.update(dt*film.rate()*u[9])
 goods.update(dt,divine.targets,u[4]===1&&!divine.aiming&&!team.open&&!calling&&!draft.point&&!film.active&&!show.playing)
 if(u[147]>blows&&t>warning38){warning38=t+2.5}
 else if(u[132]>chain){say('敌阵失衡 · 连锁击退',1.2)}
 else if(u[108]>overWall)say('飞越城墙！快守内院',1.6)
 else if(u[107]>crash){say('撞击城墙 · 目标瓦解',1.15)}
 else if(t>=tdUntil)for(const j of [6,4,1,5,0,3,2])if(old[j]<u[75+j]){
  say(['敌群发生碰撞','敌人正在攀叠','城墙出现敌情','敌人追上列车','敌人从列车坠落','注意列车方向','君王怒吼 · 群体加速'][j],1.25)

  break
 }
 if(u[1]<hp){say('城门受损　−'+(hp-u[1]))}

 if(u[4]===0&&state0===1){calling=false;say(urgent?'加急守住了　+94 金币':'本波守住了　+62 金币',2);tone(410,862,.44);g.defenseStep(0,4)}
 towerHUD()
 if(u[4]>=2&&!show.pending&&(end38+=dt)>3.45)state(3)
}
function begin(){
 ac??=new AudioContext();ac.resume();prepareScore();mixScore();sound??=sound40(ac)
 if(mode!==2){
 show.reset();team.reset();divine.start();sound.reset();end38=0;g.difficulty41(difficulty)
 if(defense){free.reset();tourAngle=viewType=0;$('lens').textContent='全景';g.roundSeed((Number(new URLSearchParams(location.hash.slice(1)).get('seed'))&0xffffff)||(crypto.getRandomValues(new Uint32Array(1))[0]&0xffffff)||1);if(swarm){g.swarm38(map);free.zoom=portrait?.54:.51;free.pitch=.86;tourAngle=.34}else g.level(map);g.garrison40();sound.reset();stone.reset();end38=warning38=0;tdUntil=0;sellUntil=-1;lastLayout=''}
 else{g.start();notify((portrait||navigator.maxTouchPoints)?'左摇杆移动 · 靠近自动掌击':'WASD 移动　空格星爆　Shift 冲刺　E 机关',4)}}
 state(1);towerHUD()
}
function screens(m){
 const home=m===0,live=m===1,rest=m===2||m===3
 $('mapAgain').hidden=!(defense&&m===3);$('campaign').hidden=m!==7
 $('hud').hidden=!live||defense;$('tower').hidden=!live||!defense;$('pause').hidden=!live
 $('intro').hidden=!home&&!rest;$('shade').hidden=live||m===4;$('chooser').hidden=m!==6
 $('extras').hidden=$('defend').hidden=!home;$('leave').hidden=!rest;$('albumView').hidden=m!==5
 if(home){document.querySelector('h1').textContent='霜雪花园';$('detail').textContent='正在返回冬日围城…';$('play').disabled=true}
 if(rest&&defense){$('play').disabled=false;
 document.querySelector('h1').textContent=m===2?'环城塔防':u[4]===2?'守住城堡':'城门失守'
 $('detail').innerHTML=m===2?'点内堡、城墙或空地部署士兵和塔。点技能，再点敌群施放。<br>增援拦住一路，电影自动跟拍，点画面返回布防。':'第 '+u[2]+' 波　击退 '+u[7]+' 位　漏过 '+u[18]+' 位<br>内堡受击 '+u[147]+' 次　守卫击退 '+u[154]+' 只<br>连锁失衡 '+u[132]+' 次　修复 '+u[143]+' 点<br>撞墙摔散 '+u[107]+'　飞入内院 '+u[108]+'　翻墙 '+u[109]+'<br>'+(u[4]===2?swarm?'围城潮　峰值攀附 '+u[257]+' 只':maps[map][0]+'　'+scoreStars():'试试在转角搭配冰晶和熔炉。')
 $('play').textContent=m===2?'继续塔防':'再来一局'}
}


resize()
const rules='靠近自动掌击，拖住僵尸抛向金钟。<br>守住三波夜袭，迎战暮夜君王。'
$('detail').textContent='正在载入雪景与城防…';$('play').disabled=true
let hint='',until=0
function notify(s,d=1.5){hint=s;until=t+d}
function state(m){
 if(m!==1){goods.cancel();goods.update(0,[],false)}
 if(m!==1&&m!==2)dance.close()
 team.close();if(m!==1)show.end();if(m!==1&&m!==2){show.reset();team.reset()}
 divine.cancel();if(m!==1&&m!==2)divine.reset()
 calling=false;lastLayout=''
 if(hand)g.toss(0,0);hand=null;free.clear();track(false);relocate=false;keys={};buttons=0;zero();mode=m;resize();music()
 screens(m)
 if(dance.active&&m===1){$('tower').hidden=true;$('pause').hidden=true}
 if(!defense&&(m===2||m===3)){
 document.querySelector('h1').textContent=m===2?'中场休息':h[10]===1?'守城成功':'长夜未尽'
 $('detail').innerHTML=m===2?'WASD / 左摇杆移动　空格星爆　Shift 冲刺<br>E 使用附近机关，绿十字修复，雪花冻结。':'击退 '+h[3]+' 只　最高 '+h[16]+' 连击　'+h[5]+' 分<br>'+(h[10]===1?'黎明已至，钟楼再次响起。':h[1]<=0?'城门失守，试试用绿色机关修复。':'守卫倒下了，冲刺可以穿过尸群。')
 $('play').textContent=m===2?'继续守城':'再来一局'}
}
$('play').onclick=begin
$('pause').onclick=()=>state(2);document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode===1)state(2)})
function press(i){if(mode!==1)return;buttons|=i;if(i===4&&h[8]<0)notify('靠近绿十字修复 · 雪花冻结')}
for(let [id,i] of [['burst',1],['dash',2],['use',4]])$(id).onclick=()=>press(i)
onkeydown=e=>{if(e.repeat)return;if(dance.active&&mode===1){if(['Escape','Space'].includes(e.code))dance.close(true);return}if(e.code==='KeyG'){$('mapHome').click();dirty=true;return}if(show.playing){if(e.code==='Escape'||e.code==='Space')show.end();return}if(e.code==='Escape'){if(goods.aiming){goods.cancel();return}if(team.open){team.close();return}if(divine.aiming){divine.cancel();return}if(mode===1&&defense&&tracking)recenter();else if(mode===1&&defense&&(calling||draft.point||u[10]>=0))order(4);else if(mode===1)state(2);else if(mode===2)state(1);else if(mode!==4)goHome();return}
 if(mode===5){if(e.code==='ArrowRight')showAlbum(album+1);if(e.code==='ArrowLeft')showAlbum(album-1);return}
 if(mode!==1)return
 if(defense){if(e.code==='Home')recenter();if(e.code==='KeyC')$('cinema').click();let cmd={Space:1,KeyR:2,KeyF:3}[e.code];if(cmd){e.preventDefault();order(cmd)}return}keys[e.code]=1;let i={Space:1,ShiftLeft:2,ShiftRight:2,KeyE:4}[e.code];if(i){e.preventDefault();press(i)}}
onkeyup=e=>delete keys[e.code];window.addEventListener("blur",()=>{keys={};zero()})
let joy=$('stick'),jid
function zero(){jid=null;stickX=stickZ=0;joy.firstChild.style.transform='none'}
function steer(e){if(e.pointerId!==jid)return;let r=joy.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,z=e.clientY-r.y-r.height/2,d=Math.max(24,Math.hypot(x,z));stickX=x/d;stickZ=z/d;joy.firstChild.style.transform='translate('+stickX*27+'px,'+stickZ*27+'px)'}
joy.onpointerdown=e=>{jid=e.pointerId;joy.setPointerCapture(jid);steer(e)};joy.onpointermove=steer;joy.onlostpointercapture=zero
let ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-.85)
function world(e){ray.setFromCamera({x:2*e.clientX/w-1,y:1-2*e.clientY/H},cam);return ray.ray.intersectPlane(plane,new T.Vector3())}
canvas.onpointerdown=e=>{if(mode!==1||hand)return;if(defense)return;let p=world(e);if(p&&g.take(p.x,p.z)){hand={id:e.pointerId,p,vx:0,vz:0,time:e.timeStamp};canvas.setPointerCapture(e.pointerId);tone(330,710)}}
canvas.onpointermove=e=>{if(hand?.id!==e.pointerId)return;let p=world(e);if(!p)return;let d=Math.max(.016,(e.timeStamp-hand.time)/1000);hand.vx=(p.x-hand.p.x)/d;hand.vz=(p.z-hand.p.z)/d;hand.p=p;hand.time=e.timeStamp;g.moveTo(p.x,p.z)}
canvas.onlostpointercapture=e=>{if(hand?.id===e.pointerId){g.toss(hand.vx,hand.vz);tone(510,95);hand=null}}
function update(dt){
 let chimes=h[25],hit=h[19],gate=h[1],wave=h[2],star=h[6],dash=h[7],freeze=h[22]
 const wasResult=h[10];g.tick(dt,stickX+!!keys.KeyD-!!keys.KeyA,stickZ+!!keys.KeyS-!!keys.KeyW,buttons);buttons=0
 show.observe(dt,false,wave!==h[2],!wasResult&&h[10]);if(!muted)sound.update(cam,new Float32Array(320),[],dt)
 if(h[1]<gate){notify('城门受袭！');tone(140,45)}else if(h[6]>star)tone(130,980,.5);else if(h[7]>dash)tone(510,72);else if(h[19]>hit)tone(270,70)
 if(h[22]>freeze)tone(530,1390);if(h[1]>gate)notify('城门已修复')
 if(h[25]>chimes){chimes=h[25];tone(980,195,.85);notify('钟声震荡 · 群体击退')}
 if(wave!==h[2])notify('第 '+h[2]+' 波 · 留意重甲僵尸',2.5)
 const v=new T.Vector3(h[11],2.65,h[12]).project(cam)
 $('marker').style.transform='translate('+((v.x+1)*w/2-7)+'px,'+((1-v.y)*H/2-10)+'px)'
 $('tips').textContent=h[20]>0?'抛掷冷却 '+h[20].toFixed(1)+' 秒':hand?'松手抛出':'拖动僵尸抛掷 · 绿十字修复 · 雪花冻结'
 $('hp').value=h[0];$('gate').value=h[1];$('wave').textContent='第 '+h[2]+' / 3 波　余 '+h[14]+'　·　'+h[5]+' 分'
 $('msg').textContent=t<until?hint:h[23]>0?'霜冻减速':h[27]>0?'暮夜君王 · '+h[27]+' / 20':h[22]>0?'冻结 '+Math.ceil(h[22])+' 秒':h[4]>1?h[4]+' 连击':h[8]>=0?'按机关触发':''
 for(let [id,val,label] of [['burst',6,'星爆'],['dash',7,'冲刺'],['use',9,h[8]<0?'机关':h[8]<2?'修复':'冻结']]){let b=$(id);b.textContent=h[val]>0?h[val].toFixed(1):label;b.classList.toggle('wait',h[val]>0||id==='use'&&h[8]<0)}
 if(h[10]&&(end38+=dt)>3.45)state(3)
}
let last=performance.now(),n=0
function render(now){
 requestAnimationFrame(render);let dt=Math.min(.12,(now-last)/1000);last=now
 if(document.hidden||mode===4||((mode===2||mode===3)&&!dirty))return;dirty=false;
 if(mode===1&&dance.active&&dance.tick(dt)){
  train.root.visible=false;team.draw(false);motes=aura(null,0,0);dusk.position.copy(cam.position);n=g.parade(dance.time);upload(moving,n)
  weather(t+dance.time,map,quality,true,null);drawPark(scene,cam,landscapeShown,quality,map);return
 }
 if(mode===1&&defense&&show.playing){
  goods.update(0,[],false);const {fr,done}=show.replay(dt)
  motes=aura(null,0,0);upload(moving,fr.n,fr.data);team.draw(false);mixScore()
  if(mode===1&&defense)divine.paint(dt);if(landscapeShown)reflection(renderer,scene,cam,t,quality);drawPark(scene,cam,landscapeShown,quality,map)
  if(done)show.end()
  return
 }
 if(mode===1){if(defense)towerUpdate(dt);else update(dt)}
 if(mode===7||muted)mixScore()
 if(mode<2||mode>=5)t+=dt; if(mode===5)g.view(spin,pose)
 if(landscapeShown&&surroundings){
  const seconds=mode===7?t:u[87]
  const live=mode===7?null:u
  weather(seconds,map,quality,tracking||film.active,live)
  if(live)stone.update(u)
  streetLife(seconds,map,quality>.72&&!tracking,live);turnMill(seconds,map);flutter(seconds,map);changeWeather(seconds,map)
  train.root.visible=mode!==7;train.update(swarm&&defense?u[320]*.5-1:seconds,map,defense&&!tracking&&currentDist>20);breeze(seconds,map);if(film.active)film.update(dt);else if(tracking)chase()
  if(mode===1&&defense&&sound&&!muted){sound.update(cam,u,divine.targets,dt);mixScore()}
  tide.value=t;enemyMarkers();spinPark(t);surroundings.carousel.rotation.y=t*.31
  if(mode===7){tourAngle=.48+.14*Math.sin(t*.075);aim();scene.fog.color.copy(scene.background)}
 }
 n=mode===7?0:g.frame(t,mode===5?10+album:!mode||mode===6||mode===7?1:defense?2:0);upload(moving,n)
 motes=aura(mode===1&&defense?divine.targets:null,u[87],renderer.domElement.height);team.draw(mode===1&&defense&&!tracking&&!divine.aiming);if(mode===1&&defense&&(u[4]===1||show.pending))show.sample(n)
 distant=chooseDetail(moving,landscapeShown&&!tracking?currentDist:0)
 light.position.set(sky.visible?1.25:defense?0:h[11],2.2,sky.visible?4.3:defense?-4:h[12]+1)
 if(dusk.visible){dusk.position.copy(cam.position);dusk.material.uniforms.night.value.copy(scene.background);dusk.material.uniforms.tick.value=t}
 sparks(u[87],u,mode===1&&defense&&landscapeShown)
 if(mode===1&&defense)divine.paint(dt);if(landscapeShown)reflection(renderer,scene,cam,t,quality);drawPark(scene,cam,landscapeShown,quality,map)
 const next=adapt(mode===1?dt:0)
 if(next!==quality){
  quality=next
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2050000/(w*H)))*quality)
 }
}
window.inspectGame=()=>({junk:!!goods.aiming,dance:[dance.active,dance.time,dance.playing],motes,pact:divine.stats(),perf:{...adapt.stats(),...reflectionStats()},score:score?.stats(),map,show:show.stats(),targets41:divine.targets.map(o=>{const p=new T.Vector3(o.x,o.y+1.12,o.z).project(cam);return [o.id,(1+p.x)*w/2,(1-p.y)*H/2,o.kind,o.x,o.z]}),audio40:sound?.stats(),draft:draft.point,heights:Array.from({length:8},(_,i)=>g.padY(i)),stone:stone?.snapshot(),film:film.snapshot(),tracking,camera:[tourAngle,currentPitch,currentDist,free.x,free.z],parts,n,hud:[...h],td:[...u],defense,album,mode,quality,distant,street:people.visible&&quality>.72&&!tracking,overflow:g.overflow(),...renderer.info.render})
options();installGameplay();divine.install();front(cue7);render(last);selectMap().then(()=>{if(mode===7)window.frostBoot.finish()}).catch(window.frostBoot.fail)








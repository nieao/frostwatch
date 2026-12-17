import * as T from 'three'
// The film camera owns no simulation state. Subjects are selected in Wasm,
// and a short lock lets a shove read through to its landing.
export function filmRig(cam,scene,u,g,caption,tone){
 const labels=['环城夜巡','末班车争座','脱手了！','自己人也打？','借个肩膀','城头争先','摔成了积木','君王登场','空降内院','内堡告急']
 const target=new T.Vector3(),eye=new T.Vector3(),mark=new T.Vector3(),desired=new T.Vector3()
 const veil={value:0},supports={value:0},trees={value:0},cars={value:0},railRoots=new WeakSet()
 const burst=document.getElementById('punchline')
 let lastJoke='',lastCount=0
 function joke(line,frequency,finish){
  if(reduced)return
  burst.style.left=(cam.aspect<.8?63:cam.aspect>1.75?58:64)+'%'
  burst.style.top=(line==='咚！'||line==='还你！'?'28%':'25%')
  burst.style.marginLeft=cam.aspect<.8?'-38px':'-55px'
  burst.textContent=line;burst.getAnimations().forEach(a=>a.cancel())
  burst.animate([{opacity:0,transform:'scale(.4) rotate(12deg)'},{opacity:1,transform:'scale(1.15) rotate(-9deg)',offset:.18},{opacity:1,transform:'scale(1) rotate(-7deg)',offset:.7},{opacity:0,transform:'translateY(-16px) rotate(-4deg)'}],{duration:740,easing:'ease-out'})
  tone(frequency,finish,.15)
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let active=false,kind=0,id=0,age=0,quiet=0,first=true,az=0,cuts=0,side=1,combo=0
 const visited=new Set()
 function start(){
  first=true;active=true;id=age=quiet=kind=cuts=combo=0;visited.clear()
  caption.textContent=labels[0];lastJoke="";lastCount=u[104]
 }
 // Cut away only scenery close to the lens. Keep the ground and actors
 // intact, and apply a dithered transition instead of hiding whole trees.
 function dress(root,rail=false,tree=false,car=false){
  // Cars have cloned materials. Fade each complete carriage by its origin
  // when it crosses the lens, never slice seats or the rider's grab bars.
  if(rail&&root.parent&&!railRoots.has(root.parent)){
   railRoots.add(root.parent)
   for(const item of root.parent.children)if(item.isGroup)dress(item,false,false,true)
  }
  root.traverse(obj=>{
   if(!obj.isMesh)return
   for(const mat of [obj.material].flat()){
    if(!mat||mat.userData.filmMask||mat.isShaderMaterial)return
    mat.userData.filmMask=true
    const original=mat.onBeforeCompile,cache=mat.customProgramCacheKey()
    mat.customProgramCacheKey=()=>cache+'film35'+(car?'car':rail?'rails':tree?'park':'wall')
    mat.onBeforeCompile=function(s,r){
     original.call(this,s,r)
     s.uniforms.filmCut=car?cars:rail?supports:tree?trees:veil
     // Shared wall materials also draw live actors. Never cut at the
     // subject plane. Use instance origins to keep masonry and props whole.
     s.vertexShader='varying vec3 filmMask;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
     vec4 filmPoint=mvPosition;
     #ifdef USE_INSTANCING
      filmPoint=modelViewMatrix*instanceMatrix[3];
     #endif
     ${car?'filmPoint=modelViewMatrix[3];':''}
     filmMask=vec3(-filmPoint.z,(filmPoint*viewMatrix).y+cameraPosition.y,filmPoint.x);`)
     s.fragmentShader='varying vec3 filmMask; uniform float filmCut;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
     if(filmCut>0. && filmMask.x<filmCut ${rail||car?'':tree?'&& filmMask.y>.082':'&& filmMask.y>.2'}){
       float edge=smoothstep(filmCut-${car?'.55':rail?'.62':'1.18'},filmCut,filmMask.x);
       float lateral=abs(filmMask.z)/max(.01,filmMask.x);
       float side=smoothstep(.24,.54,lateral)*smoothstep(1.6,3.6,filmMask.x);
       float fade=max(edge,side);
       if(fade<=fract(dot(floor(gl_FragCoord.xy),vec2(.754877,.56984))))discard;
     }`)
    }
    mat.needsUpdate=true
   }
  })
 }
 function update(dt){
  age+=dt
  if(id&&age<3.9)g.shot(id)
  const k=u[112],who=u[116],progress=u[117]
  let cut=first
  if(k&&(!id||who===id||age>1.15||quiet>.42)){
   if(who!==id){
    cut=first||!id||Math.hypot(target.x-u[113],target.z-u[115])>4.6
    age=0;side=(who&1)?1:-1
   }
   if(kind!==k||id!==who){
    if(id===who&&kind!==k)combo++
    caption.textContent=labels[k]
   }
   const key=k+'/'+who
   if(k===3&&id===who&&lastCount!==u[104])joke('还你！',305,105)
   else if(key!==lastJoke){
    if(k===6){joke('啪嚓！',188,59);lastJoke=key}
    if(k===4){joke('借过！',252,690);lastJoke=key}
    if(k===2&&progress>.12){joke('哎？',430,875);lastJoke=key}
    if(k===3&&progress>=.277&&progress<.6){joke('咚！',195,72);lastJoke=key}
    if(k===8){joke('进来啦！',505,804);lastJoke=key}
   }
   lastCount=u[104];kind=k;id=who;quiet=0;visited.add(k)
   mark.set(u[113],u[114]+(k===1?.52:k===6?.17:k===5?-.18:k===8?-.12:0),u[115])
   const radial=Math.atan2(mark.x,mark.z)
   let angle=radial+side*.29
   // Follow slightly ahead of the train to expose the rider's face.
   // Use the wall normal on climbs so the far corner can't block a hand.
   if(k===1)angle=radial+.68
   if(k===5||k===4){
    const normal=Math.abs(mark.x)-5.15>Math.abs(mark.z)-4.35?Math.sign(mark.x)*Math.PI/2:mark.z<0?Math.PI:0
    angle=normal+side*.84
   }
   if(k===9)angle=radial+side*.51
   if(k===8)angle=radial+side*.46
   if(k===3){
    let broad=Math.atan2(u[118],u[119])+Math.PI/2
    if(Math.cos(broad-radial)<0)broad+=Math.PI
    angle=radial+T.MathUtils.clamp(Math.atan2(Math.sin(broad-radial),Math.cos(broad-radial)),-.86,.86)
   }
   if(cut)az=angle
   else az+=Math.atan2(Math.sin(angle-az),Math.cos(angle-az))*(1-Math.exp(-dt*(k===1?8:4.5)))
  }else{
   quiet+=dt
   if(first||quiet>1.18&&kind){
    kind=0;id=0;age=0;cut=true;caption.textContent=labels[0]
   }
   if(!kind){az+=dt*.11;mark.set(0,1.3,0)}
  }
  const w=cam.aspect,full=!kind
  const d=(full?27:kind===9?5.3:kind===7?8.9:kind===1?7.45:kind===6?6.3:kind===2?8.55:kind===8?6.35:kind===5?5.92:6.85)*Math.max(1,(full?.98:kind===3?.77:.63)/w)
  const height=full?.57:kind===9?.52:kind===1?.095:kind===5?.39:kind===8?.74:kind===7?.23:.355
  if(cut){target.copy(mark);cuts++}
  else target.lerp(mark,1-Math.exp(-dt*(kind===2||kind===8?21:kind===1?17:11)))
  // A new impact can steal focus a few metres away without a hard cut.
  // Bound pan lag by the narrower dimension of the current lens.
  if(!full){
   const lag=target.distanceTo(mark),limit=d*.163*Math.min(w,1)
   if(lag>limit)target.lerp(mark,1-limit/lag)
  }
  desired.set(target.x+d*Math.sin(az),target.y+d*height,target.z+d*Math.cos(az))
  if(cut)eye.copy(desired)
  else {
   eye.lerp(desired,1-Math.exp(-dt*(kind===1?10:kind===8?9:6.8)))
   // Rapid focus changes and portrait rotation can pull the camera
   // inside the subject. Keep a safe standoff even on the first frame.
   if(eye.distanceTo(target)<d*.86)eye.sub(target).setLength(d*.86).add(target)
  }
  cam.position.copy(eye);cam.lookAt(target)
  cam.near=.095;cam.fov=full?51:45
  cam.setViewOffset(1000,1000/w,w>1.75?82:0,w>1.75?0:36/w,1000,1000/w)
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  const dist=eye.distanceTo(target)
  veil.value=full?0:Math.max(0,dist-(kind===3?2.4:kind===7?2.55:kind===9?.87:2.05))
  cars.value=full||kind===1?0:Math.max(0,dist-(kind===2?1.8:.85))
  supports.value=full?0:dist+(kind===3?2.05:.5)
  trees.value=full?0:dist+.45
  scene.fog.near=dist+2;scene.fog.far=dist+22
  first=false
 }
 return {start,dress,update,stop(){active=false;cars.value=trees.value=supports.value=veil.value=0;burst.getAnimations().forEach(a=>a.cancel());kind=id=0;caption.textContent=''},
 get active(){return active},
 rate(){return !active||!kind||quiet>.18||reduced?1:([2,6,8].includes(kind)?.44:.69)/u[9]},
 snapshot(){return {active,kind,id,cuts,combo,visited:[...visited],rate:this.rate()}}}
}

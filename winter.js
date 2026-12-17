import * as T from 'three'
const field=new T.Data3DTexture(Uint8Array.from(atob(PROBES),c=>c.charCodeAt(0)),72,48,72)
field.minFilter=field.magFilter=T.LinearFilter;field.needsUpdate=true
const reflected=new T.WebGLRenderTarget(960,540,{type:T.UnsignedByteType}),eye=new T.PerspectiveCamera()
const U={winterGI:{value:field},bounce:{value:1},winterTime:{value:0},poolView:{value:new T.Matrix4()},poolTex:{value:reflected.texture}}
const sampler=new T.TextureLoader()
for(const [i,key] of ['rock_wall_08','snow_02'].entries())for(const suffix of ['Diffuse','nor_gl','Rough']){
 const tex=sampler.load(PARKTEXTURES[key+'_'+suffix])
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
 if(suffix==='Diffuse')tex.colorSpace=T.SRGBColorSpace
 U['surf'+i+suffix]={value:tex}
}
export const sunGrid=new T.Data3DTexture(Uint8Array.from(atob(SUNFIELD),c=>c.charCodeAt(0)),72,48,72)
sunGrid.format=T.RedFormat;sunGrid.minFilter=sunGrid.magFilter=T.LinearFilter;sunGrid.needsUpdate=true
U.sunVol={value:sunGrid}
const hidden=new Set()
const dir=new T.Vector3(),screen=new T.Vector2(),skip=[]
const previousPosition=new T.Vector3(),previousRotation=new T.Quaternion(),previousLens=new T.Matrix4()
let updates=0,reused=0,lastUpdate=-Infinity,lastGI=-1,previousCalls=0,previousTriangles=0
export function reflectionStats(){
 return {mirrorSize:[reflected.width,reflected.height],mirrorUpdates:updates,mirrorReuses:reused,
         mirrorCalls:previousCalls,mirrorTriangles:previousTriangles}
}
export function toggleGI(){U.bounce.value=1-U.bounce.value;return U.bounce.value}
export function dressWinter(root,dynamic=false){
 root.traverse(o=>{
 let m=o.material
 if(!m?.isMeshStandardMaterial)return
 const hex=m.color.getHex(),lake=hex===0x217b99,ground=hex===0x739266||hex===0xc7a58a
 if(lake||ground)hidden.add(o)
 if(m.userData.frost)return
 m.userData.frost=true
 const prev=m.onBeforeCompile,id=m.customProgramCacheKey()
 m.customProgramCacheKey=()=>id+'frost'+lake+ground+dynamic
 m.onBeforeCompile=function(s,r){
 prev.call(this,s,r);Object.assign(s.uniforms,U)
 s.vertexShader='varying vec3 fp;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 #ifdef USE_INSTANCING
 fp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 #else
 fp=(modelMatrix*vec4(transformed,1.)).xyz;
 #endif
 `)
 s.fragmentShader=`varying vec3 fp;
 uniform highp sampler3D winterGI,sunVol;
 uniform float bounce,winterTime;
 uniform mat4 poolView;
uniform sampler2D surf0Diffuse,surf0nor_gl,surf0Rough,surf1Diffuse,surf1nor_gl,surf1Rough;
 uniform sampler2D poolTex;
 float grit(vec2 p){vec3 h=fract(p.xyx*vec3(.1031,.103,.0973));h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);}
 float fb(vec2 p){vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(grit(q),grit(q+vec2(1,0)),f.x),mix(grit(q+vec2(0,1)),grit(q+1.),f.x),f.y);}
 `+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 wn=inverseTransformDirection(normal,viewMatrix);
 vec2 uvF=abs(wn.y)>.64?fp.xz:vec2(abs(wn.x)>.65?fp.z:fp.x,fp.y);
 float fA=fb(uvF*2.2),fB=fb(uvF*16.),fC=fb(uvF*71.);
 float lumF=dot(diffuseColor.rgb,vec3(.26,.64,.1));
 diffuseColor.rgb=mix(vec3(lumF),diffuseColor.rgb,.58)*(.63+.32*fA+.23*fB+.17*fC);
 float cover=0.,wet=0.;
 `+(lake?`
 diffuseColor.rgb=vec3(.014,.072,.085);
 roughnessFactor=.21; wet=1.;
 `:dynamic?`
 roughnessFactor=clamp(.45+.38*fB-metalnessFactor*.3,.18,.98);
 diffuseColor.rgb*=.82+.24*fC;
 `:`
 float copper=smoothstep(.10,.36,diffuseColor.r-diffuseColor.b)*smoothstep(.23,.65,diffuseColor.g);
 float wallF=(1.-smoothstep(.23,.55,abs(wn.y)))*(1.-metalnessFactor)*smoothstep(.075,.3,lumF);
 vec2 brickF=uvF*vec2(2.8,6.3);brickF.x+=.5*mod(floor(brickF.y),2.);
 vec2 jointsF=abs(fract(brickF)-.5);
 float reliefF=(1.-smoothstep(.411,.5,max(jointsF.x,jointsF.y)+.04*(fC-.5)))*wallF;
 diffuseColor.rgb*=1.-.36*wallF+reliefF*(.18+.32*grit(floor(brickF)));
 diffuseColor.rgb*=mix(vec3(1.),vec3(.49,.52,.53),wallF*(1.-copper));
 float weatherF=fb(fp.xz*.69)*.53+.29*fA+.13*fB+.05*fC;
 cover=smoothstep(.34,.77,wn.y+.42*(weatherF-.5))*smoothstep(.19,.54,weatherF);
 if(fp.y<.12){
 float band=abs(length(fp.xz)-9.15);
 float lane=1.-smoothstep(.22,.62,band);
 cover=smoothstep(.33,.54,weatherF-.18*lane);
 wet=(1.-cover)*smoothstep(.29,.18+.27,1.-weatherF);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.068,.083),wet*.81);
 }
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.63,.77,.93)*(.74+.42*fB+.12*fC),cover);
 roughnessFactor=mix(mix(roughnessFactor,.87,cover),.16,wet);
 metalnessFactor*=1.-cover;
 vec2 rockUV=uvF*vec2(.41,.54);
 vec2 snowUV=uvF*.36;
 vec3 stoneD=texture2D(surf0Diffuse,rockUV).rgb;
 vec3 snowD=texture2D(surf1Diffuse,snowUV).rgb;
 float stoneMix=(1.-cover)*(1.-wet)*max(wallF,.65*(1.-step(.12,fp.y)));
 diffuseColor.rgb=mix(diffuseColor.rgb,stoneD*vec3(.88,.87,.83),stoneMix*.82);
 diffuseColor.rgb*=mix(vec3(1.),snowD*1.25+.11,cover);
 roughnessFactor=mix(roughnessFactor,texture2D(surf0Rough,rockUV).r,stoneMix);
 roughnessFactor=mix(roughnessFactor,texture2D(surf1Rough,snowUV).r,cover);
 vec2 slopes=(texture2D(surf0nor_gl,rockUV).rg-.5)*stoneMix*.85+(texture2D(surf1nor_gl,snowUV).rg-.5)*cover*.62;
 vec3 tang=abs(wn.y)>.64?vec3(1,0,0):normalize(cross(vec3(0,1,0),wn));
 normal=normalize(normal+mat3(viewMatrix)*(tang*slopes.x+cross(wn,tang)*slopes.y));
 float bumpF=.003*reliefF+.0017*fB+.00072*fC;
 vec3 dvX=dFdx(-vViewPosition),dvY=dFdy(-vViewPosition),rrX=cross(dvY,normal),rrY=cross(normal,dvX);
 float dd=dot(dvX,rrX);
 normal=normalize(normal-sign(dd)*(dFdx(bumpF)*rrX+dFdy(bumpF)*rrY)/max(.000001,abs(dd)));
 `)).replace('#include <opaque_fragment>',`
 vec3 probe=(fp+.21*wn+vec3(9.,.125,9.))/vec3(18.,12.,18.);
 float fadeF=1.-smoothstep(.41,.5,max(abs(probe.x-.5),abs(probe.z-.5)));
 vec4 gi=texture(winterGI,clamp(probe,0.,1.));
 outgoingLight*=mix(1.,.54+.46*gi.a,fadeF);
 outgoingLight+=bounce*fadeF*diffuseColor.rgb*gi.rgb*gi.rgb*1.45;
 `+(ground||lake?`
 vec3 viewF=normalize(cameraPosition-fp);
 float tm=winterTime;
 // Attenuate high frequency capillaries as their footprints become subpixel.
 float footprint=max(length(dFdx(fp.xz)),length(dFdy(fp.xz)));
 float fineWater=1.-smoothstep(.016,.11,footprint);
 vec2 waveUv=fp.xz*vec2(4.7,12.);
 vec2 rip=vec2(fb(waveUv+vec2(tm*.71,-tm)),fb(waveUv*1.91+vec2(-tm*.92,tm*.83)))-.5;
 rip*=.25+.75*fineWater;
 vec2 swell=sin(vec2(dot(fp.xz,vec2(2.9,6.2)),dot(fp.xz,vec2(-5.6,2.2)))+tm*vec2(.93,-1.28));
 rip+=.195*swell+.22*fineWater*sin(fp.zx*vec2(22.,6.)+tm*1.6+fA*4.);
 // The shoreline fades into a rim of suspended ice. World coordinates keep
 // the ice anchored as the camera pans, while the water follows the wind.
 `+(lake?`
 float iceEdge=length((fp.xz-vec2(7.384615,7.076923))/vec2(5.53846,8.0));
 float ice=smoothstep(.933,1.016,iceEdge+.053*(fA-.5)+.03*(fB-.5));
 rip*=1.-.93*ice;
 outgoingLight=mix(outgoingLight,vec3(.19,.283,.34)*(.63+.55*fB+.2*fC),ice*.88);
 wet*=1.-.83*ice;
 `:'')+`
 vec4 ref=poolView*vec4(fp.x,-.097,fp.z,1.);
 vec2 stF=ref.xy/ref.w*.5+.5;
 float causticF=pow(max(0.,1.-abs(sin(waveUv.x+2.*rip.x+tm*.42)+cos(waveUv.y*.4+tm*.6+2.*rip.y))),6.);
 outgoingLight+=wet*vec3(.012,.055,.061)*causticF*fineWater;
 vec3 mirrorF=texture2D(poolTex,clamp(stF+rip*`+(lake?'.011':'.003')+`,0.,1.)).rgb;
 vec3 waveN=normalize(vec3(.082*rip.x,1.,.14*rip.y));
 float fres=.17+.81*pow(1.-clamp(dot(viewF,waveN),0.,1.),4.);
 vec3 ray=reflect(-viewF,waveN);
 float spec=pow(max(0.,dot(ray,normalize(vec3(-11.,8.,-18.)))),360.);
 outgoingLight=mix(outgoingLight,mirrorF*.92,wet*min(.94,fres+.16));
 outgoingLight+=wet*vec3(3.5,2.,.84)*spec*texture(sunVol,clamp(probe,0.,1.)).r;
 `:'')+`
 #include <opaque_fragment>`)
 }
 m.needsUpdate=true
 })
}
export function reflection(renderer,scene,cam,t,q){
 U.winterTime.value=t
 renderer.getDrawingBufferSize(screen)
 if(screen.x<1||screen.y<1)return
 // Cap the longer edge even on a tall, narrow folded viewport.
 const scale=Math.min(q<.78?.62:.80,(q<.78?720:1200)/Math.max(screen.x,screen.y))
 const width=Math.max(1,Math.round(screen.x*scale)),height=Math.max(1,Math.round(screen.y*scale))
 const now=performance.now(),wide=cam.position.y>11
 const stable=previousPosition.distanceToSquared(cam.position)<(wide?.0025:.00016)
   &&1-Math.abs(previousRotation.dot(cam.quaternion))<.00000032
   &&previousLens.equals(cam.projectionMatrix)
 previousCalls=previousTriangles=0
 // Preserve the view matrix paired with the previous color buffer. The
 // water normals always move at the main frame rate, even between captures.
 const interval=wide?(q<.78?48:31):22
 if(stable&&now-lastUpdate<interval&&lastGI===U.bounce.value&&!renderer.shadowMap.needsUpdate
    &&width===reflected.width&&height===reflected.height){
   reused++;return
 }
 reflected.setSize(width,height)
 eye.copy(cam);eye.position.y=-.194-cam.position.y
 cam.getWorldDirection(dir);dir.y*=-1
 eye.up.setFromMatrixColumn(cam.matrixWorld,1);eye.up.y*=-1
 eye.lookAt(dir.add(eye.position));eye.updateMatrixWorld()
 U.poolView.value.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse)
 const prior=renderer.getRenderTarget()
 skip.length=0
 for(const o of hidden)if(o.visible){skip.push(o);o.visible=false}
 try{
  renderer.setRenderTarget(reflected);renderer.render(scene,eye)
  previousCalls=renderer.info.render.calls;previousTriangles=renderer.info.render.triangles
  previousPosition.copy(cam.position);previousRotation.copy(cam.quaternion)
  previousLens.copy(cam.projectionMatrix);lastUpdate=now;lastGI=U.bounce.value;updates++
 }finally{
  renderer.setRenderTarget(prior)
  for(const o of skip)o.visible=true
 }
}


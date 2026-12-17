import * as T from 'three'
// World units here are the original, unscaled park coordinates.
const weather={value:0},wind={value:0}
export function magicHour(root){
 const mats=new Set()
 root.traverse(o=>{
  if(!o.isMesh||!o.material.color||mats.has(o.material))return
  const m=o.material; mats.add(m)
  const c=m.color.getHex(),meadow=c===0x739266,lake=c===0x217b99
  const leaf=[0x305f52,0x467764,0x5d8e6c,0x76966f,0x96aa76].includes(c)
  const roof=c===0x446bbf||c===0x253e87
  if(!(meadow||lake||leaf||roof))return
  const original=m.onBeforeCompile
  m.customProgramCacheKey=()=>String(c)+'seasons'
  m.onBeforeCompile=function(s,r){
   original.call(this,s,r)
   s.uniforms.season=weather;s.uniforms.swayTime=wind
   s.vertexShader='varying vec3 rawPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrawPoint=position;')
   s.fragmentShader=`varying vec3 rawPoint;uniform float season,swayTime;
    float hashField(vec2 p){vec3 r=fract(p.xyx*vec3(.1031,.103,.0973));r+=dot(r,r.yzx+33.3);return fract((r.x+r.y)*r.z);}
    float drift(vec2 p){
     vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);
     return mix(mix(hashField(i),hashField(i+vec2(1,0)),a.x),mix(hashField(i+vec2(0,1)),hashField(i+vec2(1,1)),a.x),a.y);
    }
`+s.fragmentShader.replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    vec2 meadowUV=rawPoint.xz;
    vec2 town=(meadowUV+vec2(0.,20.))/3.25;
    float patchN=drift(meadowUV*.103)*.65+drift(meadowUV*.33)*.35;
    float snow=1.-step(.5,abs(season-1.));
    float plum=step(1.5,season);
   `+(meadow?`
    float grainN=drift(meadowUV*1.97);
    float cloud=drift(meadowUV*.032+vec2(swayTime*.018,0.));
    float shadow=1.-.35*smoothstep(.49,.75,cloud);
    float foot=max(abs(town.x)-5.2,abs(town.y)-4.4);
    float rail=abs(length(town)-9.15);
    float stone=1.-smoothstep(.72,1.42,foot+patchN*.43);
    float sand=1.-smoothstep(.09,.41,rail+(patchN-.5)*.42);
    vec2 paving=vec2(town.x+floor(town.y*3.5)*.235,town.y)*vec2(2.12,3.5);
    vec2 joints=abs(fract(paving)-.5);
    float mortar=smoothstep(.42,.49,max(joints.x,joints.y));
    vec3 rock=mix(vec3(.195,.144,.107),vec3(.35,.257,.19),hashField(floor(paving)))*(.95-.36*mortar);
    vec3 fieldColour=diffuseColor.rgb*mix(vec3(.51,.78,.7),vec3(1.69,1.37,.6),smoothstep(.16,.86,patchN));
    fieldColour=mix(fieldColour,vec3(.109,.052,.162)*(.45+patchN),plum*.71);
    fieldColour=mix(fieldColour,vec3(.68,.815,.925)*(.72+.39*grainN),snow*smoothstep(.17,.54,patchN));
    fieldColour=mix(fieldColour,rock,sand*.36+stone*.73);
    float shore=length((meadowUV-vec2(24.,3.))/vec2(18.,26.));
    fieldColour=mix(fieldColour,vec3(.37,.26,.146)*(.64+grainN*.46),1.-smoothstep(1.,1.083,shore+.023*(patchN-.5)));
    diffuseColor.rgb=fieldColour*shadow*(.89+grainN*.25)*mix(.58,1.,smoothstep(-.4,.8,foot));
   `:lake?`
    vec2 st=(meadowUV-vec2(24.,3.))/vec2(18.,26.);
    float border=length(st);
    float glint=drift(vec2(meadowUV.x*.59,meadowUV.y*5.+swayTime*.7));
    float deep=smoothstep(.23,1.,border+.062*patchN);
    vec3 waterC=mix(vec3(.006,.073,.138),vec3(.045,.439,.424),deep);
    waterC=mix(waterC,vec3(.18,.54,.69),snow*.54);
    waterC=mix(waterC,vec3(.082,.028,.198),plum*.65);
    float crest=smoothstep(.946,1.012,border+glint*.042-.012*sin(53.*border-2.*swayTime));
    vec3 reflectC=vec3(1.,.58,.22)*smoothstep(.72,.97,glint)*exp(-abs(st.x+.27+.09*sin(st.y*3.))*3.);
    diffuseColor.rgb=mix(waterC,diffuseColor.rgb,.24)+crest*vec3(.29,.42,.4)+reflectC;
    roughnessFactor=.42;
   `:leaf?`
    float top=smoothstep(.42,.82,rawPoint.y*.055+.17+patchN*.49);
    diffuseColor.rgb*=mix(vec3(.64,.72,.89),vec3(1.36,1.19,.72),patchN);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.83,.97),snow*top);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.047,.156),plum*top*.76);
   `:`
    diffuseColor.rgb*=vec3(.73,1.14,1.28)*(.79+.38*patchN);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.59,.75,.9),snow*smoothstep(.49,.81,patchN)*.72);
   `))
  }
 })
 return (seconds,stage)=>{weather.value=stage;wind.value=seconds}
}


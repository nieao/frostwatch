import * as T from 'three'

// Keeps the existing terrain, fog, shadows and battle RNG untouched.
// Particles use local game units and test against the real depth buffer.
export function addWeather(scene){
 const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
 let seed=0x68b92
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const U={clock:{value:0},season:{value:0},pressure:{value:0},flash:{value:0},
   closeView:{value:0},gain:{value:1},tint:{value:new T.Color()}}
 const blend={transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending}
 const geo=new T.BufferGeometry(),count=3500
 const xyz=new Float32Array(count*3),seeds=new Float32Array(count*2)
 // First 96 points are peripheral for chase shots. Fill a sparse inner
 // ring only on wider views. No particles spawn directly above the keep.
 for(let i=0;i<count;i++){
   const angle=i*2.39996323,r=i<96?16+random()*9:2.+random()*21
   xyz[3*i]=r*Math.cos(angle);xyz[3*i+1]=random();xyz[3*i+2]=r*Math.sin(angle)
   seeds[2*i]=random();seeds[2*i+1]=random()
 }
 geo.setAttribute('position',new T.BufferAttribute(xyz,3))
 geo.setAttribute('grain',new T.BufferAttribute(seeds,2))
 const dust=new T.Points(geo,new T.ShaderMaterial({...blend,uniforms:U,
 vertexShader:`
 attribute vec2 grain;
 uniform float clock,season,pressure,flash,closeView,gain;
 varying vec3 hue;
 varying float opacity;
 varying float flake;
 varying vec2 gustAxis;
 varying float focus;
 void main(){
   float seed=grain.x*6.2831853,rate=grain.y;
   float a=clock*(.55+.47*rate)+seed;
   vec3 p=position;
   float size;
   gustAxis=vec2(1.,0.);
   flake=0.;
   if(season<.5){
     // Warm fireflies pulse independently above the outer gardens.
     p.y=.36+1.84*position.y+.26*sin(1.8*a);
     p.xz+=vec2(.51*cos(a),.66*sin(.7*a+seed));
     hue=mix(vec3(1.,.45,.085),vec3(.76,1.,.22),grain.x);
     opacity=.52+.39*sin(2.9*a+seed);
     size=6.+rate*6.;
   }else if(season<1.5){
     // Velocity scales with grain size. A spatially coherent gust passes
     // across the keep while the individual flakes tumble out of phase.
     float life=fract(position.y-clock*(.039+.058*rate));
     p.y=.12+life*12.;
     float band=clock*1.13-position.z*.31+position.x*.23;
     float gust=sin(band)+.24*sin(2.17*band);
     p.xz+=vec2((.5-life)*2.4+.31*sin(a)+.62*gust,.32*cos(a+seed)+.23*sin(band));
     float tilt=.19+.45*cos(band)+.21*cos(a);
     gustAxis=vec2(cos(tilt),sin(tilt));
     float forwardScatter=pow(max(0.,dot(normalize(p-cameraPosition),normalize(vec3(-11.,8.,-18.)))),8.);
     float flutter=pow(abs(cos(a*2.4+grain.x*8.)),8.);
     hue=mix(vec3(.63,.79,1.),vec3(1.9,1.47,.86),forwardScatter);
     hue*=.61+.67*flutter+.36*forwardScatter;
     opacity=(1.-smoothstep(.85,1.,life))*smoothstep(0.,.13,life)*.72;
     size=.84+rate*1.74+.54*flutter;
     flake=1.;
   }else{
     // Ember lift, fading before the loop resets.
     float life=fract(position.y+clock*(.096+.101*rate));
     p.y=.16+life*7.;
     p.xz+=vec2(.74*sin(a*1.4),.57*cos(a*1.4));
     hue=mix(vec3(1.,.22,.077),vec3(.59,.29,1.),smoothstep(.32,.77,grain.x));
     opacity=smoothstep(0.,.19,life)*(1.-smoothstep(.42,1.,life));
     size=4.+rate*6.;
   }
   vec4 mv=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*mv;
   float dist=max(.1,-mv.z);
   vec2 uv=gl_Position.xy/max(.1,gl_Position.w);
   float centre=smoothstep(.17,.74,length(uv));
   float mask=mix(.39+.61*centre,centre,closeView);
   focus=smoothstep(1.6,7.8,dist);
   opacity*=gain*mask*smoothstep(.72,4.3,dist)*(1.-smoothstep(58.,95.,dist));
   opacity*=.82+.27*pressure+.17*flash;
   gl_PointSize=clamp(size*32./dist,1.4,mix(17.,5.,closeView));
 }`,
 fragmentShader:`
 varying vec3 hue;
 varying float opacity;
 varying float flake;
 varying vec2 gustAxis;
 varying float focus;
 void main(){
   vec2 v=gl_PointCoord*2.-1.;
   v=mat2(gustAxis.x,-gustAxis.y,gustAxis.y,gustAxis.x)*v;
   v.x*=1.+flake*focus*.56;float d=dot(v,v);
   float halo=max(0.,1.-d);
   float core=1.-smoothstep(.0,.095+d*.02,d);
   float alpha=mix(core*1.9+halo*halo*.36,mix(.23*halo,halo*halo*1.51,focus),flake);
   gl_FragColor=vec4(hue,min(1.,opacity*alpha));
 }`}))
 dust.name='Weather · drifting light';dust.frustumCulled=false
 scene.add(dust)
 const palettes=[0xffda82,0x72cfff,0xf488c6]
 const density=[336,3500,468]
 function tick(seconds,map,quality=1,tracking=false,u){
   const k=map===1||map===2?map:0
   const q=Number.isFinite(quality)?quality:1,quiet=!!motion?.matches
   const wave=Math.max(1,Math.min(8,u?.[2]||1))
   const pressure=u?.[4]===1?Math.min(1,.10+wave*.061+(u[19]>0?.29:0)+(u[1]<=6?.12:0)):0
   // The frost front is driven by the existing cooldown, not a new timer.
   // One soft afterglow per discharge. No strobe or full-screen flash.
   const remaining=Math.min(18,Math.max(0,u?.[8]||0))
   const flare=quiet||tracking?0:Math.max(0,(remaining-16.6)/1.4)
   U.clock.value=quiet||!Number.isFinite(seconds)?0:seconds
   U.season.value=k;U.pressure.value=quiet?0:pressure;U.flash.value=flare*flare
   U.closeView.value=tracking?1:0
   U.gain.value=(tracking?.36:quiet?.54:1)*(q<.7?.82:1)
   U.tint.value.setHex(palettes[k])
   const total=tracking?460:quiet?96:Math.round(density[k]*(q<=.65?.22:q<=.72?.42:q<.96?.72:1))
   geo.setDrawRange(0,total)
   dust.visible=q>0&&!(tracking&&(q<=.72||quiet))

 }
 tick(0,0)
 return tick
}


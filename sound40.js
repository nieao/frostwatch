// Deterministic Foley bank with baked stereo early reflections. Synthesise once per context, never per frame.
// Playback and equal-power panning run in the native Web Audio graph.
function bank40(ctx){
 const bank={},sr=22050,{exp,abs,min,max}=Math
 const waveTable=new Float32Array(8192)
 for(let i=0;i<8192;i++)waveTable[i]=Math.sin(i*2*Math.PI/8192)
 const sin=phase=>waveTable[(phase|0)&8191]
 let seed=39
 function clip(name,len,write){
   // Bake asymmetric courtyard returns once, not a live reverberator per voice.
   const wide=['rail','whistle','howl','brick','crash','embers','echo','wind','meteor','frost','cheer','alarm','build','restore'].includes(name)
   const buf=ctx.createBuffer(wide?2:1,Math.round(len*sr),sr),a=buf.getChannelData(0)
   function layer(start,dur,amp,f0,f1,air=0,trem=0,rate=0,decay=2,attack=.007){
     let ph=0,lp=0,hp=0,envScale=1
     const attenuate=exp(-decay/(sr*dur))
     const begin=Math.floor(start*sr),end=min(a.length,begin+Math.floor(dur*sr))
     for(let i=begin;i<end;i++){
       const t=(i-begin)/sr,p=t/dur
       const env=min(1,t/attack,(end-i-1)/(.023*sr))*envScale
       envScale*=attenuate
       const q=1-p,frequency=f1+(f0-f1)*q*q*q
       const vib=trem?sin(8192*rate*t):0
       ph+=8192*frequency/sr*(1+trem*vib)
       seed=(Math.imul(seed,1664525)+1013904223)>>>0
       const rnd=seed/2147483648-1
       lp+=min(.95,frequency*5/sr)*(rnd-lp);hp+=.045*(lp-hp)
       const wave=(1-air)*(sin(ph)+.19*sin(ph*2.006)+.074*sin(ph*3.011))
       a[i]+=amp*env*(wave+air*(lp-hp)*2.1)*(trem?(.84+.16*vib):1)
     }
   }
   write(layer,a)
   let peak=.01
   for(const x of a)peak=max(peak,abs(x))
   for(let i=0;i<a.length;i++)a[i]=a[i]*1.74/(peak+abs(a[i]))
   if(wide){
     const right=buf.getChannelData(1)
     // Read the original dry samples in reverse order, avoiding feedback.
     const d1=Math.round(sr*.0193),d2=Math.round(sr*.0347),d3=Math.round(sr*.061)
     const w=name==='echo'?.38:name==='alarm'?.12:.21
     for(let i=a.length-1;i>=0;i--){
       const dry=a[i],wet=Math.min(1,(a.length-1-i)/970)*w
       const A=i>=d1?a[i-d1]:0,B=i>=d2?a[i-d2]:0,C=i>=d3?a[i-d3]:0
       right[i]=.93*dry+wet*(B+.31*C)
       a[i]=.93*dry+wet*(A+.48*C)
     }
   }
   bank[name]=buf
 }
 clip('rail',1.6,(L,a)=>{
   air(a,0,1.6,.25,52,515,.07,.035)
   for(let i=0;i<4;i++){
     const t=.4*i
     air(a,t,.21,.34,315,1750,4,.002)
     air(a,t+.073,.17,.275,600,3600,5,.001)
     L(t+.014,.32,.105,921,907,.02,.003,13,5,.002)
   }
   for(let i=0;i<8;i++){
     const t=i*.2
     L(t,.195,.34,132,61,.24,0,0,3)
     L(t+.022,.088,.26,2100,530,.88,0,0,5,.002)
     L(t+.093,.092,.16,615,293,.48)
     if(!(i%2))L(t+.01,.376,.15,4150,610,1,.16,7,2,.048)
   }
   L(0,1.6,.19,65,64,.14,.016,10,.02,.04)
 })
 clip('whistle',1.58,L=>{
   for(const f of [493,620,739]){
     L(0,.34,.45,f*.89,f,.054,.012,5,.25,.048)
     L(.394,1.15,.5,f,f*.924,.07,.012,5.8,.6,.104)
   }
   L(.03,1.47,.23,3410,1270,1,.17,4,1,.12)
 })
 clip('howl',1.08,L=>{
   L(0,.33,.63,103,297,.12,.079,8,.14,.09)
   L(.27,.79,.87,303,93,.076,.091,7,1.6,.062)
   L(.27,.73,.28,588,209,.18,.094,7,2.4,.12)
 })
 const crunch=L=>{
   for(let i=0;i<11;i++){
     const t=.063+i*i*.006
     L(t,.145,.51-i*.031,620+i%4*272,162+i*22,.64,0,0,5,.0017)
   }
 }
 clip('brick',.87,(L,a)=>{
   L(0,.28,.86,244,83,.35);crunch(L)
   air(a,0,.108,.79,400,4000,4,.001)
   air(a,.018,.49,1.68,77,379,5,.007)
   grit(a,.113,.57,.57,14)
 })
 // A gate hit must read above low drums on phone speakers. Two uneven
 // bell strikes, with the detuned minor third and twelfth of cast bronze.
 clip('alarm',1.32,(L,a)=>{
   for(const t of [0,.274]){
     air(a,t,.074,.50,830,6300,6,.001)
     for(const [f,k] of [[293.67,.39],[587.33,.73],[703,.44],[884,.33],[1175,.25],[1549,.11],[2470,.08]]){
       L(t,.94,k,f*1.002,f,.005,.0006,5,3.2,.003)
     }
   }
 })
 clip('build',.88,(L,a)=>{
   for(let i=0;i<3;i++){
     const t=i*.091
     air(a,t,.23,.94,120,1650,5,.003)
     L(t,.186,.59,228+i*31,94+i*25,.13,.01,17,4,.003)
   }
   grit(a,.1,.51,.34,10)
   chimes((t,...args)=>L(t+.21,...args),[587,880],.49,.085)
 })
 clip('restore',1.16,(L,a)=>{
   air(a,.03,.69,.54,1120,5780,1,.23)
   chimes(L,[440,587.33,880,1174.66],.79,.095)
 })
 clip('crash',1.16,L=>{
   L(0,1.12,1.04,178,46,.13,.092,19,4)
   L(0,.61,.92,3390,254,1,.19,17,4,.002);crunch(L)
 })
 function chimes(L,notes,d,step){
   notes.forEach((f,i)=>{
     L(i*step,d,.56,f*1.01,f,.005,.003,4,4,.002)
     L(i*step,d*.52,.23,f*2.38,f*2.38,.03,0,0,6,.001)
   })
 }
 clip('shard',.88,L=>{L(0,.18,.48,4200,700,1);chimes(L,[2489,2093,3322,1479,1760,987],.49,.046)})
 clip('chain',1.16,L=>{
   for(let i=0;i<4;i++){
     L(i*.082,.158,.83,3990,422,.81,.32,52,5,.001)
     L(i*.082,.16,.37,1500+i*121,197,.1,.24,96,5,.002)
   }
   L(.173,.965,.94,140,48,.15,.17,23,3)
 })
 clip('wind',2.14,L=>{
   L(0,2.13,.78,830,2380,1,.7,2.4,.25,.24)
   L(0,2.08,.19,159,511,.2,.24,2.4,.08,.45)
   L(.84,1.24,.18,694,128,.17,.28,2.4,1,.36)
 })
 clip('meteor',1.58,L=>{
   for(let i=0;i<4;i++){
     const t=.185*i
     L(t,.41,.36,1470,132,.25,.014,7,.46,.081)
     L(t+.36,.641,.84,207,56,.12,.07,21,3)
     L(t+.36,.52,.62,2470,238,1,.16,16,4)
   }
 })
 clip('halo',2.24,L=>{
   chimes(L,[523,659,784,988,1175,1568],1.39,.127)
   for(const f of [261,392,659])L(.08,2.12,.26,f*.99,f,0,.007,5,.74,.35)
 })
 clip('frost',1.62,L=>{
   L(0,.51,.63,2980,471,.86,.39,57,4,.002)
   L(.026,.53,.61,144,55,.02)
   chimes(L,[1976,1480,1175,988,740,1480,2349],.854,.081)
 })
 // The spark shower and the pressure wave have different arrival times.
 // Difference of two one-pole filters isolates a band without an FFT.
 function air(a,start,len,gain,lo,hi,fall,attack=.002){
   const i0=Math.floor(start*sr),end=min(a.length,i0+Math.floor(len*sr))
   const U=1-exp(-6.283*hi/sr),D=1-exp(-6.283*lo/sr),f=exp(-fall/(len*sr))
   let h=0,l=0,amp=gain
   for(let i=i0;i<end;i++){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0
     const x=seed/2147483648-1
     h+=U*(x-h);l+=D*(x-l)
     a[i]+=(h-l)*amp*min(1,(i-i0)/(attack*sr),(end-i)/(.014*sr));amp*=f
   }
 }
 function grit(a,t,d,k,n){
   for(let i=0;i<n;i++){
     const f=i/n,b=t+d*(f+.024*sin(i*4921)),hz=440+2150*abs(sin(4855*i+957))
     air(a,b,.03+.084*(1-f),k*(1-.71*f),hz*.56,hz*3.5,5,.0006)
     air(a,b+.008,.096,k*.56,hz*.18,hz,6,.001)
   }
 }
 clip('pop',.64,(L,a)=>{
   air(a,0,.21,1.18,185,3950,5)
   L(.003,.19,.57,327,102,.12,0,0,4,.001)
   L(.038,.125,.26,664,231,.14,.02,38,3,.003)
   grit(a,.064,.38,.49,9)
   L(.155,.275,.095,1264,1308,.04,0,0,4,.003)
 })
 clip('snap',.76,(L,a)=>{
   air(a,0,.14,1,510,6600,6,.0007);air(a,.007,.38,1.75,90,810,6)
   L(.008,.24,.39,196,76,.1,0,0,4,.002)
   grit(a,.04,.53,.52,13)
 })
 clip('launch',.86,(L,a)=>{
   air(a,0,.33,.99,100,3500,6);air(a,.065,.72,1.02,110,2200,.35,.55)
   air(a,.49,.3,.58,770,6800,.34,.26)
   L(0,.22,.51,270,91,.13,0,0,4,.002)
   L(.034,.709,.235,2270,417,.18,.019,22,.81,.054)
   L(.02,.73,.105,3131,631,.19,.015,29,.97,.11)
   L(.18,.61,.48,110,365,.32,.036,13,.08,.51)
 })
 clip('boom',2.32,(L,a)=>{
   // Crack, punch on small speakers, then a much slower rolling low end.
   air(a,0,.135,2.23,570,7600,7,.00065)
   air(a,.005,.315,3.26,140,2800,5,.002)
   air(a,.012,.78,5.1,74,558,4,.009)
   air(a,.027,2.24,5.1,31,166,4,.068)
   L(.006,.172,1.22,258,92,.08,0,0,3,.002)
   L(.017,.53,.94,163,74,.09,.023,39,4,.009)
   L(.034,1.39,1.31,83,39,.03,.017,11,4.5,.018)
   L(.067,.54,.47,305,143,.26,.026,19,5,.014)
   for(const t of [.114,.218,.401,.673]){
     air(a,t,.56,2.38/(1+4*t),87,1390,5)
     air(a,t+.03,.86,3.35/(1+3*t),52,286,5,.018)
   }
   grit(a,.136,.91,.64,23)
 })
 clip('embers',1.82,(L,a)=>{
   // High flying fragments, falling glass beads and small secondary bounces.
   grit(a,.09,.94,.63,21)
   for(let j=0;j<7;j++){
     const t=.18+j*.16,hz=[1175,1760,2349,1568,2093,1318,2637][j]
     air(a,t,.16,.57,400,7100,6)
     L(t,.29,.11,hz,hz*.98,.045,.006,17,5,.001)
     L(t+.072,.12,.048,hz*.82,hz*.8,.06,0,0,5,.001)
   }
   air(a,.24,1.5,.35,1000,8000,3,.085)
 })
 clip('echo',2.46,(L,a)=>{
   for(const t of [.07,.169,.32,.55,.785]){
     air(a,t,.55,1.4/(1+4*t),105,1240,4,.009)
     air(a,t+.013,1.57,3/(1+2*t),48,299,4,.034)
   }
   grit(a,.225,1.28,.27,17)
 })
 clip('rush',1.94,(L,a)=>{
   air(a,0,1.52,2.48,55,493,.25,1.38)
   air(a,.81,.71,.71,421,4900,.3,.68)
   L(.07,1.46,.27,49,163,.18,.024,9,.02,1.15)
   L(0,.36,.51,141,46,.09,0,0,4)
 })
 clip('clash',.46,(L,a)=>{
   air(a,0,.177,.72,310,5900,7)
   L(.001,.21,.5,310,102,.26,0,0,5,.001)
   for(const f of [910,1472,2433])L(.014,.39,.13,f,f*.97,.023,0,0,6,.001)
 })
 clip('cheer',3.22,(L,a)=>{
   chimes(L,[392,523,659,784,1047,1319],1.52,.134)
   for(let i=0;i<7;i++){
     const t=.68+i*.217
     air(a,t,.38,1.45,100,3180,6)
     L(t,.51,.47,161+i*11,59,.16,0,0,5)
     grit(a,t+.07,.52,.43,8)
   }
 })

 return bank
}

export function sound40(ctx){
 const bank=bank40(ctx),master=ctx.createGain(),voices=new Set(),ice=new Map()
 master.gain.value=.74;master.connect(ctx.destination)
 // Keep overlapping impact peaks under control before the recording tap.
 const bus=ctx.createDynamicsCompressor?.()||master
 if(bus!==master){
   bus.threshold.value=-9;bus.knee.value=5;bus.ratio.value=9
   bus.attack.value=.002;bus.release.value=.126;bus.connect(master)
 }
 const counts={},prev=new Float32Array(320),kinds=['','chain','wind','meteor','halo','frost']
 const panOK=typeof ctx.createStereoPanner==='function'
 let focus=0,lastClash=0,serial=0,flight=null,trainDist=0
 let alarmReady=0,alarmFocus=0,skips=0,stoneReady=0
 const important=new Set(['alarm','build','restore','launch','boom','cheer','rush','embers','echo',...kinds])
 const warningGain=()=>Math.max(0,Math.min(1,(alarmFocus-ctx.currentTime)/.31))
 const focusGain=()=>Math.max(warningGain(),Math.min(1,Math.max(0,(focus-ctx.currentTime)/.46)))
 let quiet=false,paused=false,ready=false,train=null,frame=0,whistle=0,howl=0,peak=0
 let cx=0,cy=8,cz=12,rx=1,ry=0,rz=0
 function discard(v){
   if(!voices.delete(v))return
   v.src.onended=null
   if(v===train)train=null
   v.src.stop();v.src.disconnect();v.g.disconnect();v.pan?.disconnect();v.filter?.disconnect()
 }
 function silent(){
   for(const v of voices)discard(v)
   ice.clear()
 }
 function place(v,x,y,z,instant=false){
   const a=x-cx,b=y-cy,c=z-cz,d=Math.hypot(a,b,c)
   v.x=x;v.y=y;v.z=z
   v.az=Math.max(-.86,Math.min(.86,(a*rx+b*ry+c*rz)/Math.max(1,d*.67)))
   const warning=v.name==='alarm'
   if(warning)v.az*=.38
   const distance=warning?Math.min(8,d):d
   v.vol=v.level/(1+.052*distance)*(1-(important.has(v.name)?0:.57)*focusGain())
   if(!warning)v.vol*=1-warningGain()*(v.name==='boom'?.29:.54)
   if(v.filter){
     const cutoff=Math.max(2100,10700/(1+.046*distance))
     if(instant)v.filter.frequency.setValueAtTime(cutoff,ctx.currentTime)
     else if(Math.abs(cutoff-v.cutoff)>65)v.filter.frequency.setTargetAtTime(cutoff,ctx.currentTime,.047)
     if(instant||Math.abs(cutoff-v.cutoff)>65)v.cutoff=cutoff
   }
   const now=ctx.currentTime
   function set(p,k){
     if(instant)p.setValueAtTime(k,now)
     else if(Math.abs(p.value-k)>.001)p.setTargetAtTime(k,now,.031)
   }
   set(v.g.gain,v.vol)
   if(v.pan)set(v.pan.pan,v.az)
 }
 let lastHowl=-Infinity
 function play(name,x,y,z,level,rate=1,loop=false){
   if(quiet||paused||ctx.state==='closed'||!Number.isFinite(x+y+z))return
   if(name==="howl"){if(ctx.currentTime-lastHowl<1.55)level*=.75;lastHowl=ctx.currentTime}
   // Collapse same-burst impacts before allocating a source node.
   if(name==='snap'||name==='pop'){
     let near=0
     for(const v of voices)if((v.name==='snap'||v.name==='pop')&&ctx.currentTime-v.started<.072&&++near>=3){skips++;return}
   }
   if(voices.size>=12){
     let old=[...voices].find(v=>v!==train&&!important.has(v.name))
     if(!old&&!important.has(name))return
     old??=[...voices].find(v=>v!==train&&v.name!=='boom'&&v.name!=='alarm'&&v.name!=='launch')||[...voices].find(v=>v!==train&&v.name!=='alarm')
     if(!old)return
     discard(old)
   }
   const src=ctx.createBufferSource(),g=ctx.createGain(),pan=panOK?ctx.createStereoPanner():null
   const v={src,g,pan,name,level,started:ctx.currentTime}
   src.buffer=bank[name];src.loop=loop;src.playbackRate.value=rate
   if(ctx.createBiquadFilter){
     v.filter=ctx.createBiquadFilter();v.filter.type='lowpass';v.filter.Q.value=-3
     src.connect(v.filter);v.filter.connect(g)
   }else src.connect(g)
   if(pan){g.connect(pan);pan.connect(bus)}else g.connect(bus)
   place(v,x,y,z,true)
   voices.add(v);counts[name]=(counts[name]||0)+1;peak=Math.max(peak,voices.size)
   src.onended=()=>discard(v);src.start()
   return v
 }
 function reset(){
   silent();lastHowl=-Infinity;ready=false;alarmReady=alarmFocus=stoneReady=skips=0;focus=lastClash=serial=trainDist=0;flight=null;paused=false;master.gain.value=quiet?0:.74;frame=0;whistle=howl=peak=0
   for(const k in counts)delete counts[k]
 }
 function mute(flag){
   quiet=!!flag
   master.gain.value=quiet||paused?0:.74
   if(quiet){silent();ready=false;focus=alarmReady=alarmFocus=stoneReady=0}
 }
 function cast(k,x,y,z){
   if(!kinds[k])return
   play(kinds[k],x,y,z,.64)
   if(k===1||k===3)play('echo',x,y,z,.235,k===1?1.14:.79)
   if(k===5)play('embers',x+3,y,z,.105,1.25)
 }
 function cue(name,x,y,z,rate=1){
   if(quiet||paused||ctx.state==='closed')return
   if(name==='boom'){
     for(const v of voices)if(v.name==='boom'&&ctx.currentTime-v.started<.045&&Math.hypot(x-v.x,y-v.y,z-v.z)<.5)return
     focus=ctx.currentTime+.74
     play('boom',x,y,z,.99,rate)
     const sign=(serial++%2)?1:-1
     play('echo',x-5*sign,y+1,z-1,.285,rate*.91)
     play('embers',x+4*sign,y,z+2,.218,rate*1.06)
   }else if(name==='cheer'){
     play('cheer',x,y,z,.68);play('embers',x-5,y,z,.13,.81);play('echo',x+5,y,z,.17,.74)
   }else if(name==='pop'){
     const i=++serial
     play(i%3===0?'snap':'pop',x,y,z,.455,.8+.055*(i*7%9))
   }else play(name,x,y,z,name==='launch'?.63:.45,rate)
 }
 function listen(cam){
   cam.updateWorldMatrix?.(true,false)
   const e=cam.matrixWorld?.elements
   if(e){cx=e[12];cy=e[13];cz=e[14];rx=e[0];ry=e[1];rz=e[2]}
   else if(cam.position){cx=cam.position.x;cy=cam.position.y;cz=cam.position.z}
 }
 function replay(cam){
   listen(cam)
   for(const v of voices){
     if(v===train||v.name==='whistle'){discard(v);continue}
     place(v,v.x,v.y,v.z)
   }
 }
 function update(cam,u,targets,dt){
   const resumed=paused&&dt>0
   paused=!(dt>0)
   if(paused)master.gain.value=0
   else if(resumed&&!quiet)master.gain.value=.74
   if(paused||quiet||ctx.state==='closed'){
     silent();ready=false;return
   }
   listen(cam)
   if(ready&&u[87]<prev[87])reset()
   frame++
   const x=u[88],y=u[89]+.77,z=u[90]
   const inc=i=>ready&&u[i]>prev[i]
   const active=u[4]===1
   const now=ctx.currentTime
   if(ready&&u[1]<prev[1]&&u[4]<2&&now>=alarmReady){
     alarmReady=now+1.32;alarmFocus=now+.63
     play('alarm',u[149]||0,2,u[150]||0,.54,u[1]<=5?1.12246:1)
   }
   if(inc(143))play('restore',0,2,0,.47)
   if(ready)for(let i=24;i<56;i+=4){
     if(u[i+2]&&(!prev[i+2]||u[i+3]!==prev[i+3])){
       play('build',u[i],1,u[i+1],.49,prev[i+2]?1.25:1)
       break
     }
   }
   if(active&&Number.isFinite(x+y+z)){
     if(!train)train=play('rail',x,y,z,.128,1,true)
     if(train){
       const dtClock=ready?u[87]-prev[87]:dt
       const speed=Math.min(1.65,Math.max(.69,Math.sqrt(Math.max(.1,dtClock/dt))))
       const d=Math.hypot(x-cx,y-cy,z-cz)
       const shift=trainDist?Math.max(-.115,Math.min(.115,(trainDist-d)/Math.max(.008,dt)*.009)):0
       trainDist=d
       train.src.playbackRate.setTargetAtTime(speed*(1+shift),ctx.currentTime,.106)
       for(const v of voices)if(v.name==='whistle')v.src.playbackRate.setTargetAtTime(1+shift,ctx.currentTime,.12)
     }
     if(ctx.currentTime>=whistle){
       play('whistle',x,y,z,.143)
       whistle=ctx.currentTime+10.7
     }
   }else if(train)discard(train)
   for(const v of voices){
     if(v===train||v.name==='whistle')place(v,x,y,z)
     else if(v.name==='launch'&&flight)place(v,flight.x,flight.y,flight.z)
     else place(v,v.x,v.y,v.z)
   }
   if(inc(287)&&ctx.currentTime>=lastClash){
     for(const n of [290,300,310])if(u[n+7]===2){
       play('clash',u[n+5],1,u[n+6],.219,.81+u[n]*.07)
       lastClash=ctx.currentTime+.126;break
     }
   }
   if(inc(107))play('crash',u[280],u[281],u[282],.49)
   if((inc(147)||inc(258))&&now>=stoneReady){
     stoneReady=now+.083
     play('brick',u[149],2.44,u[150],.376,inc(258)?.72:1.1)
     if(inc(258))play('crash',u[149],2.44,u[150],.266,.78)
   }
   if(inc(81)||((inc(77)||u[145]>prev[145])&&ctx.currentTime>=howl&&ready)){
     let who
     if(inc(81))who=targets.find(t=>t.kind===6)
     else if(!inc(77)){
       for(const t of targets)if(Math.abs(t.x)<4&&Math.abs(t.z)<4&&(!who||t.y>who.y))who=t
     }
     if(who)play('howl',who.x,who.y+1,who.z,.36,who.kind===6?.64:.96)
     else play('howl',u[283],u[284],u[285],.318,.87+.068*(u[77]%5))
     howl=ctx.currentTime+.83
   }
   for(const t of targets)if(t.ice>0){
     let last=ice.get(t.id)
     if(!last){last={};ice.set(t.id,last)}
     last.x=t.x;last.y=t.y;last.z=t.z;last.frame=frame
   }
   let bursts=0
   for(const [id,t] of ice)if(t.frame!==frame){
     if(bursts++<2)play('shard',t.x,t.y+.88,t.z,.288,1+(id%5)*.046)
     ice.delete(id)
   }
   for(let i=26;i<56;i+=4){prev[i]=u[i];prev[i+1]=u[i+1]}
   for(const i of [1,77,81,87,107,143,145,147,258,287])prev[i]=u[i]
   ready=true
 }
 function stats(){
   return {active:voices.size,peak,mergedPops:skips,warningGain:warningGain(),counts:{...counts},muted:quiet,paused,stereo:panOK,
     playing:Array.from(voices,v=>({name:v.name,pan:v.az,gain:v.vol,x:v.x,y:v.y,z:v.z}))}
 }
 return {update,cast,reset,mute,stats,cue,replay,follow:p=>flight=p,focusGain,tap:()=>master}
}



// Music follows the simulation. Pause freezes playheads. No frame-rate dependent fades.
export function conductor(ctx){
 const bus=ctx.createGain(),filter=ctx.createBiquadFilter(),tracks={},changes=[]
 filter.type='lowpass';filter.frequency.value=20000
 bus.gain.value=.001;filter.connect(bus).connect(ctx.destination)
 let current='',requested='',pending=false,paused=false,error='',generation=0,level=.45,duck=0
 const cues=SCOREBANK
 async function load(k){
  if(!tracks[k]){
   const raw=atob(cues[k]||await window.frostBoot.get(k)),bytes=new Uint8Array(raw.length)
   for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
   tracks[k]={buffer:ctx.decodeAudioData(bytes.buffer),offset:0}
  }
  return tracks[k].buffer
 }
 function retire(k,time){
  const a=tracks[k];if(!a?.node)return
  const now=ctx.currentTime
  a.offset=(now-a.start)%a.node.buffer.duration
  const g=a.amp.gain
  g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);g.linearRampToValueAtTime(0,now+time)
  a.node.stop(now+time+.01);a.node=null
 }
 async function change(k,fromPause){
  const token=++generation;requested=k;pending=true
  try{
   const buffer=await load(k)
   if(token!==generation)return
   const a=tracks[k],now=ctx.currentTime,tail=k==='win'||k==='loss'
   const fade=fromPause?.09:tail?.6:current?1.45:.4
   if(current)retire(current,fade)
   const node=a.node=ctx.createBufferSource(),amp=a.amp=ctx.createGain()
   node.buffer=buffer;node.loop=!tail
   amp.gain.value=0;node.connect(amp).connect(filter)
   const pos=fromPause?a.offset:0
   a.start=now-pos;node.start(now,pos);amp.gain.setValueAtTime(0,now);amp.gain.linearRampToValueAtTime(1,now+fade)
   current=k;changes.push([k,Math.round(now*10)/10]);if(changes.length>24)changes.shift()
  }catch(e){error=String(e)}finally{if(token===generation)pending=false}
 }
 let last=0,cutoff=20000,resume=''
 function step(k,mute,focus,slow){
  if(!k){
   if(!paused){resume=current;generation++;pending=false;retire(current,.08);paused=true;current=requested=''}
   return
  }
  if(k!==requested)change(k,paused&&resume===k)
  paused=false
  const now=ctx.currentTime
  duck=Math.max(focus,slow?.45:0)
  const gain=mute?0:level*(k==='ready'?.74:k==='win'?.94:1)*(1-.56*duck)
  if(Math.abs(gain-last)>.004||gain===0&&last!==0){
   bus.gain.setTargetAtTime(gain,now,gain<last?.024:.19);last=gain
  }
  const hz=slow?3200:20000
  if(hz!==cutoff){filter.frequency.setTargetAtTime(hz,now,.13);cutoff=hz}
 }
 return {step,volume:v=>level=v,stats:()=>({sourceTime:current?(ctx.currentTime-tracks[current].start)%tracks[current].node.buffer.duration:0,current,requested,pending,paused,error,level,duck,changes,volume:bus.gain.value})}
}

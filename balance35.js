import * as T from 'three'
// Use lighter silhouettes only when small in the tactical view.
const far=[new T.BoxGeometry(),new T.SphereGeometry(.5,10,7),new T.CylinderGeometry(.5,.5,1,10),
 new T.ConeGeometry(.5,1,10),new T.SphereGeometry(.5,6,4),new T.CircleGeometry(.5,12).rotateX(-Math.PI/2),
 null,new T.CylinderGeometry(.325,.5,1,10),new T.RingGeometry(.477,.5,32).rotateX(-Math.PI/2)]
export function detailController(geo,rounded){
 let distant=false
 return (meshes,distance)=>{
  distant=distance>(distant?22:25)
  for(let i=0;i<meshes.length;i++)meshes[i].geometry=(distant&&far[i])||(i?geo[i]:rounded)
  return distant
 }
}
// Two bad windows to step down, six stable windows for recovery.
// Avoid repeated target reallocations on 30 Hz devices.
export function budget(){
 const steps=[1,.86,.72,.62]
 let sample=0,slow=0,good=0,bad=0,index=0
 const modes={auto:0,quality:0,balanced:1,speed:2}
 let mode='auto',ms=0,p95=0,total=0
 const times=new Float32Array(60)
 const adapt=dt=>{
  if(dt<=0){sample=slow=good=bad=0;return steps[index]}
  times[sample]=dt*1000;total++;if(dt>.039)slow++
  if(++sample===60){
   times.sort()
   ms=times.reduce((a,b)=>a+b,0)/60
   p95=times[56]
   bad=slow>=19?bad+1:0
   good=slow<=2&&ms<29?good+1:0
   if(mode==='auto'&&(bad>=2||good>=6)){
    index=Math.min(steps.length-1,Math.max(0,index+(bad>=2?1:-1)))
    good=bad=0
   }
   sample=slow=0
  }
  return steps[index]
 }
 adapt.stats=()=>({mode,frameSamples:total,meanFrameMs:ms,p95FrameMs:p95,renderScale:steps[index]})
 adapt.setMode=value=>{
  if(!Object.hasOwn(modes,value))return false
  mode=value
  index=modes[mode]
  sample=slow=good=bad=0
  return true
 }
 return adapt
}

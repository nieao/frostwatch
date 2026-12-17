import {fireworks41} from './fireworks41.js'
export function show41(T,scene,cam,g,buf,root,sound){
 const fx=fireworks41(T,scene),ring=[],log=[],skip=document.createElement('button')
 skip.id='skip41';skip.hidden=true;skip.textContent='360° 慢放　跳过 ›';root.append(skip)
 let now=0,last=0,idx=0,seq=0,bombs=0,request=null,run=null,lock=0,shows=0,plays=0,high=0
 const saved=new T.PerspectiveCamera(), reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function emit(a,remember=true){
  fx[a.type](...a.args)
  if(remember)log.push(a)
 }
 function celebrate(){
  if(now-last<1.6&&shows)return
  shows++;last=now;emit({type:'celebrate',args:[shows*157],time:now})
  sound()?.cue('cheer',0,7,0)
 }
 function bomb(x,z){
  emit({type:'bomb',args:[x,z,(Math.random()*65535)|0],time:now});const p=fx.flight;sound()?.cue('launch',p?.x??x,p?.y??6,p?.z??z)
 }
 function end(){
  if(!run)return
  cam.copy(saved);cam.updateMatrixWorld();run=null;request=null;skip.hidden=true;root.classList.remove('replaying')
  fx.reset()
  if(shows&&now-last<1.5)fx.celebrate(shows*157)
 }
 skip.onclick=end
 function reset(){
  end();fx.reset();ring.length=log.length=0;now=last=idx=seq=bombs=lock=shows=plays=high=0;request=null
 }
 function observe(dt,td,wave,finished){
  now+=dt;fx.update(dt);sound()?.follow(fx.flight)
  const data=new Float32Array(g.memory.buffer,td?g.deaths41():g.heroDeaths(),td?516:513)
  let boss=false
  for(seq=Math.max(seq,data[0]-64);seq<data[0];seq++){
   const i=1+(seq%64)*8,[id,k,x,y,z,v]=data.subarray(i,i+6)
   emit({type:'burst',args:[x,y,z,v%3,k,id],time:now})
   if(seq>=data[0]-2)sound()?.cue('pop',x,y,z)
   if(k===6)boss=true
  }
  if(td&&bombs<data[513]){
   bombs=data[513]
   const u=new Float32Array(g.memory.buffer,g.defenseData(),320)
   sound()?.cue('boom',u[278],2,u[279])
   high=Math.max(high,data[514])
   if(data[514]>=5)arm(u[278],u[279],now-.91)
  }
  if(td&&now>lock&&!request){
   const many=log.filter(a=>a.type==='burst'&&now-a.time<.24)
   if(many.length>=5)arm(many[0].args[0],many[0].args[2],now-.37)
  }
  if(boss||wave||finished)celebrate()
  while(log.length&&log[0].time<now-2)log.shift()
 }
 function arm(x,z,start){
  if(request||now<lock||reduced.matches||ring.length<4)return
  request={x,z,start,until:now+.71};lock=now+11
 }
 function sample(n){
  let fr=ring.at(-1)
  if(!fr||now-fr.t>=.047){
   fr=ring.length>=37?ring.shift():{}
   if(!fr.data||fr.data.length<n*18)fr.data=new Float32Array(Math.ceil(n/512)*512*18)
   fr.data.set(buf.subarray(0,n*18));fr.n=n;fr.t=now;ring.push(fr)
  }
  if(!request||now<request.until)return
  const start=Math.max(request.start,ring[0].t)
  run={...request,start,cursor:start,elapsed:0,events:log.filter(a=>a.time>=start-.03),angle:Math.atan2(request.x,request.z)-Math.PI}
  saved.copy(cam);sound()?.cue('rush',run.x,3,run.z);fx.reset();skip.hidden=false;root.classList.add('replaying');plays++
 }
 function replay(dt){
  const r=run
  if(!r)return null
  r.elapsed+=dt
  const f=Math.min(1,r.elapsed/3.65),q=f<.51?f/.51*.56:f<.58?.56:.56+(f-.58)*.44/.42,stamp=r.start+(now-r.start)*q
  if(!r.sounded&&stamp>=r.until-.71){sound()?.cue('boom',r.x,2,r.z,.69);r.sounded=true}
  while(r.events.length&&r.events[0].time<=stamp){
   const a=r.events.shift()
   fx.update(Math.max(0,a.time-r.cursor));r.cursor=Math.max(r.cursor,a.time);emit(a,false)
  }
  fx.update(Math.max(0,stamp-r.cursor));r.cursor=stamp
  let fr=ring[0]
  for(const q of ring)if(q.t<=stamp)fr=q
  const a=r.angle+2*Math.PI*f,d=Math.max(11.6,9.4/cam.aspect),height=13.5+4*Math.cos(f*Math.PI*2)
  cam.position.set(r.x+d*Math.sin(a),height,r.z+d*Math.cos(a))
  cam.near=.18;cam.fov=54;cam.clearViewOffset();cam.lookAt(r.x,2.6,r.z);cam.updateProjectionMatrix();cam.updateMatrixWorld()
  sound()?.replay(cam);return {fr,done:f===1}
 }
 return {reset,observe,bomb,celebrate,sample,replay,end,get playing(){return !!run},get pending(){return !!request},stats:()=>({deaths:seq,shows,plays,high,bombs,playing:!!run,time:now,bytes:ring.reduce((a,v)=>a+v.data.byteLength,0)})}
}

export function opening(T,scene,cam,light,done){
 const ui=document.createElement('section')
 ui.id='overture'
 ui.innerHTML='<style>#overture{position:absolute;inset:0;z-index:50;pointer-events:auto;background:linear-gradient(#030609 4%,transparent 4.2%,transparent 95.8%,#030609 96%);touch-action:none}#overture button{position:absolute;bottom:max(6%,env(safe-area-inset-bottom));right:4%;color:#fff1ce;background:#051224d4;border:1px solid #ebd6b785;font-size:14px;padding:7px 13px;min-height:42px}#overture b{position:absolute;top:72%;width:100%;text-align:center;font:900 clamp(26px,5vh,56px) STSong,SimSun,serif;color:#fff0be;text-shadow:0 3px 6px black,0 0 12px #441520;letter-spacing:.14em}</style><b></b><button>跳过 ›</button>'
 document.querySelector('main').append(ui);ui.hidden=true
 const title=ui.querySelector('b')
 let first=0,warm=false,clock=0,live=false,source,ctx,bus,track,anchor=0,offset=0,running=false,ready
 const saved=light.position.clone(),power=light.intensity,reach=light.distance
 function stop(){if(source){source.stop();source.disconnect();source=null}}
 function play(){
  if(!warm||!track||!live||!running||clock>=11.98)return
  stop();source=ctx.createBufferSource();source.buffer=track;source.connect(bus);source.start(0,clock)
 }
 function sync(on,gain){
  if(!live)return
  bus.gain.value=gain
  if(on===running)return
  running=on;ui.hidden=!on
  if(on){anchor=ctx.currentTime;offset=clock;play()}else stop()
 }
 function close(resume=false){
  if(!live)return
  stop();ui.hidden=true;running=live=false;light.intensity=power;light.distance=reach;light.position.copy(saved)
  if(resume)done()
 }
 ui.querySelector('button').onclick=()=>close(true)
 return {get active(){return live},get time(){return clock},get playing(){return !!source},sync,close,
  start(ac,gain){
   saved.copy(light.position);ctx=ac;clock=0;first=0;warm=false;live=true;title.textContent=''
   if(!bus){
    bus=ctx.createGain();bus.connect(ctx.destination)
    const data=Uint8Array.from(atob(PARADE),ch=>ch.charCodeAt(0))
    ready=ctx.decodeAudioData(data.buffer).then(v=>{track=v;play()}).catch(console.error)
   }
   sync(true,gain)
  },
  tick(dt){
   if(!warm){anchor=ctx.currentTime;if(++first>=2&&(track||first>12)){warm=true;play()}}
   clock=!warm?0:ctx.state==='running'?offset+ctx.currentTime-anchor:clock+dt
   if(clock>=12){close(true);return false}
   const t=clock,f=Math.min(1.48,Math.max(1,1.18/cam.aspect)),beat=Math.sin(t*Math.PI*4)
   light.position.set(-3,8.4,17);light.distance=14;light.intensity=30+5*beat;cam.clearViewOffset();cam.aspect=document.querySelector("main").clientWidth/document.querySelector("main").clientHeight;cam.near=.08;cam.fov=46
   if(t<2){cam.position.set(-1.3+t,.34+.28*t,14+3.4*f);cam.lookAt(0,.34+t*.52,14)}
   else if(t<6){cam.position.set(2.1-t*.63,2.35+.18*t,13+9.6*f);cam.lookAt(0,1.42,12.65)}
   else if(t<8){cam.position.set(-4.9+t*.45,1.46,14+4.5*f);cam.lookAt(-1.25,1.46,13.3)}
   else if(t<9.5){cam.position.set(1.65,3.7,13+9.9*f);cam.lookAt(0,1.32,12.65)}
   else{
    const zoom=Math.min(1,(t-9.5)*1.6),push=Math.max(0,t-11.5)
    cam.position.set(.29,2.19,14+(3.2-zoom*.93+push*5)*Math.max(1,.78/cam.aspect));cam.lookAt(0,2.31,14)
   }
   title.textContent=t<9.75?'':t<10.62?'还有':t<11.78?'还有谁……':''
   cam.position.y+=4.4;cam.updateProjectionMatrix();cam.updateMatrixWorld();return true
  }
 }
}

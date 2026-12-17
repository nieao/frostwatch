import {fan} from './fan.js'
export function front(sound){
 const $=id=>document.getElementById(id),host=$('campaign'),worlds=$('worlds'),picker=$('patron'),diff=$('diff41'),mission=$('frostMission').parentElement
 const selector=document.createElement('button'),extras=document.createElement('button'),modes=document.createElement('section'),adjust=document.createElement('div')
 selector.id='god7';extras.id='tune7';modes.id='modes7';adjust.id='adjust7'
 modes.innerHTML='<div>选择模式</div>'
 host.insertBefore(selector,diff);host.insertBefore(modes,worlds);modes.append(worlds)
 host.insertBefore(extras,mission);host.append(adjust);adjust.append(diff,mission,$('mapHome'),$('waterCam'))
 const pages=fan(picker,sound)
 function open(which){
  pages(which===1)
  selector.setAttribute('aria-expanded',String(which===1));extras.setAttribute('aria-expanded',String(which===2))
  host.dataset.page=which
  const selected=picker.querySelector('[aria-pressed=true]')
  selector.innerHTML='<span>护法</span> '+selected.textContent+'　<small>'+(which===1?'收起 ▴':'更换 ▾')+'</small>'
  extras.textContent=(which===2?'返回模式 ▴':diff.querySelector('[aria-pressed=true]').textContent+'　·　'+$('frostMission').querySelector('b').textContent.replace('军令 · ','')+'　·　更多设置 ▾')
  picker.hidden=which!==1;adjust.hidden=which!==2;modes.hidden=which!==0;extras.hidden=which===1;selector.hidden=which===2
 }
 open(0)
 selector.onclick=()=>{if(!picker.hidden)sound('select');open(picker.hidden?1:0)}
 extras.onclick=()=>open(adjust.hidden?2:0)
 picker.addEventListener('click',e=>{if(e.target.closest('button'))open(0)})
 host.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!picker.contains(b)&&b!==selector&&!b.closest('#pages7'))sound(worlds.contains(b)?'launch':'select')},true)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!host.hidden)open(0)})
}
export function chime(ctx,kind){
 const notes=kind==='launch'?[110,220,330,440,660]:kind==='summon'?[196,392,587,784,1175]:kind==='crash'?[85,53]:[523,784]
 notes.forEach((freq,i)=>{
  const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*(kind==='summon'?.032:.048)
  const length=kind==='select'?.26:kind==='crash'?.24:1.1
  o.type=i===0?'triangle':'sine';o.frequency.setValueAtTime(freq*.954,t);o.frequency.exponentialRampToValueAtTime(freq,t+.035)
  if(kind==='crash')o.frequency.exponentialRampToValueAtTime(24,t+.18)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((kind==='crash'?.21:.09)/(1+.25*i),t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+length)
  o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+length+.02)
 })
}

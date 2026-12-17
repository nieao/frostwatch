export function fan(picker,sound){
 const list=[...picker.querySelectorAll('button')],note=picker.querySelector('small')
 const nav=document.createElement('div')
 nav.id='pages7';nav.innerHTML='<button aria-label="上一位护法">‹</button><button id="accept7"></button><button aria-label="下一位护法">›</button>'
 picker.after(nav)
 const [prev,accept,next]=nav.children
 let page=0,start=null,block=false
 // Short shared URLs keep the base64 payload out of inherited styles on every drag.
 function url(src){
  const bytes=atob(src.slice(src.indexOf(',')+1)),data=new Uint8Array(bytes.length)
  for(let j=0;j<bytes.length;j++)data[j]=bytes.charCodeAt(j)
  return 'url('+URL.createObjectURL(new Blob([data],{type:'image/webp'}))+')'
 }
 picker.style.setProperty('--atlas',url(COURT))
 note.setAttribute('aria-live','polite')
 list.forEach((b,i)=>{
  b.style.setProperty('--place',i%4*100/3+'% '+Math.floor(i/4)*50+'%')
  b.dataset.name=b.textContent
  for(const phase of ['gather','court','strike']){
   const pose=document.createElement('i');pose.className=phase;pose.setAttribute('aria-hidden','true');b.append(pose)
  }
 })
 Promise.all(['gather','strike'].map(async key=>{
  const src=await frostBoot.get(key),im=new Image();im.src=src;await im.decode()
  picker.style.setProperty('--'+key,url(src))
 })).then(()=>picker.classList.add('loaded')).catch(()=>{})
 function turn(i){
  sound('summon')
  page=(i+12)%12
  list.forEach((b,j)=>{
   const d=(j-page+18)%12-6,k=Math.abs(d)
   b.style.setProperty('--step',d);b.style.setProperty('--k',k)
   b.style.zIndex=6-k;b.style.visibility=k>1?'hidden':'visible'
   b.tabIndex=k?-1:0;b.setAttribute('aria-current',String(!k))
  })
  const b=list[page]
  note.textContent=String(page+1).padStart(2,'0')+' / 12　'+b.dataset.power+' · '+b.title
  accept.textContent='选择'+b.textContent
 }
 prev.onclick=()=>turn(page-1);next.onclick=()=>turn(page+1);accept.onclick=e=>{e.stopPropagation();list[page].click()}
 picker.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if((block&&e.isTrusted)||+b.value!==page){e.stopPropagation();if(!block)turn(+b.value)}
 },true)
 picker.onpointerdown=e=>{if(e.isPrimary){start=e.clientX;block=false}}
 picker.onpointermove=e=>{if(start!==null&&e.isPrimary)picker.style.setProperty('--drag',Math.max(-65,Math.min(65,(e.clientX-start)*.55))+'px')}
 window.addEventListener('pointerup',e=>{
  if(start===null||!e.isPrimary)return
  const dx=e.clientX-start;start=null;picker.style.removeProperty('--drag')
  if(!picker.hidden&&Math.abs(dx)>30){
   block=true;turn(page-Math.sign(dx));setTimeout(()=>block=false,260)
  }
 })
 picker.onpointercancel=()=>{start=null;picker.style.removeProperty('--drag')}
 document.addEventListener('keydown',e=>{
  if(picker.hidden||picker.parentNode.hidden||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();e.stopImmediatePropagation();turn(page+(e.key==='ArrowLeft'?-1:1));list[page].focus({preventScroll:true})
 },true)
 return show=>{nav.hidden=!show;if(show)turn(+picker.querySelector('[aria-pressed=true]').value)}
}

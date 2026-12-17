const tags=['霜','雷','焰'],inks=['#88ecff','#ccafff','#ffae61']
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
// Layered vector etchings. Local gradients let each hand change affinity in-place.
function painting(k){
 const id='d'+k
 let seed=7007*k
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const radial=(n,f)=>seq(n,i=>'<g transform="rotate('+360*i/n+' 50 65)">'+f(i)+'</g>')
 let art=''
 if(k===1)art=seq(5,i=>'<path d="M'+(10+18*i)+' 12l-6 20 9 4-15 14 6 4-12 29" stroke="currentColor" opacity=".6" fill="none"/>')+'<path d="M65 16L23 71 46 68 31 111 82 48 56 52 74 17Z" fill="url(#d1ice)" stroke="#fffcd6" stroke-width="2"/><path d="M65 16L37 62 55 61 31 111 82 48 56 52Z" fill="#fff" opacity=".54"/>'
 if(k===2)art=seq(14,i=>'<path transform="translate('+(51+10*Math.sin(i*.38))+' '+(32+5*i)+') rotate(-13)" d="M-'+(44-2.8*i)+' 0 q1 14 '+(83-i*5.3)+' -1 Q11 21 -'+(44-2.8*i)+' 0Z" fill="'+(i%3===0?'#fff':'currentColor')+'"/>')+'<path d="M7 51Q89 41 93 27Q114 36 7 51M11 75Q92 57 85 47Q105 58 11 75" fill="white"/>'
 if(k===3)art=seq(19,i=>'<path d="M'+(10+i*4)+' 97 Q'+(-8+i*5)+' 75 '+(13+i*4)+' '+(30+rnd()*47)+'Q'+(49+i*2)+' 76 50 96Z" fill="currentColor" opacity=".56"/>')+'<path d="M49 102 Q11 91 30 52 Q36 70 41 62 Q59 40 48 23 Q78 38 62 67 Q74 67 74 46 Q92 88 49 102Z" fill="url(#d3ice)" stroke="white"/><path fill="white" d="M50 101Q31 91 47 76L45 86Q56 79 52 60Q79 82 50 101"/>'
 if(k===4)art=radial(28,i=>'<path d="M49 62L50 '+(i%7?24+rnd()*20:13)+'L52 62Z" fill="white" opacity=".8"/>')+'<circle cx="50" cy="65" r="21" stroke="#ffe5a0" stroke-width="2" fill="none"/><circle cx="50" cy="65" r="15" fill="#fffde3"/>'+seq(5,i=>'<path d="M48 '+(71+i*4)+' Q21 '+(67+i*3)+' 8 '+(43+i*9)+' Q14 '+(79+i*5)+' 48 '+(74+i*4)+'M52 '+(71+i*4)+' Q79 '+(67+i*3)+' 92 '+(43+i*9)+' Q86 '+(79+i*5)+' 52 '+(74+i*4)+'" fill="url(#d4ice)"/>')
 if(k===5)art=radial(6,()=>'<path d="M50 21L55 44 65 36 60 48 54 51 50 65 46 51 40 48 35 36 45 44Z" fill="url(#d5ice)" stroke="#fff"/><path d="M50 21L54 45 50 62Z" fill="#fff"/>')+'<path d="M50 43L64 65 50 86 36 65Z" fill="#fff" stroke="currentColor"/>'
 if(k===6)art=radial(26,i=>'<path d="M50 64q0 -'+(22+rnd()*11)+' '+(i%2?9:-4)+' -'+(22+rnd()*22)+'" fill="none" stroke="'+(i%2?'white':'currentColor')+'" stroke-width="1.5"/>')+'<circle cx="50" cy="65" r="13" fill="#fff"/><path d="M22 99Q65 105 80 74L56 100Z" fill="#fff2af"/>'
 const mist=seq(68,()=>'<circle cx="'+rnd()*100+'" cy="'+rnd()*125+'" r="'+(.23+rnd()*1.3)+'" fill="'+(rnd()>.51?'#fff':'currentColor')+'" opacity="'+rnd()+'"/>')
 const peaks=seq(3,i=>'<path d="M0 122L'+seq(18,j=>j*6+' '+(77+i*10+rnd()*17-Math.abs(j-8)*2)+' ')+' L100 122Z" fill="#050c19" opacity="'+(.34+i*.18)+'"/>')
 return '<svg class="etch" viewBox="0 0 100 144" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="'+id+'ice" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset=".44" stop-color="currentColor"/><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="currentColor"/></linearGradient></defs>'+peaks+mist+'<g opacity=".56" stroke="currentColor" fill="none" stroke-width=".7"><circle cx="50" cy="65" r="34"/><circle cx="50" cy="65" r="37" stroke-dasharray="3 2"/>'+radial(12,()=>'<path d="M49 31L50 24 51 31"/>')+'</g>'+art+'<path d="M4 27L15 19H85L96 27V106L85 114H15L4 106ZM8 37V29L21 21M92 37V29L79 21M7 96V104L19 112M93 96V104L81 112" stroke="#ffdf96" stroke-width="1.1" fill="none"/><path d="M45 113L50 109 55 113 50 117Z" fill="currentColor" stroke="#ffe2a2"/></svg>'
}
export function installDeck(){
 const deck=document.getElementById('rites38'),tower=document.getElementById('tower')
 if(deck.handAPI)return deck.handAPI
 const cards=[null,...deck.querySelectorAll('button')]
 tower.classList.add('handActive');deck.classList.add('handDeck')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function draw(k,element,rank){
  const b=cards[k];if(!b)return
  b.dataset.element=element;b.dataset.rank=rank
  b.style.setProperty('--gem',inks[element])
  b.querySelector('.affinity').textContent=tags[element]
  b.querySelector('.rank').textContent='★'.repeat(rank)
  b.setAttribute('aria-label',b.querySelector('strong').textContent+'，'+tags[element]+'属性，'+rank+'星，快捷键'+k)
  if(!reduced.matches&&b.getClientRects().length)b.querySelector('.cardFace').animate([{transform:'translateY(55%) rotateY(-79deg)',opacity:.1},{transform:'translateY(-8%) rotateY(4deg)',opacity:1,offset:.73},{transform:'none'}],{duration:385,easing:'ease-out'})
 }
 function cast(k){
  const b=cards[k];if(!b||reduced.matches||!b.getClientRects().length)return
  const ghost=b.querySelector('.cardFace').cloneNode(true)
  ghost.setAttribute('aria-hidden','true');ghost.classList.add('departing')
  ghost.querySelector('b')?.remove()
  ghost.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'))
  b.insertBefore(ghost,b.lastChild)
  const anim=ghost.animate([{transform:'translateY(-6%)',opacity:1},{transform:'translateY(-75%) scale(1.28)',opacity:.94,filter:'brightness(2)',offset:.48},{transform:'translateY(-165%) rotateX(58deg) scale(.56)',opacity:0,filter:'brightness(3)'}],{duration:410,easing:'ease-out'})
  anim.oncancel=anim.onfinish=()=>ghost.remove()
 }
 for(let k=1;k<=6;k++){
  const b=cards[k],name=b.querySelector('strong'),timer=b.querySelector('b')
  const face=document.createElement('span');face.className='cardFace'
  face.innerHTML=painting(k)+'<span class="affinity"></span><span class="rank"></span><span class="cardKey">'+k+'</span>'
  face.append(name);b.replaceChildren(face,timer)
  b.style.setProperty('--fan',(k-3.5)*1.8+'deg')
  b.style.setProperty('--sag',((k-3.5)**2-.25)*1.55+'%')
  b.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse')return
   const rect=b.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width
   b.style.setProperty('--beam',Math.round(x*100)+'%')
   b.style.setProperty('--roll',(x-.5)*15+'deg')
  })
  b.addEventListener('pointerleave',()=>{b.style.removeProperty('--beam');b.style.removeProperty('--roll')})
  draw(k,(k+1)%3,1)
 }
 deck.handAPI={draw,cast}
 return deck.handAPI
}


import {installDeck} from './deck.js'
import {makeGod} from './god.js'
const gods=['二郎神','如来','哪吒','持国天王','增长天王','广目天王','多闻天王','女娲','王母','嫦娥','观音','九天玄女'], sigils=['霜','雷','焰'], tones=['#a8ecff','#e1cbff','#ffbd80']
const cd=k=>k===6?276:264+k
export function pact(T,scene,cam,u,buttons){
 const elements=[1,0,2,1,2,0,1,0,2,0,0,1], emblem=['天眼','莲台','三头六臂','琵琶','慧剑','灵蛇','宝伞','五色石','蟠桃','玉兔','净瓶','玄羽']
 let hero=0
 const deck=installDeck(),sky=makeGod(T,scene,cam)
 const picker=document.createElement('div')
 picker.id='patron'
 document.querySelector('#worlds').before(picker)
 const note=document.createElement('small')
 const cards=[],titles=buttons.map(b=>b.title)
 let since=0,active=0;let deity=0,last=-1,seed=1,casts=0
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function choose(i){
  hero=i;deity=elements[i]
  for(const b of picker.querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.value===i))
  note.textContent=emblem[i]+' · '+['霜系　其余牌减时','雷系　本牌减时','焰系　追加伤害'][deity]+'　同系连出增强'
  picker.style.setProperty('--selected',tones[deity]);preview.style.backgroundPosition=(i%4*100/3)+'% '+(Math.floor(i/4)*50)+'%';preview.setAttribute('data-label',gods[i])
 }
 const preview=document.createElement('div');preview.id='vision'
 document.querySelector('#campaign').append(preview)
 preview.style.backgroundImage='url('+COURT+')'
 gods.forEach((v,i)=>{
  const b=document.createElement('button')
  b.setAttribute('data-power',sigils[elements[i]]+'系 · '+emblem[i]);b.value=i;b.textContent=v;b.style.setProperty('--tone',tones[elements[i]]);b.onclick=()=>choose(i)
  b.title=['缩短其他牌冷却','缩短本牌冷却','对范围内敌人追加伤害'][elements[i]];picker.append(b)
 })
 picker.append(note);choose(0)
 function strength(c){return c.rank+(c.e===deity?1:0)+(c.e===last?1:0)}
 function bonus(c){
  const r=strength(c)
  return ['其余牌 −'+(.35*r).toFixed(2)+'秒','本牌 −'+(8*r)+'%','追加 '+(6*r)+' 伤害'][deity]
 }
 function update(){
  for(let k=1;k<=6;k++){
   const c=cards[k],b=buttons[k];if(!c)continue
   b.classList.toggle('attuned',c.e===deity)
   b.classList.toggle('chained',c.e===last&&!c.spent)
   b.title=titles[k]+' · '+sigils[c.e]+c.rank+'星 · '+bonus(c)
   b.setAttribute('aria-label',b.title)
  }
 }
 function draw(k,e){
  const a=rand(),rank=a<.13?3:a<.47?2:1
  cards[k]={e,rank,spent:false};deck.draw(k,e,rank)
 }
 function start(){
  seed=Number(new URLSearchParams(location.hash.slice(1)).get('seed'))||crypto.getRandomValues(new Uint32Array(1))[0]
  last=-1;casts=0;active=0;since=0;sky.clear()
  const bag=[0,0,1,1,2,2]
  for(let k=1;k<=6;k++)draw(k,bag.splice(Math.floor(rand()*bag.length),1)[0])
  update()
 }
 function play(k,x,y,z){
  const c=cards[k],r=strength(c)
  const msg=gods[hero]+(last===c.e?'连携':c.e===deity?'共鸣':'')+' · '+bonus(c)
  if(deity===0){for(let j=1;j<=6;j++)if(k!==j)u[cd(j)]=Math.max(0,u[cd(j)]-.35*r)}
  if(deity===1)u[cd(k)]*=1-.08*r
  c.spent=true;last=c.e;casts++
  active=2.25;since=0;deck.cast(k);sky.cast(deity,x,y,z,Math.min(3,r),false,hero);update()
  return msg
 }
 function step(dt){
  since+=dt
  for(let k=1;k<=6;k++)if(cards[k]?.spent&&u[cd(k)]===0&&u[4]<2){draw(k,Math.floor(rand()*3));update();if(u[4]===1&&since>2.4&&active<=0){active=2.25;since=0;sky.cast(deity,0,1,0,1,true,hero)}}
 }
 return {start,play,step,summon(k){active=2.25;since=0;sky.cast(deity,0,1,0,Math.min(3,strength(cards[k])),true,hero)},paint(dt){if(active>0){sky.step(dt);active-=dt;if(active<=0)sky.clear()}},clear:()=>{sky.clear();active=0},info:k=>bonus(cards[k]),fire:k=>deity===2?6*strength(cards[k]):0,stats:()=>({hero,deity,last,casts,cards:cards.slice(1)})}
}

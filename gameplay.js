const missions=[
 {name:'守城',rule:'守住城门',pass:u=>u[1]>0,now:u=>'累计施法 '+u[271]+' 次'},
 {name:'坚壁',rule:'不修门，余 15 点以上',pass:u=>u[141]===0&&u[1]>=15,now:u=>'修门 '+u[141]+' 次 · 目标 15 点'},
 {name:'连击',rule:'技能累计命中 20 次',pass:u=>u[270]>=20,now:u=>'技能命中 '+u[270]+'/20'},
 {name:'静默',rule:'全程不用主动技能',pass:u=>u[271]===0,now:u=>'施法 '+u[271]+' 次'}
]
const directions='南东北西'
function evaluate(u,mission){
 const lost=u.slice(128,132), worst=Math.max(...lost),i=lost.indexOf(worst)
 const side=directions[i]+'门受损较重，试试增援或冰晶塔'
 const advice=worst?side:mission===3?'先升级熔炉和守卫，保留技能不用':u[3]===1?'等敌人攀上钟楼，礼花瞄准密集处':u[2]>=7?'君王免疫部分控制，优先强化输出':'冰雷先手，接天雷可打出双倍伤害'
 return {won:u[4]===2,met:u[4]===2&&missions[mission].pass(u),lost,advice}
}
const $=id=>document.getElementById(id)

function aimGuide(){
 for(let k=1;k<=6;k++){
  const b=$('rite'+k)
  b.setAttribute('aria-keyshortcuts',String(k));b.title=k+'　'+b.title
 }
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented||$('tower').hidden)return
  if(!/^(Digit|Numpad)[1-6]$/.test(e.code)||e.target.closest?.('input,textarea,select,[contenteditable=true],dialog'))return
  const b=$('rite'+e.code.slice(-1))
  if(!$('roster41')?.getClientRects().length&&!b.disabled&&b.getClientRects().length&&getComputedStyle(b).visibility==='visible'){
   e.preventDefault();b.click()
  }
 })
}
export function installGameplay(){
 if($('frostMission'))return
 aimGuide()
 const key='winter.v2.records',store={}
 try{Object.assign(store,JSON.parse(localStorage.getItem(key)))}catch{}
 let index=missions[store.mission]&&Number.isInteger(store.mission)?store.mission:0
 function save(){try{localStorage.setItem(key,JSON.stringify(store))}catch{}}
 const button=document.createElement('button')
 button.id='frostMission';button.type='button'
 const caption=document.querySelector('#campaign p')
 caption.replaceChildren(button)
 function draw(){
  const m=missions[index],dif=+($('diff41').lastElementChild.getAttribute('aria-pressed')==='true')
  const a=store[dif+'-8']?.medals||0,b=store[dif+'-1']?.medals||0
  const completed=Boolean(a&(1<<index))+Boolean(b&(1<<index))
  button.innerHTML='<b>军令 · '+m.name+'</b><span>'+m.rule+'</span><i>'+(completed?'✓ '+completed+'/2':'切换')+' ›</i>'
  button.setAttribute('aria-label','切换可选军令。'+m.name+'，'+m.rule+'并获胜。当前难度完成 '+completed+' 种模式')
  button.title='点击轮换军令。获胜并满足条件即可点亮记录，不影响基础胜负。'
 }
 button.onclick=()=>{index=(index+1)%missions.length;store.mission=index;save();draw()}
 $('diff41').addEventListener('click',draw)
 draw()
 const intro=$('intro')
 let last=-1
 function changed(){
  if(intro.hidden){last=-1;return}
  const a=window.inspectGame()
  if(!a.defense||![2,3].includes(a.mode)||last===a.mode)return
  last=a.mode
  const u=a.td,m=missions[index],r=evaluate(u,index),end=a.mode===3
  const id=u[275]+'-'+u[3],record=store[id]||{}
  let status='军令 · '+m.name, note=r.advice
  if(end){
   const improved=r.won&&u[1]>(record.best||0)
   const first=r.met&&!(record.medals&(1<<index))
   record.best=Math.max(record.best||0,r.won?u[1]:0)
   record.medals=(record.medals|0)|(r.won?1:0)|(r.met?1<<index:0)
   store[id]=record;save()
   status=m.name+(r.met?(first?' · 首次达成':' · 达成'):' · 未达成')
   if(r.won&&r.met)note=(improved?'新纪录':'最佳余血')+'　'+record.best+'/20　·　返回主菜单切换军令'
   else if(r.won)note='再试一次，'+m.rule
  }
  const detail=$('detail'),prior=detail.innerHTML
  const result=prior.split(/<br\s*\/?>/i).pop()
  detail.replaceChildren()
  function line(s,cls){
   const el=document.createElement('span');el.className=cls;el.textContent=s;detail.append(el)
  }
  line(status+'　'+m.now(u),'fmStatus')
  line((u[3]===1?'围城潮':'第 '+u[2]+' 波')+'　击退 '+u[7]+'　城门 '+u[1]+'/20　守卫击退 '+u[154],'fmRow')
  line('失血　'+r.lost.map((v,i)=>directions[i]+' '+v).join('　'),'fmRow')
  if(end){
   line('撞墙 '+u[107]+'　飞入内院 '+u[108]+'　翻墙 '+u[109],'fmRow')
   line('内堡受击 '+u[147]+'　连锁 '+u[132]+'　修复 '+u[143]+'　漏过 '+u[18],'fmRow')
   if(r.won)line(result,'fmScore')
  }else{
   line('点空地建塔，选技能后点敌群。光圈预估命中数。','fmRow')
   line('数字键 1–6 选技，点画面退出跟拍。','fmKeys')
  }
  line(note,'fmNote')
  intro.classList.add('fmBrief')
 }
 new MutationObserver(changed).observe(intro,{attributes:true,attributeFilter:['hidden']})
}


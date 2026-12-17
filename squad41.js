export function squad41(T,scene,cam,g,u,root,report,beforeOpen){
 const names=['','剑士','重骑','星术师','医师','斥候','霜巫'],sigils=['','⚔','♞','✦','✚','➶','❄']
 const button=document.createElement('button'),panel=document.createElement('section')
 button.id='company41';panel.id='roster41';panel.hidden=true
 root.append(button,panel)
 panel.innerHTML='<header>机动小队 <small>升级加生命和攻击 · 自动归队</small><button aria-label="关闭小队">×</button></header>'
 const close=()=>panel.hidden=true
 panel.querySelector('button').onclick=close
 button.onclick=()=>{if(panel.hidden)beforeOpen();panel.hidden=!panel.hidden;sync()}
 const slots=[0,1,2].map(i=>{
  const row=document.createElement('div')
  row.innerHTML='<i></i><div><strong></strong><small></small><progress></progress></div><button></button>'
  panel.append(row)
  row.lastChild.onclick=()=>{
   const n=290+i*10,cost=u[n+2],ok=g.squadUp(i)
   if(ok===1)report(names[u[n]]+' 升至 '+u[n+1]+' 级 · −'+cost+' 金币')
   else report(ok===-4?'金币不足':'已满级')
   sync()
  }
  return row
 })
 let last=''
 function sync(){
  let alive=0
  for(let i=0;i<3;i++)if(u[297+i*10]!==3)alive++
  const label='小队 '+alive+'/3'+(u[289]<9&&slots.some((_,i)=>u[292+10*i]&&u[292+10*i]<=u[0])?' ↑':'')
  if(last!==label)button.textContent=last=label
  if(panel.hidden)return
  slots.forEach((row,i)=>{
   const n=290+i*10,kind=u[n],lv=u[n+1],cost=u[n+2],state=u[n+7]
   const key=[kind,lv,Math.ceil(u[n+3]),state,Math.ceil(u[n+8]),u[n+9],u[0]].join('/')
   if(row.dataset.key===key)return
   row.dataset.key=key
   row.firstChild.textContent=sigils[kind]
   row.querySelector('strong').textContent=names[kind]+' · '+lv+' 级'
   row.querySelector('small').textContent=['巡逻','追击','接战','归队 '+Math.ceil(u[n+8])+'s'][state]+'　击退 '+u[n+9]
   const hp=row.querySelector('progress');hp.max=u[n+4]||1;hp.value=u[n+3]
   row.lastChild.textContent=cost?'升级 ✦ '+cost:'满级';row.lastChild.disabled=!cost||cost>u[0]
  })
 }
 const range=new T.Group();scene.add(range);range.visible=false
 for(const [r,opacity] of [[0,.085],[.985,.89]]){
  const mesh=new T.Mesh(new T.RingGeometry(r,1,112),new T.MeshBasicMaterial({color:0x69ffe3,transparent:true,opacity,side:T.DoubleSide,depthWrite:false,depthTest:false}))
  mesh.rotation.x=-Math.PI/2;mesh.renderOrder=6;range.add(mesh)
 }
 let show=-1,until=0
 function reveal(i){show=i;until=performance.now()+2300}
 function draw(active){
  if(!active){range.visible=false;return}
  const i=u[10]>=0?u[10]:performance.now()<until?show:-1
  const k=i<0?0:u[26+i*4]
  range.visible=!!k
  if(!k)return
  const radius=i===u[10]?u[60]:[0,4.5,3.75,4.2,4.1][k]*(u[27+i*4]===2?1.4:1)
  range.position.set(u[24+i*4],g.padY(i)+.13,u[25+i*4]);range.scale.setScalar(radius)
 }
 function pick(x,y,w,h){
  let i=-1,best=Infinity
  for(let j=0;j<8;j++)if(u[26+j*4]){
   const pos=new T.Vector3(u[24+j*4],g.padY(j)+1,u[25+j*4]).project(cam)
   const r=Math.max(19,Math.min(72,h/(cam.position.distanceTo(new T.Vector3(u[24+j*4],g.padY(j)+1,u[25+j*4]))*.99)))
   const d=Math.hypot((pos.x+1)*w/2-x,(1-pos.y)*h/2-y)/r
   if(Math.abs(pos.z)<1&&d<1&&d<best){i=j;best=d}
  }
  return i
 }
 return {get open(){return !panel.hidden},close,sync,reveal,draw,pick,reset(){close();until=0;range.visible=false}}
}

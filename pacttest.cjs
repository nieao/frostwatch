const fs=require("fs"),assert=require('node:assert/strict')
const ui=()=>({children:[],style:{setProperty(){}},append(b){this.children.push(b)},before(){},setAttribute(){},querySelectorAll(){return this.children.slice(0,12)},classList:{toggle(){}}})
let picker,draws=0,fx=[]
const fake={createElement:t=>t==='div'&&!picker?picker=ui():ui(),querySelector:()=>ui()}
global.COURT='test';const moduleText=fs.readFileSync("pact.js","utf8").replace(/^import .*$/gm,"").replace("export function","function")
const make=new Function("document","location","installDeck","makeGod",moduleText+'; return pact')(fake,{hash:'#seed=16'},()=>({draw(){draws++},cast(){}}),()=>({clear(){},cast(...a){fx.push(a)},step(){}}))
for(let deity=0;deity<3;deity++){
 const u=new Float32Array(320),buttons=[,ui(),ui(),ui(),ui(),ui(),ui()]
 picker=null;const p=make(null,null,null,u,buttons)
 picker.children[[1,0,2][deity]].onclick();p.start();u[4]=1
 const cards=p.stats().cards
 const [a,b]=cards.map((c,i)=>c.e===deity?i+1:0).filter(Boolean)
 const pos=i=>i===6?276:264+i
 u[pos(a)]=8
 p.play(a,0,0,0)
 const r=cards[b-1].rank+2
 u[pos(b)]=8
 if(deity===2)assert.equal(p.fire(b),r*6)
 assert(p.play(b,0,0,0).includes('连携'))
 if(deity===0)assert(Math.abs(u[pos(a)]-8+.35*r)<1e-5)
 if(deity===1)assert(Math.abs(u[pos(b)]-8*(1-.08*r))<1e-5)
 assert.equal(fx.at(-1)[0],deity)
 const before=draws
 u[pos(a)]=0;p.step(.1);p.step(.1)
 assert.equal(draws,before+1);assert(!p.stats().cards[a-1].spent);assert(p.stats().cards[b-1].spent)
 console.log('PASS',deity,r,p.info(b))
}


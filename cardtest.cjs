const assert=require('node:assert/strict'),mod=new WebAssembly.Module(require('fs').readFileSync('core.wasm'))
function trial(hit){
 const g=new WebAssembly.Instance(mod,{env:{sine:Math.sin,cosine:Math.cos}}).exports
 g.roundSeed(16);g.level(1);g.garrison40();g.defenseStep(0,1)
 const enemies=()=>new Float32Array(g.memory.buffer,g.enemyData(),181)
 for(let i=0;i<180&&!enemies()[0];i++)g.defenseStep(.05,0)
 const [n,x,z,kind,hp]=enemies();assert(n)
 assert(g.cardCast(3,100,100,hit)<=0)
 assert(g.cardCast(3,x,z,hit)>0)
 const a=enemies()
 assert(g.cardCast(3,x,z,hit)<0)
 return a[0]?a[4]:0
}
const base=trial(0),low=trial(6),high=trial(30)
console.log({base,low,high});assert(base>low&&low>high)

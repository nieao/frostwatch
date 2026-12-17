const fs=require('fs'),assert=require('node:assert/strict')
const mod=new WebAssembly.Module(fs.readFileSync('core.wasm'))
for(let i=0;i<9;i++){
 const g=new WebAssembly.Instance(mod,{env:{sine:Math.sin,cosine:Math.cos}}).exports
 const u=new Float32Array(g.memory.buffer,g.defenseData(),324)
 g.roundSeed(16);g.swarm38(1);g.garrison40()
 g.defenseStep(0,1)
 for(let j=0;j<125;j++)g.defenseStep(.05,0)
 const v=new Float32Array(g.memory.buffer,g.status38(),397)
 assert(v[0]>0)
 for(const k of [265,266,267,268,269,276])u[k]=6
 const n=g.junk8(i,v[2],v[4])
 assert(n>0)
 for(const k of [265,266,267,268,269,276])assert(Math.abs(u[k]-(5.2-.2*Math.min(n-1,3)))<.0001)
 const remaining=u[265]
 assert.equal(g.junk8(i,19,19),0);assert.equal(u[265],remaining)
 console.log(i,n,remaining.toFixed(1))
}

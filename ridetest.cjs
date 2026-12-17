const fs=require('fs'),assert=require('node:assert/strict')
const mod=new WebAssembly.Module(fs.readFileSync('core.wasm'))
for(let seed of [1,16,35]){
 const g=new WebAssembly.Instance(mod,{env:{sine:Math.sin,cosine:Math.cos}}).exports
 const u=new Float32Array(g.memory.buffer,g.defenseData(),324)
 g.roundSeed(seed);g.swarm38(1);g.garrison40()
 for(let i=0;i<84;i++)g.defenseStep(.05,0)
 g.defenseStep(0,1)
 let peak=0
 for(let i=0;i<1300&&u[4]===1;i++){
  g.defenseStep(.05,0);peak=Math.max(peak,u[84])
  if(seed===16&&i%20===0&&i<240)console.log(i/20,u[84],u[321],u[322],u[323],u[146])
  assert(u.every(Number.isFinite))
 }
 console.log('seed',seed,'peak',peak,'results',u[321],u[322],u[323],u[4],u[7],u[1])
 assert(peak>12&&u[321]===12&&u[322]===8&&u[323]===4&&u[4]>=2)
}


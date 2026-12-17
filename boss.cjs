const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const deps=path.resolve(__dirname,'node_modules');
const T=require(path.join(deps,'three')),mod={}
new Function('module',require(path.join(deps,'esbuild')).buildSync({entryPoints:['show41.js'],bundle:true,write:false,format:'cjs'}).outputFiles[0].text)(mod)
global.document={createElement:()=>({})};global.matchMedia=()=>({matches:true})
const g=new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync('core.wasm')),{env:{sine:Math.sin,cosine:Math.cos}}).exports
const u=new Float32Array(g.memory.buffer,g.defenseData(),320),d=new Float32Array(g.memory.buffer,g.deaths41(),516)
const scene=new T.Scene(),show=mod.exports.show41(T,scene,new T.PerspectiveCamera(),g,null,{append(){}},()=>null)
g.roundSeed(1);g.level(1);g.garrison40()
let deaths=0,boss=0
for(let i=0;i<18000&&u[4]<2;i++){
 if(!u[4]){
 for(let j=0;j<8;j++){
 const k=j%4,a=k*Math.PI/2,r=k%2?5.15:4.35
 if(!u[26+4*j])for(const x of [0,1.5,-1.5,2.8,-2.8])if(g.place37(j,r*Math.sin(a)+x*Math.cos(a),r*Math.cos(a)-x*Math.sin(a),1.8,j<4?23:22)==1)break
 if(u[26+j*4]&&!u[27+j*4]){g.defenseStep(0,10+j);g.defenseStep(0,j<4?31:32)}
 }
 g.defenseStep(0,4);g.defenseStep(0,1)
 }
 let before=show.stats().shows
 g.defenseStep(.05,0);show.observe(.05,true,!u[4],u[4]>=2)
 while(deaths<d[0]){
 if(d[2+(deaths%64)*8]===6){
  console.log('boss wave',u[2],before,show.stats().shows);boss++;assert.equal(show.stats().shows,before+1)
 }
 deaths++
 }
}
console.log('result',u[4],boss,show.stats())
assert.equal(u[4],2);assert.equal(boss,3);assert.equal(deaths,u[7])



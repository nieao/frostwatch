const fs=require('fs'),assert=require('node:assert/strict'),path=require('path')
const deps=path.resolve(__dirname,'node_modules');
const T={...require(path.join(deps,'three')),TextureLoader:class{load(src){return {image:{src}}}}}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(49,1.6,.1,150)
cam.position.set(0,15,20);cam.lookAt(0,1,0)
const fx=new Function('COURT','MUDRA','FALL',fs.readFileSync('god.js','utf8').replace('export function','function')+'; return makeGod')(1,2,3)(T,scene,cam)
const root=scene.children[0],u=root.children.find(x=>x.material.uniforms?.weights).material.uniforms
for(let id=0;id<12;id++)for(const preview of [false,true])for(const aspect of [.46,1.6]){
 cam.aspect=aspect;cam.updateProjectionMatrix();fx.cast(id%3,1,2,3,3,preview,id)
 let seq=[]
 for(let i=0;i<134;i++){
  fx.step(1/60)
  if(!root.visible)continue
  let weights=u.weights.value.toArray()
  assert(Math.abs(weights.reduce((a,b)=>a+b)-1)<1e-6)
  const n=weights.indexOf(Math.max(...weights));if(seq.at(-1)!==n)seq.push(n)
  for(const o of root.children)if(o.isInstancedMesh)assert(o.count<=o.instanceMatrix.count)
 }
 assert.deepEqual(seq,preview?[0,1,0]:[0,1,2,1,0]);assert(!root.visible)
}
console.log('48 pose sequences passed')

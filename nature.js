import * as T from 'three'

// World coordinates before the postcard's scale and translation.
// Each sample on a path stores a protected horizontal radius.
function boundaries(){
 const cells=new Map(),key=(x,z)=>Math.floor(x/8)*1024+Math.floor(z/8)
 function disc(x,z,r){
  const i=key(x,z)
  if(!cells.has(i))cells.set(i,[])
  cells.get(i).push([x,z,r])
 }
 function ribbon(r,ps,loop=false){
  const curve=new T.CatmullRomCurve3(ps.map(([x,z])=>new T.Vector3(x,0,z)),loop)
  for(const p of curve.getSpacedPoints(Math.ceil(curve.getLength()*2)))disc(p.x,p.z,r+.25)
 }
 ribbon(3.7,[[-10,76],[-9,57],[-6,40],[-1,22],[0,4],[0,-12]])
 ribbon(1.55,[[-23,27],[-14,25],[-3,23],[4,12],[4,-10],[12,-26],[30,-29],[44,-19],[48,1],[43,23],[26,34],[7,37],[-6,39]])
 ribbon(1.95,[[-7,44],[-25,45],[-40,48],[-57,50],[-66,56],[-65,68],[-55,79],[-71,86],[-85,92]])
 ribbon(1.65,[[-55,45],[-44,29],[-45,7],[-53,-17],[-56,-39],[-57,-51]])
 ribbon(1.8,[[27,34],[43,30],[48,22],[58,13],[65,2],[63,-18],[68,-31],[76,-39],[91,-38],[106,-37]])
 ribbon(1.6,[[43,30],[50,43],[57,45],[68,43],[83,42],[96,38],[98,28]])
 ribbon(1.55,[[12,-26],[12,-38],[15,-49]])
 ribbon(2.4,[[-61,45],[-50,32],[-57,14],[-76,10],[-95,22],[-92,39],[-94,58],[-77,66],[-63,58]],true)
 ribbon(2.4,[[53,47],[61,42],[81,44],[92,55],[84,66],[68,70],[54,64],[48,55]],true)
 ribbon(2.4,[[-58,-49],[-62,-42],[-77,-42],[-85,-54],[-78,-65],[-63,-65],[-56,-57]],true)
 const landmarks=[[-20,13,6.8],[-9,53,6],[72,-8,10],[71,-41,10],[-71,-54,7],...[
  [-47,11],[-45,1],[-39,-6],[-32,-11],[37,-31],[44,-32],[37,-31]
 ].map(([x,z])=>[x,z,4.4])]
 return (x,z,r=0)=>{
  if(x*x+(z+20)**2<(35.5+r)**2 || (Math.abs(x)<36+r&&z>-56-r&&z<12+r))return false
  if(((x-24)/18)**2+((z-3)/26)**2<(1+r/18)**2)return false
  for(const [a,b,w] of landmarks)if((x-a)**2+(z-b)**2<(w+r)**2)return false
  const k=key(x,z),n=Math.ceil((4+r)/8)
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
   const list=cells.get(k+i*1024+j)
   if(list)for(const [a,b,w] of list)if((x-a)**2+(z-b)**2<(w+r)**2)return false
  }
  return true
 }
}

// A seam-free, undercut skirt, two broken ridgelines and an off-axis summit.
// Five rings of twenty samples give the same triangle budget as the old hill.
function escarpment(seed,segments=20){
 const triangles=[],rings=[]
 for(let j=0;j<5;j++){
  const band=[]
  for(let i=0;i<segments;i++){
   const a=i*2*Math.PI/segments, crag=.6*Math.sin(3*a+seed)+.4*Math.sin(7*a+seed*2)
   const r=[1,.85,.61,.36,.13][j]*(.89+.11*crag)
   const y=[-.11,.11,.34,.57,.82][j]+crag*[.02,.06,.11,.16,.095][j]
   band.push([r*Math.cos(a)+.035*j,y,r*Math.sin(a)-.041*j])
  }
  rings.push(band)
 }
 for(let i=0;i<segments;i++){
  const n=(i+1)%segments
  for(let j=0;j<4;j++){
   const lo=rings[j],hi=rings[j+1]
   triangles.push(...lo[i],...hi[i],...lo[n],...hi[i],...hi[n],...lo[n])
  }
  triangles.push(...rings[4][i],.16,1,-.15,...rings[4][n])
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(triangles,3))
 g.computeVertexNormals()
 return g
}

// The festival geometry combines the original round hills with foliage.
// Match their transformed sphere profile before editing just those triangles.
function sculptBackdrop(root){
 const profile=new T.IcosahedronGeometry(1,2),unit=profile.attributes.position
 const pigments=new Set([0x305f52,0x467764,0x5d8e6c,0x76966f,0x96aa76])
 let found=0
 root.traverse(o=>{
  if(!o.userData.mrStatic||!o.isMesh)return
  if(o.material.color.getHex()===0x739266){
   o.material.customProgramCacheKey=()=> 'garden-floor'
   o.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 field;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfield=position.xz;')
    shader.fragmentShader='varying vec2 field;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float pool=length((field-vec2(24.,3.))/vec2(18.,26.));
      float patchTone=sin(field.x*.33+sin(field.y*.31))*cos(field.y*.39+field.x*.07);
      float stripe=sin(field.x*.93+field.y*.67);
      diffuseColor.rgb*=vec3(.91,1.02,1.06)*(.98+.11*patchTone+.034*stripe);
      diffuseColor.rgb*=mix(vec3(.60,.84,.94),vec3(1.),smoothstep(1.,1.21,pool));
    `)
   }
  }
  if(!pigments.has(o.material.color.getHex()))return
  const p=o.geometry.attributes.position
  let changed=false
  for(let i=0;i+unit.count<=p.count;i+=3){
   const sy=(p.getY(i)+4)/unit.getY(0)
   if(sy<4||sy>14||Math.hypot(p.getX(i),p.getZ(i))<74)continue
   let match=true,x=0,z=0
   for(let j=0;j<unit.count;j++){
    if(Math.abs(p.getY(i+j)+4-sy*unit.getY(j))>.0001){match=false;break}
    x+=p.getX(i+j);z+=p.getZ(i+j)
   }
   if(!match)continue
   x/=unit.count;z/=unit.count
   if(Math.abs(Math.hypot(x/109,z/94)-1)>.001)continue
   const ridge=escarpment(++found*3.41),r=ridge.attributes.position
   const width=15+found%4,height=6.5+sy*.66
   for(let j=0;j<unit.count;j++)p.setXYZ(i+j,x+width*r.getX(j),r.getY(j)*height,z+width*.79*r.getZ(j))
   ridge.dispose();changed=true;i+=unit.count-3
  }
  if(changed){
   p.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere()
  }
 })
 profile.dispose()
 return found
}

export function addNature(root){
 let seed=57531
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const tau=Math.PI*2,U=(a,b)=>a+(b-a)*random(),choose=a=>a[Math.floor(random()*a.length)]
 const clear=boundaries(),obj=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 const grove=new T.Group();grove.name='Lake gardens';grove.userData.sculpted=sculptBackdrop(root);root.add(grove)
 const batches=[],clock={value:0},gust={value:1}
 function batch(name,g,sway=0,double=false){
  const a=g.attributes.position,colors=[]
  g.computeBoundingBox()
  const box=g.boundingBox
  for(let i=0;i<a.count;i++){
   const t=(a.getY(i)-box.min.y)/(box.max.y-box.min.y||1)
   colors.push(.56+.55*t,.61+.45*t,.74+.28*t)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const list=[];batches.push({name,g,sway,double,list})
  return (color,x,y,z,sx,sy,sz,rotation=0)=>{
   obj.position.set(x,y,z)
   obj.scale.set(sx,sy,sz)
   if(typeof rotation==='number')obj.rotation.set(0,rotation,0)
   else obj.quaternion.copy(rotation)
   obj.updateMatrix();list.push([obj.matrix.clone(),color])
  }
 }
 const bud=batch('Petal clusters',new T.OctahedronGeometry(1),.045)
 const leaf=batch('Mounded shrubs',new T.IcosahedronGeometry(1),.025)
 const canopy=batch('Orchard crowns',new T.IcosahedronGeometry(1),.065)
 const rock=batch('Shore stone',new T.DodecahedronGeometry(1))
 const bark=batch('Boughs',new T.CylinderGeometry(.44,1,1,5,1,true))
 const pine=batch('Fir stands',new T.ConeGeometry(1,1,6),.05)
 const hill=batch('Folded ridge',escarpment(4.1,12))
 const stalk=batch('Rush stems',new T.CylinderGeometry(.65,1,1,3,1,true),.04)
 const head=batch('Copper seed heads',new T.OctahedronGeometry(1),.06)
 function tuft(count){
  const p=[]
  for(let i=0;i<count;i++){
   const a=tau*i/count,c=Math.cos(a),s=Math.sin(a)
   p.push(-.12*s,-.02,.12*c,.12*s,-.02,-.12*c,.61*c,.62+.37*Math.sin(2.4*i+.8),.61*s)
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g
 }
 const grass=batch('Meadow blades',tuft(6),.09,true),reeds=batch('Reed fans',tuft(7),.13,true)
 const greens=[0x367663,0x538761,0x88a76a,0x4b9274],flowers=[0xf2a48b,0xf1c58b,0xffddba,0xdd7891,0xe3a9bc]
 const firs=[0x355b5a,0x406861,0x447569,0x53826c]
 const color=new T.Color()
 function shade(c,t){return color.setHex(c).multiplyScalar(t).getHex()}
 function branch(x,y,z,a,b,c,w){
  v.set(a-x,b-y,c-z)
  bark(0x774938,(x+a)/2,(y+b)/2,(z+c)/2,w,v.length(),w,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 // Broken contours and two layers of evergreen silhouettes behind the attractions.
 for(let i=0;i<36;i++){
  const a=tau*(i+random()*.3)/36,r=U(146,166)+(Math.cos(a)<-.48&&Math.sin(a)>.54?22:0),h=U(14,32)
  hill(choose([0x668789,0x80948e,0x70879a]),r*Math.cos(a),0,r*Math.sin(a)-10,U(19,28),h,U(19,28),a)
 }
 for(let i=0;i<360;i++){
  const a=i*2.39996,r=U(82,129),x=r*Math.cos(a),z=r*Math.sin(a)-12,h=U(3.8,10.5)
  if(!clear(x,z,2.8)||x>48&&x<110&&z>-68&&z<45||x<-45&&z>-76&&z<74)continue
  const c=choose(firs)
  for(let n=0;n<3;n++){
   const radius=h*(.23-.04*n)
   pine(shade(c,.78+.21*n),x,h*(.27+n*.23),z,radius,h*.56,radius,a+n)
  }
 }
 const trunks=[]
 for(let i=0;i<250&&trunks.length<27;i++){
  const a=i*2.39996,r=U(42,81),x=r*Math.cos(a),z=r*Math.sin(a)-20,h=U(3.1,6.1)
  if(!clear(x,z,3.9)||trunks.some(([u,w])=>(x-u)**2+(z-w)**2<41))continue
  trunks.push([x,z]);branch(x,-.08,z,x+.16,h*.52,z,h*.037)
  const tint=choose([0xc66d81,0xe49a95,0xd28091,0xe7ab90])
  for(let n=0;n<6;n++){
   const a=n*2.4,b=x+Math.cos(a)*h*.2,d=z+Math.sin(a)*h*.2,y=h*(.64+.051*n)
   branch(x+.16,h*.49,z,b,y,d,.092)
   canopy(shade(tint,.63+n*.082),b,y,d,h*.228,h*.172,h*.214,a)
   for(let j=0;j<3;j++){
    const u=a+j*1.2
    bud(choose(flowers),b+.16*h*Math.cos(u),y+.096*h,d+.16*h*Math.sin(u),.39,.25,.36,u)
   }
  }
 }
 // Seed cohesive pockets, then reject each outside the playable buffers.
 for(let i=0;i<155;i++){
  const t=i*2.39996,r=U(36,73),x=r*Math.cos(t),z=r*Math.sin(t)-20
  if(!clear(x,z,1.9))continue
  const c=choose(greens),bloom=choose(flowers)
  for(let j=0;j<5;j++){
   const a=j*2.4,w=U(.42,.98)
   leaf(shade(c,U(.69,1.15)),x+.78*Math.cos(a),w*.38,z+.78*Math.sin(a),w,w*.83,w*.8,a)
  }
  for(let j=0;j<22;j++){
   const a=j*2.4,b=x+U(1,3.9)*Math.cos(a),d=z+U(1,3.5)*Math.sin(a)
   if(!clear(b,d,.52))continue
   grass(choose(greens),b,0,d,.52,U(.27,.64),.52,a)
   if(i%3&&j%3===0){
    for(let k=0;k<3;k++){
     const u=a+k*2.094
     bud(k===0?0xffefbf:bloom,b+.14*Math.cos(u),.29+k*.06,d+.14*Math.sin(u),.14,.135,.15,u)
    }
   }
  }
  if(i%3===0)rock(choose([0x818680,0x918879,0x898494]),x-.76,.12,z+.39,1.09,.81,.86,t)
 }
 for(let i=0;i<410;i++){
  const a=tau*i/410,b=U(.65,1.88),x=24+(18+b)*Math.cos(a),z=3+(26+b)*Math.sin(a)
  if(!clear(x,z,.51)||Math.cos(8*a)<-.6)continue
  const h=U(.53,1.38)
  reeds(choose([0x73994e,0x9ea755,0x4e8870]),x,0,z,.49,h,.49,a)
  if(i%3===0){
   stalk(0x877c42,x,h*.5,z,.034,h,.034)
   head(0xb17036,x,h+.06,z,.078,.21,.078,a)
  }
 }
 // Short foreground copses break the seam between the ridges and meadow.
 const copses=batch('Blue cedar understory',new T.ConeGeometry(1,1,5,1,true),.028)
 for(let i=0;i<64;i++){
  const angle=3.12+i*.05,cx=Math.cos(angle)*96,cz=Math.sin(angle)*83
  for(let k=0;k<7;k++){
   const x=cx+U(-7,7),z=cz+U(-6,6),h=U(1.75,6.2)
   if(!clear(x,z,1.86))continue
   const c=choose([0x295858,0x41706a,0x486959,0x3a786a,0x677f64])
   copses(shade(c,.92),x,h*.34,z,h*.26,h*.71,h*.24,angle)
   copses(shade(c,1.23),x,h*.68,z,h*.183,h*.66,h*.18,angle+.62)
  }
 }
 // The main promenade's plum hedge borders repeat at the outer gardens.
 const hedges=batch('Ribbon hedges',new T.IcosahedronGeometry(1))
 for(const [cx,cz,rx,rz] of [[-20,13,8.5,8.4],[-26,35,8.5,4.8],[24,3,19.7,28.3],[-9,55,8,7],[72,-8,11.7,11.7],[71,-41,12,12]]){
  for(let i=0;i<54;i++){
   const a=i*tau/54,x=cx+rx*Math.cos(a),z=cz+rz*Math.sin(a)
   if(!clear(x,z,1.21))continue
   const tint=choose([0x266b51,0x2d745b,0x407c55])
   hedges(tint,x,.31,z,.77,.52,1.04,-a)
   const n=i%4
   for(let k=0;k<2;k++){
    const d=.33*(2*k-1)
    bud(n===0?0xffde8e:n===1?0xfba487:0xe67c8f,x+d*Math.sin(a),.805,z-d*Math.cos(a),.215,.155,.215,a)
   }
  }
 }
 for(const {name,g,sway,double,list} of batches){
  if(!list.length){g.dispose();continue}
  const material=new T.MeshLambertMaterial({vertexColors:true,side:double?T.DoubleSide:T.FrontSide,emissive:0x090e18})
  if(sway){
   material.customProgramCacheKey=()=> 'groveWind'
   material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{groveTime:clock,groveGust:gust,groveSway:{value:sway}})
    s.vertexShader='uniform float groveTime,groveGust,groveSway;\n'+s.vertexShader.replace('#include <project_vertex>',`
      vec3 anchor=instanceMatrix[3].xyz;
      float phase=anchor.x*.24+anchor.z*.09+groveTime*1.55;
      float bend=groveSway*groveGust*(.65*sin(phase)+.35*sin(phase*1.71));
      transformed.xyz+=vec3(bend,0.,bend*.3)*max(0.,position.y+.27);
      #include <project_vertex>`)
   }
  }
  const mesh=new T.InstancedMesh(g,material,list.length);mesh.name=name
  list.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.setHex(col))})
  mesh.computeBoundingSphere();mesh.boundingSphere.radius+=.35
  grove.add(mesh)
 }
 return (time,stage)=>{clock.value=time;gust.value=stage===2?1.36:stage===1?.72:1}
}

// Headless geometry guard. Run only in the build audit, never in the frame loop.
export function auditNature(){
 const root=new T.Group(),tick=addNature(root),clear=boundaries()
 const m=new T.Matrix4(),v=new T.Vector3()
 let calls=0,triangles=0,nearest=Infinity,violations=0,instances=0
 const species={}
 for(const stage of [0,1,2])tick(30,stage)
 root.traverse(obj=>{
  if(!obj.isInstancedMesh)return
  const g=obj.geometry,p=g.attributes.position
  const shader={uniforms:{},vertexShader:T.ShaderLib.lambert.vertexShader}
  obj.material.onBeforeCompile(shader)
  const sway=shader.uniforms.groveSway?.value||0
  if(sway&&!shader.vertexShader.includes('float bend='))throw Error('missing wind hook')
  calls++;species[obj.name]=obj.count;instances+=obj.count
  triangles+=(g.index?.count??p.count)*obj.count/3
  for(let i=0;i<obj.count;i++){
   obj.getMatrixAt(i,m)
   for(let j=0;j<p.count;j++){
    for(let wind=sway?-1:0;wind<=(sway?1:0);wind++){
     v.fromBufferAttribute(p,j)
     const dx=wind*1.36*sway*Math.max(0,v.y+.27)
     v.x+=dx;v.z+=dx*.3;v.applyMatrix4(m)
     if(!Number.isFinite(v.x+v.y+v.z)||!clear(v.x,v.z,.08))violations++
     nearest=Math.min(nearest,Math.hypot(v.x,v.z+20))
    }
   }
  }
 })
 const report={calls,triangles,instances,nearest,violations,species}
 if(calls>18||triangles>65000||nearest<35||violations)throw Error(JSON.stringify(report))
 return report
}



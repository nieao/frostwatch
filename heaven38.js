// All coordinates are local to the battle group. Four persistent instance
// buffers, no DOM, texture loads, effect lights, shadow casters or game RNG.
export function heaven38(T,scene){
 const {sin,cos,max,min,sqrt,PI}=Math,TAU=2*PI
 const sat=x=>min(1,max(0,x)),fract=x=>x-Math.floor(x)
 const radius=[0,4.3,4.7,4.5,3.5,4.4],life=[0,1.08,2.24,1.55,1.48,1.23]
 const tone=[0,0xa689ff,0x49cfcc,0xff5823,0xffc748,0x45c8ff]
 const milk=0xfffada,frost=0xbcffff,blue=0x52cfff
 const layers=[],obj=new T.Object3D(),color=new T.Color(),up=new T.Vector3(0,1,0),dir=new T.Vector3()
 function layer(geo,n,opacity,order,glow=false){
   const mat=new T.MeshBasicMaterial({transparent:true,opacity,depthWrite:false,
     fog:false,toneMapped:false,blending:glow?T.AdditiveBlending:T.NormalBlending})
   const m=new T.InstancedMesh(geo,mat,n)
   m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   m.setColorAt(0,color);m.instanceColor.setUsage(T.DynamicDrawUsage)
   m.count=0;m.visible=false;m.frustumCulled=false;m.renderOrder=order
   layers.push(m);scene.add(m);return m
 }
 const tube=new T.CylinderGeometry(1,1,1,5,1,true)
 const glass=layer(new T.BoxGeometry(),80,.39,9)
 const lines=layer(tube,2304,.92,11)
 const mist=layer(tube,512,.25,12,true)
 const jewels=layer(new T.OctahedronGeometry(1),1024,.97,10)
 const spells=[],frozen=new Map(),shards=[]
 let time=0,frame=0,previous=null
 function emit(m,c,x,y,z,w,h,d){
   if(m.count>=m.instanceMatrix.count||w<.0002||h<.0002)return
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.updateMatrix()
   m.setMatrixAt(m.count,obj.matrix);m.setColorAt(m.count++,color.setHex(c))
 }
 function rod(m,c,x,y,z,X,Y,Z,w){
   dir.set(X-x,Y-y,Z-z)
   const len=dir.length()
   if(len<.001||w<.0002)return
   obj.quaternion.setFromUnitVectors(up,dir.multiplyScalar(1/len))
   emit(m,c,(x+X)/2,(y+Y)/2,(z+Z)/2,w,len+w*.52,w)
 }
 function gem(c,x,y,z,r,h,a=0){
   obj.rotation.set(.12,a,a*.38);emit(jewels,c,x,y,z,r,h,r)
 }
 function arc(m,c,x,y,z,r,w,n=30,a=0,span=TAU){
   let X=x+r*cos(a),Z=z+r*sin(a)
   for(let i=1;i<=n;i++){
     const t=a+span*i/n,u=x+r*cos(t),v=z+r*sin(t)
     rod(m,c,X,y,Z,u,y,v,w);X=u;Z=v
   }
 }
 function bolt(x,y,z,X,Y,Z,w,c,seed){
   const n=Y-y< -4?13:6
   let a=x,b=y,d=z
   for(let j=1;j<=n;j++){
     const t=j/n,f=sin(PI*t)*(n>8?.58:.25),s=j*19.3+seed
     const u=x+(X-x)*t+f*sin(s*4.7),v=y+(Y-y)*t+f*cos(s),q=z+(Z-z)*t+f*sin(s*7.7)
     rod(lines,frost,a,b,d,u,v,q,w);rod(mist,c,a,b,d,u,v,q,w*4.3)
     a=u;b=v;d=q
   }
 }
 function cast(kind,x,z){
   if(!Number.isInteger(kind)||!(kind>=1&&kind<=5)||!Number.isFinite(x+z))return
   if(spells.length>=6)spells.shift()
   const a={kind,x,z,t:0,links:null}
   // Snapshot before the next Wasm read overwrites pooled target objects.
   if(previous?.length)capture(a,previous)
   spells.push(a)
 }
 function capture(a,targets){
   const {kind:k,x,z}=a,r=radius[k]
     a.links=targets.filter(e=>(e.x-x)**2+(e.z-z)**2<=r*r)
       .sort((u,v)=>(u.x-x)**2+(u.z-z)**2-(v.x-x)**2-(v.z-z)**2)
       .slice(0,8).map(e=>({x:e.x,y:e.y+1,z:e.z}))
     a.y=a.links.length?min(...a.links.map(e=>e.y-1)):0
 }
 function draw(a,targets){
   const {kind:k,x,z,t}=a,c=tone[k],r=radius[k],p=t/life[k],f=sat((1-p)*4)
   if(!a.links)capture(a,targets)
   const y=a.y+.19
   // A gilded impact seal with six evenly spaced points.
   arc(lines,c,x,y,z,r*(1-(1-sat(p*5))**3),.04*f)
   for(let j=0;j<6;j++){
     const b=j*PI/3+t*.47
     gem(j%2?milk:c,x+r*cos(b),y+.08,z+r*sin(b),.108*f,.19*f,b)
   }
   if(k===1||k===5){
     const seed=Math.floor(9*t)*2.17,w=f*(.092+.025*cos(18*t))
     bolt(x+1.23,y+12,z-.32,x,y+.49,z,w,c,seed)
     let u=x,v=y+.49,q=z
     for(const e of a.links){
       bolt(u,v,q,e.x,e.y,e.z,w*.55,c,seed+v)
       if(k===1){u=e.x;v=e.y;q=e.z}
     }
     for(let j=0;j<6;j++){
       const b=TAU*j/6,u=x+cos(b)*r*.77,q=z+sin(b)*r*.77
       bolt(x,y+6.6,z,u,y+.28,q,w*.39,c,seed+j)
       if(k===5)gem(blue,u,y+.33,q,.28*f,(.57+.27*sin(j))*f,b)
     }
   }else if(k===2){
     // Broken spiral ribbons open at the top, leaving the riders visible.
     for(let j=0;j<3;j++){
       let X=x,Y=y,Z=z
       for(let i=0;i<=52;i++){
         const h=i/52,b=h*13+j*TAU/3-t*6.6
         const R=(.32+2.62*h)*(.98+.06*sin(b*2))*f
         const u=x+R*cos(b)+.43*h*sin(t*4),v=y+h*6.65,q=z+R*sin(b)
         if(i%13>1){
           rod(lines,j===1?0xabf9eb:c,X,Y,Z,u,v,q,(.027+.036*h)*f)
           rod(mist,0xb3faff,X,Y,Z,u,v,q,(.11+.24*h)*f)
         }
         if(i%3===0)gem(i%2?0xffce69:0xe1ffff,u,v,q,.104*f,.187*f,b)
         X=u;Y=v;Z=q
       }
     }
   }else if(k===3){
     for(let i=0;i<12;i++){
       const b=i*2.4,R=2.93*sqrt(i/12),u=x+R*cos(b),q=z+R*sin(b)
       const h=sat((t-i*.052)/.47)
       if(!h)continue
       const v=y+11*(1-h*h),X=u+(v-y)*.28
       if(h<1){
         rod(mist,c,X,v,q,X+1.04,v+3.7,q,.48)
         rod(lines,0xff832d,X,v,q,X+.64,v+2.3,q,.146)
         gem(0xffcf55,X,v,q,.364,.55,-.74)
       }else{
         const age=sat((t-i*.052-.47)/.53)
         for(let j=0;j<7;j++){
           const d=TAU*j/7
           gem(j%2?0xff5422:0xffc337,u+cos(d)*age,y+sin(PI*age)*.91,q+sin(d)*age,
             .186*(1-age),.48*(1-age),d)
         }
       }
     }
   }else{
     // Lantern halo, falling gold threads and a luminous central column.
     rod(mist,0xffc64c,x,y,z,x,y+12,z,r*.76*f)
     for(let j=0;j<12;j++){
       const b=j*PI/6+t*.4,u=x+r*.88*cos(b),q=z+r*.88*sin(b)
       const h=fract(j*.618-t*.7)*8
       rod(mist,c,u,y,q,u,y+10,q,.103*f)
       rod(lines,milk,u,y+h,q,u,y+h+.83,q,.028*f)
       gem(milk,u,y+h,q,.088*f,.196*f)
     }
     for(let j=0;j<2;j++)arc(lines,j?milk:c,x,y+6.3+j*.24-p*2.5,z,r*(.93-.17*j),.05*f)
   }
 }
 function status(e){
   const {id,x,y,z,kind,ice,fire,melt,lift}=e
   const s=kind===6?1.48:kind===2?1.17:kind===3?.86:kind===4?1.04:1
   if(ice>0){
     let m=frozen.get(id)
     if(!m){m={};frozen.set(id,m)}
     m.x=x;m.y=y;m.z=z;m.s=s;m.frame=frame
     const p=sat(1-ice/3.6),r=s*.695,h=2.19*s
     obj.rotation.set(0,0,0)
     emit(glass,0x48ccff,x,y+h*.5,z,2*r,h,2*r)
     for(let j=0;j<4;j++){
       const u=j<2?1:-1,v=j===1||j===2?1:-1
       const X=x+u*r,Z=z+v*r
       rod(lines,blue,X,y,Z,X,y+h,Z,.027*s)
       rod(lines,frost,X,y+h,Z,x-v*r,y+h,z+u*r,.034*s)
       if(p>.18){
         // Zigzag cracks sit on the actual four planes of the block.
         let a=X,b=y+h,d=Z
         for(let i=0;i<4;i++){
           const t=sat((p-.18-i*.17)*6)
           if(!t)break
           const l=[.48,.32,.72,.61][i]
           const A=a+(X-(u+v)*r*l-a)*t,B=b-h*.228*t,D=d+(Z+(u-v)*r*l-d)*t
           rod(lines,frost,a,b,d,A,B,D,.019*s);a=A;b=B;d=D
         }
       }
     }
   }
   if(fire>0||lift>0||melt>0){
     const gold=melt>0,flame=!gold&&fire>0
     for(let j=0;j<8;j++){
       const p=fract(j*.618+time*(flame?1.22:.83)),b=j*2.4+time*(flame?1:6)
       const r=s*(gold?.68+p*.31:flame?.46-p*.13:.76)
       const v=s*(gold?p*1.8:flame?p*1.53+.19:p*1.22)
       const w=s*sin(p*PI)*(gold?.095:flame?.214:.095)
       gem(gold?j%2?milk:0xffc02b:flame?j%2?0xff5e19:0xffbf31:frost,
         x+cos(b)*r,y+v,z+sin(b)*r,w,w*(flame?2.42:1.7),sin(b))
     }
     if(gold)arc(lines,0xffdd59,x,y+.121,z,.72*s,.048*sat(melt*6),12)
   }
 }
 function reset(){
   spells.length=shards.length=0;frozen.clear();time=frame=0;previous=null
   for(const m of layers){m.visible=false;m.count=0}
 }
 function update(dt,targets=[]){
   if(!Number.isFinite(dt)||dt<0)dt=0
   time+=dt;frame++;previous=targets
   for(const m of layers)m.count=0
   for(let i=spells.length-1;i>=0;i--){
     const a=spells[i];a.t+=dt
     if(a.t>=life[a.kind])spells.splice(i,1)
     else draw(a,targets)
   }
   for(const e of targets)if(e.ice>0||e.melt>0||e.fire>0||e.lift>0)status(e)
   for(const [id,m] of frozen)if(m.frame!==frame){
     frozen.delete(id);m.age=0
     if(shards.length>=64)shards.shift()
     shards.push(m)
   }
   for(let i=shards.length-1;i>=0;i--){
     const m=shards[i],t=m.age/.65
     if(t>=1){shards.splice(i,1);continue}
     for(let j=0;j<15;j++){
       const b=j*2.4,R=m.s*(.47+t*(1.1+.37*cos(j)))
       const y=m.y+m.s*max(.072,.35+j*.114+t*(2.87-6.18*t))
       const w=m.s*(1-t)*.173
       gem(j%3?blue:frost,m.x+R*cos(b),y,m.z+R*sin(b),w,w*1.68,b+t*13)
     }
     m.age+=dt
   }
   for(const m of layers){
     m.visible=m.count>0
     if(!m.visible)continue
     for(const a of [m.instanceMatrix,m.instanceColor]){
       a.clearUpdateRanges?.();a.addUpdateRange?.(0,m.count*a.itemSize);a.needsUpdate=true
     }
   }
 }
 return {cast,update,reset}
}

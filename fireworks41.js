// Analytic motion in battlefield coordinates. Event-local seeds and absolute
// ages keep pause, replay and frame rate independent of the game's RNG.
export function fireworks41(T,scene){
 const {sin,cos,sqrt,abs,exp,min,max,PI}=Math,tau=2*PI
 const sat=x=>min(1,max(0,x)),frac=x=>x-Math.floor(x)
 const candy=[0xff4779,0x25eee4,0xffbc24,0xbb78ff,0x99f94a,0xff663a,0x36beff]
 const coats=[0x284873,0x7334ac,0x455e91,0xc02d42,0x1479c1,0x1da080,0x911f58]
 const skins=[0xffbb85,0x98d28c,0x76ad99,0x88d69a,0x87d7e6,0x9ae192,0x9774b9]
 const white=0xf7ffff,silver=0xabeaff,gold=0xffd44e,ink=0x262039
 const layers=[],dead=[],sky=[]
 const obj=new T.Object3D(),col=new T.Color(),up=new T.Vector3(0,1,0)
 const dir=new T.Vector3(),offset=new T.Vector3(),q=new T.Quaternion(),angles=new T.Euler()
 const pulseLight=new T.PointLight(0xffaa50,0,8,2)
 scene.add(pulseLight)
 let serial=0
 function layer(name,geo,mat,n){
   const m=new T.InstancedMesh(geo,mat,n)
   m.name='Festival '+name
   m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   m.setColorAt(0,col);m.instanceColor.setUsage(T.DynamicDrawUsage)
   m.frustumCulled=false;m.visible=false;m.count=0
   layers.push(m);scene.add(m)
   return m
 }
 const flat=new T.MeshBasicMaterial({toneMapped:false,fog:false})
 const satin=new T.MeshLambertMaterial({emissive:0x19111f,flatShading:true})
 const beans=layer('candies',new T.IcosahedronGeometry(1,0),satin,1460)
 const toys=layer('costumes',new T.BoxGeometry(),satin,384)
 const sparks=layer('sparks',new T.OctahedronGeometry(1),flat,3400)
 // The halo's apparent radius is capped at close range. Occluded sources
 // remain occluded; never replace the whole view with a full-screen flash.
 const glow=layer('haloes',new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:'varying vec2 v;varying vec3 hue;void main(){v=position.xy;hue=instanceColor; vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float r=min(length(instanceMatrix[0].xyz),max(.0,-p.z*.175));p.xy+=v*r;gl_Position=projectionMatrix*p;}',
   fragmentShader:'varying vec2 v;varying vec3 hue;void main(){float a=max(0.,1.-dot(v,v));gl_FragColor=vec4(hue,a*a*a*.33);}'
 }),260)
 glow.renderOrder=15
 // The last scale channel packs alpha and the surface type. A single batch
 // draws horizontal pressure waves and billowing, camera-facing smoke.
 const vapor=layer('wave and mist',new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`varying vec2 v;varying vec3 tint;varying float mode;
   void main(){
     tint=instanceColor;v=position.xy;mode=instanceMatrix[2].z;
     vec4 p=modelViewMatrix*instanceMatrix[3];
     if(mode>1.)p+=modelViewMatrix*vec4(v.x*instanceMatrix[0].x,0.,v.y*instanceMatrix[1].y,0.);
     else p.xy+=v*min(instanceMatrix[0].x,max(.0,-p.z*.135));
     gl_Position=projectionMatrix*p;
   }`,
   fragmentShader:`varying vec2 v;varying vec3 tint;varying float mode;
   void main(){
     float r=length(v);
     if(r>1.)discard;
     if(mode>1.){
       float crest=1.-smoothstep(.004,.033,abs(r-.946));
       float ripple=1.-smoothstep(.0,.021,abs(r-.803));
       float wake=.29*smoothstep(.57,.935,r)*(1.-smoothstep(.932,.983,r));
       gl_FragColor=vec4(mix(tint,vec3(1.),crest*.79),min(1.,crest+.48*ripple+wake)*(mode-2.));
     }else{
       float curl=.118*sin(8.*v.x+v.y*5.)*sin(v.x*4.-v.y*7.);
       float alpha=(1.-smoothstep(.15,.95,r+curl))*mode;
       gl_FragColor=vec4(mix(tint,vec3(.91,.85,.81),.33+.24*v.y),alpha);
     }
     #include <colorspace_fragment>
   }`
 }),132)
 vapor.renderOrder=13;vapor.material.forceSinglePass=true
 function put(m,c,x,y,z,w,h,d){
   if(m.count>=m.instanceMatrix.count||w<.0001||h<.0001)return
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.updateMatrix()
   m.setMatrixAt(m.count,obj.matrix);m.setColorAt(m.count++,col.setHex(c))
 }
 function halo(c,x,y,z,r){
   obj.quaternion.identity();put(glow,c,x,y,z,r,r,r)
 }
 function ray(c,x,y,z,a,b,d,width,len){
   dir.set(a,b,d)
   if(dir.lengthSq()<1e-10)return
   obj.quaternion.setFromUnitVectors(up,dir.normalize())
   put(sparks,c,x,y,z,width,len,width)
 }
 function flash(x,y,z,t,s){
   const f=sat(1-t/.266),r=s*(1.12-f*.81)
   if(!f)return
   if(f*f*32*s>pulseLight.intensity){pulseLight.intensity=f*f*32*s;pulseLight.position.set(x,y+.4,z)}
   halo(white,x,y,z,1.89*s*f)
   for(let i=0;i<12;i++){
     const a=2.4*i,v=(i+.5)/6-1,h=sqrt(1-v*v),u=cos(a)*h,w=sin(a)*h
     ray(i%2?silver:white,x+r*u,y+r*v,z+r*w,u,v,w,.092*s*f,s*f*(i%3?.61:1.04))
   }
 }
 // Analytic rebounds. Each impact loses 52 percent of vertical velocity.
 function bounce(y,floor,speed,gravity,t){
   const v=sqrt(speed*speed+2*gravity*max(0,y-floor))
   let d=t-(speed+v)/gravity
   if(d<0)return y+t*(speed-.5*gravity*t)
   let up=.48*v
   for(let k=0;k<3;k++){
     const duration=2*up/gravity
     if(d<duration)return floor+d*(up-.5*gravity*d)
     d-=duration;up*=.48
   }
   return floor
 }
 function detonate(e,t,big,detail){
   const {x,y,z,a}=e,S=big?1.86:e.s
   const age=t/(big?1.48:1.06)
   if(age>=1)return
   const rush=sat(t/(big?.66:.44)),R=(big?4.38:1.84*S)*(1-(1-rush)**3)
   if(detail&&rush<1){
     obj.quaternion.identity()
     put(vapor,big?0xff963a:0xffcf63,x,y-.17+t*.47,z,R,R,2+.81*(1-rush*rush))
   }
   if(t<.345){
     const f=sat(1-t/.345),w=S*(.29+.34*sin(PI*f))*f
     obj.quaternion.identity()
     put(sparks,white,x,y+t*.58,z,w,w*1.52,w)
     halo(0xff8e23,x,y+.21,z,w*3.8)
     const n=big?13:detail?7:3
     for(let i=0;i<n;i++){
       const b=a+tau*i/n,u=cos(b),v=sin(b),d=S*(.17+t*2.39)
       const h=.18+.45*(i%3)+t
       ray(i%3?0xff9522:0xffde73,x+u*d,y+h*d,z+v*d,u,h+.45,v,.34*w,.91*w)
     }
   }
   if(!detail)return
   // Nested peony sprays trace true arcs. Silver leaders split into
   // staggered gold and amber tails, then descend through the fading plume.
   const count=big?17:5
   for(let i=0;i<count;i++){
     const b=a+tau*i/count,u=cos(b),v=sin(b),m=frac(i*.619+a)
     const height=(big?4.5:2.05)*(.5+.64*m),radius=(big?4.19:1.75)*(.88+.18*sin(b))
     const q=(age-.035-m*.079)/(.69+.16*m)
     if(q<=0||q>=1.22)continue
     for(let j=0;j<(big?9:5);j++){
       const p=q-j*.039
       if(p<0)break
       const r=radius*p*(1.42-.42*p),Y=y+4*height*p*(1-p)
       if(Y<.14)continue
       const X=x+r*u,Z=z+r*v,dx=radius*(1.42-.84*p),dy=4*height*(1-2*p)
       const fade=sat((1.22-q)*4)*(1-.094*j)
       const w=fade*(big?.085:.056)
       ray(!j?white:j<3?0xffdb60:0xff8625,X,Y,Z,dx*u,dy,dx*v,w,
         max(w*1.32,.027*sqrt(dx*dx+dy*dy))*fade)
       if(!j&&big)halo(gold,X,Y,Z,w*6)
     }
   }
   if(age>.095){
     obj.quaternion.identity()
     const n=big?12:3
     for(let j=0;j<n;j++){
       const b=a+j*tau/n,d=(big?2.6:1.21)*sqrt(age),w=S*(.28+.59*age)
       put(vapor,j%2?0x5d5465:0x997a71,x+d*cos(b)+age*.6,y+age*(1.06+.34*(j%3)),z+d*sin(b),
         w,w,.19*sat((age-.095)*6)*(1-age*age))
     }
   }
 }
 function random(seed){
   let n=Number.isFinite(seed)?seed>>>0:Math.imul(++serial,0x85ebca6b)
   return ()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)
 }
 function burst(x,y,z,variant,kind=1,seed){
   if(!Number.isFinite(x+y+z))return
   const rnd=random(seed)
   const k=kind>=1&&kind<=6?kind|0:1
   const v=Number.isFinite(variant)?Math.abs(variant|0)%3:Math.floor(rnd()*3)
   const s=k===6?1.34:k===2?1.12:k===3?.88:1
   if(dead.length>=48)dead.shift()
   dead.push({x,y,z,k,v,s,t:0,a:rnd()*tau,c:Math.floor(rnd()*7),life:v===2?1.64:v===1?1.31:1.12})
 }
 // The head, a coat with brass buttons, mittens and boots are rigid toy
 // clusters. Local offsets rotate with the same quaternion as their parent.
 function doll(m,c,x,y,z,w,h,d){
   offset.set(x,y,z).applyQuaternion(q)
   obj.quaternion.copy(q)
   put(m,c,baseX+offset.x,baseY+offset.y,baseZ+offset.z,w,h,d)
 }
 let baseX,baseY,baseZ
 function death(e,t,detail){
   const {x,y,z,k,v,s,a,c,life}=e
   const p=t/life,f=sat((1-p)*3.8),floor=max(.12,y-.93*s)
   const h=v===2?min(t,.37):0
   const spread=v===2?sat((t-.235)*4):1
   flash(x,y,z,t,s)
   detonate(e,t,false,detail)
   if(v===2&&t>=.34)flash(x,y+2.22,z,t-.34,s*.76)
   // Radial pop, skipping sweets, or a twisting upward fountain.
   for(let j=0;j<21;j++){
     const b=j*2.39996+a+(v===2?3.7*t:0),m=frac(.61803*j+a)
     const u=t*(1.06-.27*m),r=s*(v===2?.45+1.85*u:v===1?.21+2.9*u:.17+2.27*u)*(1-.4*m)
     const X=x+r*cos(b),Z=z+r*sin(b)
     const Y=bounce(y,floor,(v===2?10.8:v===1?3.9:6.5)-m*3.7,13.84,u)
     const w=s*(.093+.053*m)*sat((1-p-.16*m)*4)
     obj.rotation.set(b+t*9,a,t*7)
     put(beans,candy[(c+j)%7],X,Y,Z,w,w*1.41,w)
     if(j%4===0&&t<.57)ray(white,X,Y+.41*w,Z,1,1,0,w*.51,w*1.84)
     if(detail&&j%6===0)halo(candy[(c+j)%7],X,Y,Z,w*3.7)
   }
   for(let j=0;j<6;j++){
     const b=a+j*2.4,r=(.24+t*(j===0?1.42:2.36+.55*cos(b)))*spread*s
     const speed=(v===1?4.58:v===2?6.64:6.8)*(.89+.18*cos(j))
     const H=(j===0?.66:j===1?0:j<4?.09:-.45)*s
     baseX=x+cos(b)*(r+.19*(1-spread))+h*.55*sin(a)
     baseZ=z+sin(b)*(r+.19*(1-spread))+h*.55*cos(a)
     baseY=bounce(y+H,floor+.104,speed+(v===2?2.21:0),v===1?16.8:15.6,t)
     baseY+=sin(PI*p)*(j===0?.96:.23)*sat(1.25-t*1.31)
     const w=f*s*(j===0?1.16:j===1?1.12:1.34),spin=t*(v===2?9:5.2)*(j%2?1:-1)
     if(!j)angles.set(.21*spin-.39,a*.3+spin*.77,spin*.53)
     else angles.set(spin*(.88+.2*sin(b)),b+.54*spin,spin*.65)
     q.setFromEuler(angles)
     const piece=(m,col,X,Y,Z,W,D,L)=>doll(m,col,X*w,Y*w,Z*w,W*w,D*w,L*w)
     if(j===0){
       halo(silver,baseX,baseY,baseZ,.838*w)
       piece(beans,skins[k],0,0,0,.362,.34,.35)
       for(const sign of [-1,1]){
         piece(beans,white,.122*sign,.036,.27,.101,.118,.091)
         piece(beans,ink,.121*sign,.053,.344,.049,.053,.026)
       }
       piece(beans,ink,0,-.113,.308,.078,.055,.048)
       piece(toys,k===6?gold:coats[k],0,.303,0,.48,.109,.407)
       piece(beans,k===6?0xff4167:gold,0,.425,0,.077,.124,.077)
     }else if(j===1){
       piece(toys,coats[k],0,0,0,.55,.49,.415)
       piece(toys,gold,0,.05,.211,.114,.127,.036)
     }else if(j<4){
       piece(beans,skins[k],0,.086,0,.137,.156,.128)
       piece(toys,coats[k],0,-.077,0,.204,.212,.2)
       piece(beans,gold,0,-.02,0,.146,.062,.143)
     }else{
       piece(beans,ink,0,-.055,.054,.158,.132,.216)
       piece(toys,k===6?gold:coats[k],0,.058,0,.226,.136,.228)
     }
   }
 }
 function addSky(x,y,z,delay,show,index,rnd){
   if(sky.length>=12)sky.shift()
   const a=tau*rnd()
   sky.push({x,y,z,a,c:show?[0,1,3,5,2,6,0][index]:Math.floor(rnd()*7),
     t:-delay,show,flight:show?.62+rnd()*.25:.85,life:show?1.72:1.52,
     dx:cos(a)*(4.5+2*rnd()),dz:sin(a)*(4.5+2*rnd()),bend:(rnd()>.5?1:-1)*(1.92+rnd())})
 }
 function bomb(x,z,seed){
   if(Number.isFinite(x+z))addSky(x,abs(x)<3.55&&abs(z)<3.55?2.8:.8,z,0,false,0,random(seed))
 }
 function celebrate(seed){
   const rnd=random(seed)
   for(let i=0;i<7;i++){
     // Stage the bursts to either side of the clock, then crown the centre.
     // Keep the highest shells towards the viewer in the lower arcade view.
     const X=[-4.8,4.8,-3.6,3.6,-5.7,5.7,0][i]
     const Y=[6.8,7.3,8.5,8.2,6.1,6.5,9.5][i]
     const Z=[1.5,1.9,3.8,3.4,-.68,-.52,4.4][i]
     addSky(X,Y,Z,.217*i,true,i,rnd)
   }
 }
 function comet(e,t){
   const {x,y,z,a,c,dx,dz,bend,flight,show}=e
   const p=t/flight,tail=show?.28:.315
   if(t>=flight+tail)return
   let X,Y,Z
   for(let i=0;i<24;i++){
     const u=(t-tail*i/23)/flight
     if(show&&u<0)break
     const q=1-u,H=sin(PI*u)*bend
     const U=x+(show?-x*.31:dx)*q-H*sin(a)
     const V=show?y-(y-3.6)*q*q:y+10.3*(1-.39*u-.61*u*u)
     const W=z+(show?-z*.31:dz)*q+H*cos(a)
     const f=(1-i/25)*sat((flight+tail-t)/tail)
     if(i===0){
       if(u<=1){
         halo(0xffc551,U,V,W,show?.87:1.68)
         obj.quaternion.identity()
         put(beans,white,U,V,W,.136,.163,.136)
       }
     }else if(u<=1){
       const A=U-X,B=V-Y,D=W-Z
       const l=sqrt(A*A+B*B+D*D)
       const w=f*(show?.107:.179)
       // A silver core bordered by offset turquoise and sunset streamers.
       // The overlap fills the pinched ends even in a close orbit.
       const midX=U-A*.5,midY=V-B*.5,midZ=W-D*.5
       ray(show&&i>9?gold:white,midX,midY,midZ,A,B,D,w,l*1.42)
       if(!show){
         const angle=a+1.73*u,off=w*1.38
         const ox=cos(angle)*off,oz=sin(angle)*off
         ray(0x28edff,midX+ox,midY,midZ+oz,A,B,D,w*.815,l*1.51)
         ray(0xff4c77,midX-ox,midY,midZ-oz,A,B,D,w*.815,l*1.51)
         if(i%3===1)halo(i%2?0x6efaff:0xff7686,U,V,W,w*5.8)
       }
       if(i===1&&!show){
         ray(0xff375f,X,Y,Z,A,B,D,.275,.58)
         ray(gold,X+A,Y+B,Z+D,A,B,D,.258,.128)
       }
       if(i%2)ray(candy[c],U+sin(i*14)*.49,V,W+cos(i*14)*.49,A,B,D,w*.49,.182*f)
     }
     X=U;Y=V;Z=W
   }
   if(!show&&p<1){
     // A floating, open reticle clears the battlements. Four inward-pointing
     // chevrons descend with the fuse, without placing a wall over the actors.
     const gy=y+(y>2?2.48:1.86)-.72*p
     for(let j=0;j<4;j++){
       const a=j*PI*.5+t*.81
       for(let i=-3;i<=3;i++){
         const b=a+i*.117
         ray(i===0?white:0x71eaff,x+4.15*cos(b),gy,z+4.15*sin(b),-sin(b),0,cos(b),.048,.313)
       }
       const u=cos(a),v=sin(a),r=3.65-.47*p
       for(let h=-1;h<=1;h+=2){
         ray(gold,x+r*u+.137*v*h,gy+.144,z+r*v-.137*u*h,
           .36*u+.274*v*h,.289,.36*v-.274*u*h,.084,.34)
       }
     }
     // Broken target circle leaves the centre of the impact readable.
     for(let i=0;i<36;i++){
       const b=i*tau/36+p*.64
       ray(i%3?gold:white,x+4.15*cos(b),y-.52,z+4.15*sin(b),-sin(b),0,cos(b),.035+.028*p,.318)
     }
   }
 }
 function blossom(e,t){
   const {x,y,z,a,c,show,life}=e
   const fade=sat((life-t)*2.13)
   flash(x,y,z,t,show?1.4:1.67)
   if(!show)detonate(e,t,true,true)
   const n=show?48:61
   // A spherical shell of pearls with staggered gold after-images. The
   // lower hemisphere of ground effects is reflected into a low fan.
   for(let j=0;j<n;j++){
     const b=a+j*2.39996323,h=show?2*(j+.5)/n-1:(j+.3)/n
     const m=frac(j*.618+a),r=(show?3.65:4.28)*(.78+.24*m)
     const l=sqrt(1-h*h),u=cos(b)*l,v=sin(b)*l
     const hue=j%6===0?white:j%5===0?gold:candy[(c+(j%3===0?1:0))%7]
     const w=(show?.108:.105)*fade*(.84+.21*sin(24*t+b))
     for(let k=0;k<4;k++){
       const age=t-k*.058
       if(age<0)break
       const d=r*(1-exp(-3.25*age))
       const U=x+d*u,V=y+d*h+age*(show?.62:1.07)-1.7*age*age,W=z+d*v
       if(V<.135)continue
       if(!k&&j%4===0)halo(hue,U,V,W,w*6.1)
       const length=w*(1.71+2.52*exp(-3.2*age))
       ray(k===0?hue:k===1?gold:0xff9833,U,V,W,u,h+.18-age*age,v,
         w*(1-.232*k),length*(1-.22*k))
     }
   }
 }
 function flight(){
   for(let i=sky.length-1;i>=0;i--){
     const e=sky[i],t=Math.round(e.t*1e6)*1e-6
     if(e.show||t>=e.flight||t<0)continue
     const u=t/e.flight,h=sin(PI*u)*e.bend
     return {x:e.x+e.dx*(1-u)-h*sin(e.a),y:e.y+10.3*(1-.39*u-.61*u*u),z:e.z+e.dz*(1-u)+h*cos(e.a)}
   }
   return null
 }
 function reset(){
   pulseLight.intensity=0
   serial=dead.length=sky.length=0
   for(const m of layers){m.count=0;m.visible=false}
 }
 function update(dt){
   pulseLight.intensity=0
   if(!Number.isFinite(dt)||dt<0)dt=0
   for(const m of layers)m.count=0
   for(let j=sky.length-1;j>=0;j--){
     const e=sky[j],t=Math.round((e.t+=dt)*1e6)*1e-6
     if(t<0)continue
     if(t>=e.flight+e.life){sky.splice(j,1);continue}
     comet(e,t)
     if(t>=e.flight)blossom(e,t-e.flight)
   }
   // Cull first so a seek and a full replay choose the same detailed effects.
   for(let j=dead.length-1;j>=0;j--){
     const e=dead[j]
     if(Math.round((e.t+=dt)*1e6)*1e-6>=e.life)dead.splice(j,1)
   }
   for(let j=0;j<dead.length;j++){
     const e=dead[j]
     death(e,Math.round(e.t*1e6)*1e-6,j<7)
   }
   for(const m of layers){
     m.visible=m.count>0
     if(!m.visible)continue
     for(const buf of [m.instanceMatrix,m.instanceColor]){
       buf.clearUpdateRanges?.();buf.addUpdateRange?.(0,m.count*buf.itemSize);buf.needsUpdate=true
     }
   }
 }
 return {burst,bomb,celebrate,update,reset,get flight(){return flight()}}
}

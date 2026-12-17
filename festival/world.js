import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export async function makeWorld(textureUrls,onTextures=()=>{},options={}) {
  const scene = new T.Scene();
  const group = new T.Group();
  scene.add(group);
  let seed = 31921;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const textureLoader = new T.TextureLoader();
  const maps = {};
  let loaded=0;
  const textureCount=Object.keys(textureUrls).length;
  await Promise.all(Object.entries(textureUrls).map(async ([name,url]) => {
    const texture = await textureLoader.loadAsync(url);
    if (!name.endsWith('-normal')) texture.colorSpace = T.SRGBColorSpace;
    texture.wrapS = texture.wrapT = T.RepeatWrapping;
    texture.anisotropy = options.tabletop ? 2 : 4;
    maps[name] = texture;
    onTextures(++loaded,textureCount);
  }));
  const mat = (color, roughness=.78, metalness=0, texture) => new T.MeshStandardMaterial({
    color, roughness, metalness, map: maps[texture] || null,
    normalMap: maps[texture+'-normal'] || null, normalScale: new T.Vector2(.55,.55)
  });
  const ivory = mat(0xffe3c9,.84,0,'stone');
  const rose = mat(0xf2b4ad,.84,0,'stone');
  const roof = mat(0x446bbf,.49,.12,'roof');
  const roofDark = mat(0x253e87,.58,.05,'roof');
  const trim = mat(0xf8dcc1,.47);
  const horseWood = mat(0xb97c64,.54);
  const mane = mat(0x69404b,.52);
  const gold = mat(0xe7ad51,.28,.68);
  const iron = mat(0x2c4256,.43,.28);
  const plaza = mat(0xc7a58a,.9,0,'path');
  const meadow = mat(0x739266,.95,0,'grass');
  const wood = mat(0x8e5c46,.8,0,'wood');
  const leaves = [0x305f52,0x467764,0x5d8e6c,0x76966f,0x96aa76].map(c=>mat(c));
  const petals = [0xfa859c,0xffa2b1,0xffc8bd,0xfcddd1,0xe35f87,0xf1bb71].map(c=>mat(c));
  const lit = new T.MeshStandardMaterial({color:0xffbb6c, emissive:0xffa64c, emissiveIntensity:1.78, roughness:.32,metalness:.1});
  const stained = new T.MeshStandardMaterial({color:0x64a5d1, emissive:0x6447a0, emissiveIntensity:.32, roughness:.23,metalness:.28});
  const water = mat(0x778fa0,.075,.93);
  const ripple = new Uint8Array(128*128*4);
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){
    const x=i/128*Math.PI*2,y=j/128*Math.PI*2,k=4*(j*128+i);
    ripple[k]=128+17*Math.cos(4*x+2*y)+7*Math.cos(7*x-5*y);
    ripple[k+1]=128+24*Math.sin(3*y-x)+10*Math.sin(9*y+5*x);
    ripple[k+2]=252;
    ripple[k+3]=255;
  }
  water.normalMap=new T.DataTexture(ripple,128,128,T.RGBAFormat);
  water.normalMap.wrapS=water.normalMap.wrapT=T.RepeatWrapping;
  water.normalMap.minFilter=water.normalMap.magFilter=T.LinearFilter;
  water.normalMap.needsUpdate=true;
  water.normalScale.set(.25,.25);
  const batches = new Map(), carouselParts=new Map();
  let currentBatches=batches;
  const basis = new T.Matrix4();
  const tmpQ = new T.Quaternion();
  const v = (x,y,z) => new T.Vector3(x,y,z);
  function put(g,m,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0) {
    tmpQ.setFromEuler(new T.Euler(rx,ry,rz));
    basis.compose(v(x,y,z),tmpQ,v(sx,sy,sz));
    g.applyMatrix4(basis);
    if (!currentBatches.has(m)) currentBatches.set(m,[]);
    currentBatches.get(m).push(g.index ? g.toNonIndexed() : g);
  }
  function box(w,h,d,m,x,y,z,yaw=0) {put(new T.BoxGeometry(w,h,d),m,x,y,z,1,1,1,0,yaw);}
  function cyl(rt,rb,h,m,x,y,z,n=18,sy=1) {put(new T.CylinderGeometry(rt,rb,h,n,1),m,x,y,z,1,sy,1);}
  function gem(r,m,x,y,z,sx=1,sy=1,sz=1,detail=0) {put(new T.IcosahedronGeometry(r,detail),m,x,y,z,sx,sy,sz,0,random()*6);}
  function bar(a,b,r,m,rt=r,segments=8) {
    const d=b.clone().sub(a);
    const g=new T.CylinderGeometry(rt,r,d.length(),segments);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),d.normalize()));
    put(g,m,...a.clone().lerp(b,.5).toArray());
  }
  function ring(radius,tube,m,x,y,z,vertical=false) {
    put(new T.TorusGeometry(radius,tube,8,32),m,x,y,z,1,1,1,vertical?0:Math.PI/2);
  }
  function uvs(g, scale) {
    const p=g.attributes.position;
    const uv=g.attributes.uv;
    for(let i=0;i<p.count;i++) uv.setXY(i,p.getX(i)/scale,p.getY(i)/scale);
    return g;
  }

  const lake={x:24,z:3,rx:18,rz:26};
  const [left,right,back,frontEdge]=options.fortress?[-260,260,-265,250]:options.tabletop?[-122,122,-108,107]:[-155,155,-150,150];
  const ground=new T.Shape().moveTo(left,-frontEdge).lineTo(right,-frontEdge).lineTo(right,-back).lineTo(left,-back).closePath();
  ground.holes.push(new T.Path().absellipse(lake.x,-lake.z,lake.rx,lake.rz,0,Math.PI*2,true));
  put(uvs(new T.ShapeGeometry(ground,56),12),meadow,0,0,0,1,1,1,-Math.PI/2);
  const waterShape=new T.Shape().absellipse(lake.x,-lake.z,lake.rx+.13,lake.rz+.13,0,Math.PI*2);
  put(uvs(new T.ShapeGeometry(waterShape,56),11),water,0,-.21,0,1,1,1,-Math.PI/2);
  let mirror=null;
  const reflectionShader=Reflector.ReflectorShader;
  if(options.tabletop){
    water.color.setHex(0x6795bb);
    water.metalness=.42;
    water.roughness=.24;
    water.emissive.setHex(0x193951);
    water.emissiveIntensity=.29;
    water.normalMap.repeat.set(4,5);
  }else{
  mirror=new Reflector(new T.ShapeGeometry(waterShape,56),{
    textureWidth:720,textureHeight:420,multisample:0,clipBias:.003,color:0x7585af,
    shader:{...reflectionShader,
      vertexShader:reflectionShader.vertexShader.replace('varying vec4 vUv;', 'varying vec4 vUv; varying vec2 surface;').replace('vUv = textureMatrix', 'surface = position.xy; vUv = textureMatrix'),
      fragmentShader:reflectionShader.fragmentShader.replace('varying vec4 vUv;', 'varying vec4 vUv; varying vec2 surface;').replace(
        'vec4 base = texture2DProj( tDiffuse, vUv );',
        'vec2 p = vUv.xy / vUv.w; float a=sin(surface.y * 4.9 + sin(surface.x * 1.6)); float b=sin(surface.x * 3.7 + surface.y * 2.6); vec4 base = texture2D(tDiffuse, p + vec2(a,b)*0.0022);'
      ).replace('blendOverlay( base.rgb, color )','mix(base.rgb, color, 0.21) + vec3(max(a,0.0))*0.018')
    }
  });
  mirror.rotation.x=-Math.PI/2;
  mirror.position.y=-.20;
  scene.add(mirror);
  }
  for(let i=0;i<112;i++) {
    const t=i/112*Math.PI*2;
    if(options.fortress&&lake.z+lake.rz*Math.sin(t)<12&&lake.x+lake.rx*Math.cos(t)<35)continue;
    gem(.47+random()*.32,i%4?trim:ivory,lake.x+lake.rx*Math.cos(t),.04,lake.z+lake.rz*Math.sin(t),1.25,.58,1);
  }

  function path(points,width) {
    const curve=new T.CatmullRomCurve3(points.map(([x,z])=>v(x,.026,z)));
    const count=80, vertices=[], tex=[], indices=[];
    for(let i=0;i<=count;i++){
      const p=curve.getPointAt(i/count), tangent=curve.getTangentAt(i/count);
      for(const side of [-1,1]){
        const x=p.x+side*tangent.z*width/2, z=p.z-side*tangent.x*width/2;
        vertices.push(x,p.y,z); tex.push(x/4,z/4);
      }
      if(i<count){const j=i*2;indices.push(j,j+2,j+1,j+1,j+2,j+3);}
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    g.setIndex(indices);g.computeVertexNormals();
    if (g.attributes.normal.getY(0)<0) {
      for(let i=0;i<indices.length;i+=3) [indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]];
      g.setIndex(indices);g.computeVertexNormals();
    }
    put(g,plaza,0,0,0);
  }
  path([[-10,76],[-9,57],[-6,40],[-1,22],[0,4],[0,-12]],7.4);
  path([[-23,27],[-14,25],[-3,23],[4,12],[4,-10],[12,-26],[30,-29],[44,-19],[48,1],[43,23],[26,34],[7,37],[-6,39]],3.1);
  path([[-7,44],[-25,45],[-40,48],[-57,50],[-66,56],[-65,68],[-55,79],[-71,86],[-85,92]],3.9);
  path([[-55,45],[-44,29],[-45,7],[-53,-17],[-56,-39],[-57,-51]],3.3);
  path([[27,34],[43,30],[48,22],[58,13],[65,2],[63,-18],[68,-31],[76,-39],[91,-38],[106,-37]],3.6);
  path([[43,30],[50,43],[57,45],[68,43],[83,42],[96,38],[98,28]],3.2);
  path([[12,-26],[12,-38],[15,-49]],3.1);
  for (const [r,y,m] of [[9,.045,trim],[8.7,.074,plaza]]) cyl(r,r,.055,m,-1,y,13,48);
  if(options.fortress){
    for(const [r,y,m] of [[5.9,.128,gold],[5.65,.14,iron],[5.16,.152,trim],[5,.165,iron]]){
      cyl(r,r,.022,m,-1,y,13,64)
    }
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8,s=Math.sin(a),c=Math.cos(a)
      box(.25,.042,.32,trim,-1+5.4*s,.169,13+5.4*c,a)
      if(i%2)continue
      const len=i%4?3.54:4.82
      for(const sign of [-1,1]){
        const shape=new T.Shape().moveTo(0,0).lineTo(sign*.88,-1.3).lineTo(0,-len).closePath()
        put(new T.ShapeGeometry(shape),sign>0?gold:trim,-1,.19,13,1,1,1,-Math.PI/2,0,a)
      }
    }
    cyl(.95,.95,.045,gold,-1,.2,13,16);cyl(.7,.7,.05,stained,-1,.216,13,16)
  }
  for (let i=0;i<36;i++) {
    const a=i/36*2*Math.PI; gem(.19,gold,-1+8.6*Math.cos(a),.135,13+8.6*Math.sin(a),1,.19,1);
  }

  function archShape(width,height) {
    const r=width/2;
    return new T.Shape().moveTo(-r,0).lineTo(r,0).lineTo(r,height-r).absarc(0,height-r,r,0,Math.PI,false).lineTo(-r,0);
  }
  function inset(w,h,m,x,y,z,depth=.12) {
    put(new T.ExtrudeGeometry(archShape(w,h),{depth,bevelEnabled:false,curveSegments:10}),m,x,y,z);
  }
  function archFrame(w,h,m,x,y,z,r=.15) {
    const rad=w/2;
    bar(v(x-rad,y,z),v(x-rad,y+h-rad,z),r,m,r,6);
    bar(v(x+rad,y,z),v(x+rad,y+h-rad,z),r,m,r,6);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/12,b=(i+1)*Math.PI/12;
      bar(v(x+rad*Math.cos(a),y+h-rad+rad*Math.sin(a),z),v(x+rad*Math.cos(b),y+h-rad+rad*Math.sin(b),z),r,m,r,6);
    }
  }
  function window(x,y,z,w,h) {
    inset(w,h,lit,x,y,z); archFrame(w,h,trim,x,y,z+.16,w*.11);
    box(w,.12,.18,trim,x,y+.54*h,z+.17);
    box(.072,h*.78,.12,iron,x,y+h*.43,z+.18);
    // Recessed leadwork catches the warm interior, including reflections.
    for(const sign of [-1,1]){
      box(.025,h*.68,.048,iron,x+sign*w*.227,y+h*.37,z+.154);
      box(.097,.24,.23,iron,x+sign*w*.38,y-.16,z+.119);
      bar(v(x,y+h-w*.43,z+.18),v(x+sign*w*.29,y+h-w*.114,z+.18),.017,iron,.017,4);
    }
    box(.90*w,.034,.062,iron,x,y+h*.276,z+.156);
    box(w+.36,.19,.43,trim,x,y,z+.12);
  }
  function spire(x,y,z,r,h,m) {
    const profile=[[r*1.08,0],[r,.23],[r*.82,h*.25],[r*.58,h*.54],[r*.31,h*.80],[.035,h]];
    put(new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),22),m,x,y,z);
    ring(r*1.035,.09,gold,x,y+.06,z);
    bar(v(x,y+h-.18,z),v(x,y+h+.93,z),.07,gold,.035);
    gem(.22,gold,x,y+h+.7,z,1,1.3,1);
    const flag=new T.BufferGeometry();
    flag.setAttribute('position',new T.Float32BufferAttribute([x,y+h+.9,z,x,y+h+.32,z,x+1.22,y+h+.61,z+.26],3));
    flag.setAttribute('uv',new T.Float32BufferAttribute([0,1,0,0,1,.5],2));
    flag.computeVertexNormals();
    const banner=petals[4]; banner.side=T.DoubleSide;
    put(flag,banner,0,0,0);
  }
  function turret(x,z,r,h,base=0,m=ivory,sp=roof) {
    cyl(r*.95,r*1.03,h,m,x,base+h/2,z);
    cyl(r*1.17,r*1.07,.42,trim,x,base+.24,z);
    cyl(r*1.09,r*.94,.43,trim,x,base+h*.72,z);
    cyl(r*1.12,r,.48,trim,x,base+h-.09,z);
    if(r>.9){window(x,base+h*.36,z+r*.99,.61*r,1.37*r);window(x,base+h*.75,z+r*.96,.55*r,r);}
    spire(x,base+h+.12,z,r*1.13,r*2.65,sp);
  }

  // The gate is open geometry, with an inner grille beyond the arch.
  const front=-11;
  const facade=new T.Shape().moveTo(-10,0).lineTo(-2.25,0).lineTo(-2.25,3.35)
    .absarc(0,3.35,2.25,Math.PI,0,true).lineTo(2.25,0).lineTo(10,0)
    .lineTo(10,7).lineTo(-10,7).closePath();
  put(new T.ExtrudeGeometry(facade,{depth:2.5,bevelEnabled:false,curveSegments:12}),rose,0,0,front-2.5);
  archFrame(4.5,5.6,trim,0,0,front+.07,.29);
  inset(4.5,5.6,iron,0,0,front-1.9);
  for(let x=-1.8;x<1.9;x+=.45) box(.08,4.3,.12,gold,x,2.15,front-1.7);
  for(const x of [-6.4,6.4]){window(x,2.7,front+.12,1.2,2.36);window(x,5.3,front+.12,.91,1.18);}
  box(20.6,.36,3.04,trim,0,7.13,front-1.2);
  for(const z of [front+.24,front-2.6]) for(let x=-9.72;x<10;x+=1.04) box(.62,.69,.52,ivory,x,7.64,z);
  box(17,7.4,13,ivory,0,3.7,-21);
  box(13.6,11,9,rose,.2,5.5,-22);
  box(13.9,.44,9.32,trim,.2,10.7,-22);
  box(10.9,13.15,7.2,ivory,-.5,6.58,-22.1);
  const gable=new T.Shape().moveTo(-6.2,0).lineTo(6.2,0).lineTo(0,4.55).closePath();
  put(new T.ExtrudeGeometry(gable,{bevelEnabled:false,depth:7.8}),roof,-.5,13.03,-26);
  for(const x of [-4.3,-.5,3.5]) window(x,8.05,-17.55,1.04,2.45);
  window(-.5,11.35,-18.46,1.28,1.48);
  inset(1.19,1.87,stained,-.5,13.59,-18.11);archFrame(1.19,1.87,gold,-.5,13.59,-17.93,.095);
  const towers=[[-10.2,-12.8,1.89,10], [10.2,-12.8,1.84,9.3],[-7.97,-21,1.7,14.6],[7.92,-21.6,1.66,13.5],[-5.1,-27.6,1.7,17.2],[4.8,-25.8,1.33,18.7],[-.95,-24,2.1,23.8],[10.95,-23.8,1.13,9.1],[-11.4,-25,1.3,9.1]];
  towers.forEach(([x,z,r,h],i)=>turret(x,z,r,h,0,i%3===1?rose:ivory,i%3===2?roofDark:roof));
  for (const x of [-3.25,2.4]) turret(x,-17.9,.81,4.6,11.2,rose);

  function lamp(x,z) {
    if(options.fortress && Math.abs(x)<36 && z>-54 && z<10) return;
    cyl(.17,.36,.31,iron,x,.17,z,10);
    cyl(.055,.095,2.15,iron,x,1.26,z,9);
    cyl(.19,.11,.18,gold,x,2.4,z,8);
    cyl(.22,.15,.38,lit,x,2.64,z,6);
    cyl(.06,.27,.21,iron,x,2.95,z,6);
    gem(.085,gold,x,3.08,z);
  }
  [[-13,53],[-4,51],[-12,37],[-1,35],[-10,24],[4,25],[-6,5],[5,4],[-5,-6],[5,-6],[13,33],[27,34],[44,17],[47,0],[41,-16],[15,-24],[-18,24],[-26,28]].forEach(p=>lamp(...p));

  // Carved carousel under the striped canopy.
  const cx=-20,cz=13;
  cyl(6,6.17,.3,trim,cx,.15,cz,48);
  cyl(5.5,5.65,.29,wood,cx,.42,cz,48);
  cyl(.49,.62,4.2,rose,cx,2.48,cz,18);
  const mint=mat(0x71a998,.55), berry=mat(0xb75b7f,.61);
  const cloth=[berry,trim,mint,trim];
  for(let a=0;a<24;a++) {
    const t=a*Math.PI/12;
    const x=cx+5.25*Math.cos(t+.13), z=cz+5.25*Math.sin(t+.13);
    put(new T.CylinderGeometry(.32,5.65,2.03,4,1,true,-t-Math.PI/12,Math.PI/12),cloth[a%4],cx,5.67,cz);
    cyl(.12,.12,.38,gold,x,4.48,z,8);
    gem(.113,lit,x,4.32,z,1,.78,1);
  }
  ring(5.56,.17,gold,cx,4.64,cz); ring(5.47,.095,berry,cx,4.4,cz);
  bar(v(cx,6.56,cz),v(cx,7.83,cz),.085,gold,.045); gem(.32,gold,cx,7.0,cz);
  currentBatches=carouselParts;
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5, x=cx+3.83*Math.cos(a),z=cz+3.83*Math.sin(a);
    const c=i%2?trim:horseWood;
    cyl(.054,.054,4.12,gold,x,2.54,z,7);
    const off=(u,y,w=0)=>v(x-u*Math.sin(a)+w*Math.cos(a),y,z+u*Math.cos(a)+w*Math.sin(a));
    const y=1.34+Math.sin(2*a)*.17;
    put(new T.SphereGeometry(.51,10,7),c,x,y,z,.86,.69,1.53,0,-a);
    for(const w of [-.23,.23]) for(const u of [-.4,.38]){
      const foot=off(u*1.81,y-.54,w);
      bar(off(u,y-.12,w),off(u*1.2,y-.36,w),.085,c);
      bar(off(u*1.2,y-.36,w),foot,.07,c,.055);
    }
    bar(off(.43,y),off(.67,y+.55),.2,c,.17);
    put(new T.SphereGeometry(.255,10,7),c,...off(.84,y+.53).toArray(),.7,.73,1.23,0,-a);
    gem(.144,c,...off(1.07,y+.49).toArray(),.84,.75,1.1,1);
    for(const w of [-.11,.11]){
      bar(off(.68,y+.64,w),off(.66,y+.87,w),.08,c,.013,5);
      gem(.038,iron,...off(.87,y+.59,w*1.57).toArray());
      bar(off(1.02,y+.45,w),off(.19,y+.22,w*2),.021,gold);
    }
    for(let j=0;j<4;j++)gem(.107,mane,...off(.60-j*.05,y+.65-j*.106).toArray(),.72,1.29,1.05,1);
    gem(.13,berry,...off(0,y+.31).toArray(),1.9,.55,2);
    bar(off(-.52,y+.04),off(-.87,y-.32),.095,berry,.05);
    if(i%3!==1){
      const clothing=i%2?mint:berry;
      gem(.22,clothing,...off(-.10,y+.56).toArray(),.83,1.43,.85,1);
      gem(.133,trim,...off(-.08,y+.96).toArray(),.91,1.11,.90,1);
      gem(.106,mane,...off(-.10,y+1.019).toArray(),.97,.68,.95,1);
      for(const s of [-.13,.13]){
        bar(off(-.08,y+.69,s),off(.32,y+.64,s*1.17),.049,clothing);
        bar(off(-.10,y+.42,s),off(-.19,y+.05,s*1.6),.058,roof);
      }
    }
  }

  currentBatches=batches;

  function cottage(x,z,wall,turn=0) {
    // Retire two overlapping lots without shifting the subsequent tree seed.
    if(options.fortress&&((x===-20&&z===-11)||(x===23&&z===-31))){for(let i=0;i<10;i++)random();return}
    if(options.fortress && Math.abs(x)<36){x=x<0?x-12:x+14;}
    box(4.8,3.4,4.1,wall,x,1.7,z);
    const shape=new T.Shape().moveTo(-2.75,0).lineTo(2.75,0).lineTo(0,2.23).closePath();
    put(new T.ExtrudeGeometry(shape,{depth:4.68,bevelEnabled:false}),roofDark,x,3.31,z-2.34);
    for(const u of [-2.23,0,2.23]) box(.16,3.38,.17,wood,x+u,1.7,z+2.1);
    for(const y of [.25,1.41,3.28]) box(4.82,.15,.2,wood,x,y,z+2.11);
    for(const u of [-1.34,1.34]) window(x+u,1.0,z+2.13,.83,1.45);
    inset(.92,2.1,wood,x,0,z+2.2);
    box(.44,1.4,.48,ivory,x+1.59,4.3,z-.91,turn);
    for(const u of [-1.38,1.38]){
      box(1.22,.21,.43,wood,x+u,.84,z+2.34);
      for(let i=0;i<5;i++)gem(.11,petals[i],x+u-.45+i*.22,1.02,z+2.39,1,1.4,1);
    }
  }
  [[-35,11,rose],[-33,1,ivory],[-27,-6,mint],[-20,-11,rose],[23,-31,rose],[30,-32,ivory],[37,-31,mint]].forEach(p=>cottage(...p));

  // Small footbridge spanning an inlet at the lake's northern edge.
  if(!options.fortress) for(let i=0;i<21;i++) {
    const x=16+i*.44,y=.36+1.26*Math.sin(i/20*Math.PI);
    box(.43,.18,3.0,wood,x,y,-20.83);
    if(i%4===0)for(const z of [-22.28,-19.38]) box(.16,.96,.16,trim,x,y+.5,z);
    if(i>0)for(const z of [-22.28,-19.38])bar(v(x-.44,.36+1.26*Math.sin((i-1)/20*Math.PI)+.98,z),v(x,y+.98,z),.068,gold);
  }

  // Entrance columns with an open, star-crowned flower arch.
  for(const x of [-14,-4]){
    box(1.08,.41,1.08,trim,x,.2,53);
    box(.7,4.26,.7,rose,x,2.34,53);
    box(1,.26,1,trim,x,4.58,53);
    gem(.24,lit,x,4.84,53);
  }
  archFrame(10,5.0,gold,-9,3.46,53,.13);
  ring(.55,.075,gold,-9,8.67,53,true);gem(.31,lit,-9,8.67,53,1,1,.52);
  for(let i=0;i<=26;i++){
    const a=.12+i/26*(Math.PI-.24);
    const x=-9+4.95*Math.cos(a),y=3.46+4.95*Math.sin(a);
    gem(.4+random()*.18,leaves[2],x,y,53,1,1,.65,1);
    gem(.24+random()*.17,petals[i%6],x+.26*random(),y+.19,53.35,1,1,.75,1);
  }

  const treeList=[[-15,45,6,1],[1,51,6.7,1],[-19,36,7.4,1],[2,43,6,1],[-11,30,4.6,1],[1,31,4.3,1],[-32,23,6.4,1],[-13,9,5,1],[-17,-2,5.1,1],[-8,-3,4.3,1],[10,-7,4,1],[12,28,4.8,1],[34,27,5,1],[44,19,5,1],[44,-10,6,1],[38,-24,4.5,1],[-37,32,8,0],[15,48,8,0],[31,41,7,0]];
  function tree(x,z,h,bloom) {
    if(options.fortress && (Math.abs(x)<36 && z>-56 && z<12 || ((x-24)/19)**2+((z-3)/27)**2<1)) return;
    const fork=v(x,h*.57,z), top=v(x+.35,h*.83,z-.14);
    bar(v(x,0,z),fork,h*.036,wood,h*.017);
    bar(fork,top,h*.019,wood,h*.008);
    for(let n=0;n<7;n++){
      const a=n*2.4, distance=h*(.13+random()*.14);
      const end=v(x+Math.cos(a)*distance,h*(.66+random()*.37),z+Math.sin(a)*distance);
      bar(fork,end,h*.014,wood,h*.004,6);
      const palette=bloom?petals:leaves;
      gem(h*(.18+random()*.09),palette[n%palette.length],...end.toArray(),1,.72,1,1);
      if(bloom)for(let j=0;j<3;j++){
        const tx=end.x+(random()-.5)*h*.37,tz=end.z+(random()-.5)*h*.37;
        gem(h*(.045+random()*.07),petals[(n+j+1)%petals.length],tx,end.y+(random()-.28)*h*.25,tz,1,.83,1,1);
      }
    }
  }
  treeList.forEach(p=>tree(...p));
  for(let i=0;i<120;i++) {
    const a=i*2.399, r=41+random()*71, x=Math.cos(a)*r,z=Math.sin(a)*r-15;
    if(z>31&&Math.abs(x)<18||x>1&&x<49&&z>-35&&z<38||x>-40&&x<0&&z>-15&&z<46)continue;
    if((x<-39&&x>-103&&z>-75&&z<97)||(x>43&&x<114&&z>-83&&z<75)||(x>10&&x<69&&z<-43&&z>-74))continue;
    const h=4+random()*8;
    if(r<76){tree(x,z,h,false);continue;}
    for(let j=0;j<3;j++)cyl(.07,h*(.20-j*.034),h*.57,leaves[(i+j)%leaves.length],x,h*(.28+j*.215),z,8);
  }
  const hills=[0x739e8c,0x89ae9b,0x91b1a5,0x999fb6].map(c=>mat(c));
  for(let i=0;i<22;i++){
    const a=i/22*Math.PI*2;
    const r=155+random()*32;
    const width=30+random()*28,height=12+random()*23;
    if(options.tabletop){
      // The original horizon hills form a rear backdrop at tabletop scale.
      // At the front they would cover rides instead of framing them.
      if(Math.sin(a)<-.34||Math.abs(Math.cos(a))>.92&&Math.sin(a)<.13){
        gem(1,leaves[(i+2)%leaves.length],Math.cos(a)*109,-4,Math.sin(a)*94,8+width*.13,height*.37,12,2);
      }
    }
    else gem(1,hills[i%4],Math.cos(a)*r,-8,Math.sin(a)*r,width,height,39,3);
  }
  for(let bed=0;bed<46;bed++){
    const a=bed*Math.PI*2/46,x=-1+9.4*Math.cos(a),z=13+9.4*Math.sin(a);
    if(Math.abs(x)<5||x>3&&z<17)continue;
    for(let j=0;j<9;j++){
      const px=x+(random()-.5)*1.54,pz=z+(random()-.5)*1.30,py=.19+random()*.26;
      bar(v(px,0,pz),v(px+.03,py,pz),.023,leaves[1],.012,4);
      gem(.095,petals[(bed+j)%6],px+.03,py,pz,1,.52,1,0);
    }
  }
  for(let bed=0;bed<65;bed++){
    const z=25+random()*31, center=-1-(z-25)*.29;
    const x=center+(bed%2?1:-1)*(4.02+random()*1.22);
    for(let j=0;j<6;j++){
      const px=x+(random()-.5)*.85,pz=z+(random()-.5)*1.34,py=.14+random()*.29;
      bar(v(px,0,pz),v(px+.05,py,pz),.015,leaves[2],.009,4);
      gem(.078,petals[(bed+j)%6],px+.05,py,pz,1,.48,1);
    }
  }
  const boat=new T.Shape().moveTo(-.65,-1.05).quadraticCurveTo(-.8,.3,0,1.23).quadraticCurveTo(.8,.3,.65,-1.05).closePath();
  for(const [x,z] of [[15,14],[30,-7]]){
    put(new T.ExtrudeGeometry(boat,{depth:.24,bevelEnabled:false,curveSegments:12}),wood,x,-.09,z,1,1,1,-Math.PI/2);
    for(const dz of [-.4,.28]) box(1.03,.08,.16,trim,x,.18,z+dz);
  }
  if(options.fortress){
    for(let i=0;i<36;i++){
      let a=i*Math.PI/18,r=46+random()*7;
      let x=r*Math.cos(a),z=-20+r*Math.sin(a);
      if(z<-51&&Math.abs(x)<36||z>10&&Math.abs(x)<15||x>0&&z>-29&&z<24)continue;
      tree(x,z,3+random()*4,i%3===0);
    }
    for(let i=0;i<60;i++){
      const a=i*Math.PI/30,x=24+18*Math.cos(a),z=3+26*Math.sin(a);
      if(z>13||x>34)continue;
      gem(.52,trim,x,.02,z,1.7,.19,1.1);
    }
  }
  for(const [m, geometries] of batches) {
    const mesh=new T.Mesh(mergeGeometries(geometries),m);
    mesh.castShadow=m!==meadow&&m!==water&&m!==plaza;
    mesh.receiveShadow=true;
    if(options.tabletop)mesh.userData.mrStatic=true;
    group.add(mesh);
    geometries.forEach(geometry=>geometry.dispose());
  }
  const carousel=new T.Group();
  carousel.position.set(cx,0,cz);
  for(const [mat,geometries] of carouselParts){
    geometries.forEach(g=>g.translate(-cx,0,-cz));
    carousel.add(new T.Mesh(mergeGeometries(geometries),mat));
    geometries.forEach(g=>g.dispose());
  }
  scene.add(carousel);
  return {scene,mirror,carousel};
}


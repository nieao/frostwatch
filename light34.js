import {sunGrid} from './winter.js'
import * as T from 'three'
// Linear colour throughout. One scene pass, one reduced highlight pass, one composite.
export function lightPass(renderer){
 const size=new T.Vector2()
 const hdr=renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('OES_texture_float_linear')
 const depth=new T.DepthTexture(1,1,T.UnsignedIntType)
 const sceneRT=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthTexture:depth})
 const bright=new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:hdr?T.HalfFloatType:T.UnsignedByteType})
 const uni={sunMap:{value:sunGrid},toWorld:{value:new T.Matrix4()},originW:{value:new T.Vector3()},src:{value:sceneRT.texture},glow:{value:bright.texture},zbuf:{value:depth},
 pixel:{value:new T.Vector2()},planes:{value:new T.Vector2()},strength:{value:1},exposure:{value:1},snow:{value:0}}
 const quad=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const screen=new T.Mesh(new T.PlaneGeometry(2,2));quad.add(screen)
 const program=frag=>new T.ShaderMaterial({uniforms:uni,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform vec2 pixel,planes; uniform float strength,exposure,snow;
 uniform sampler2D src,glow,zbuf; `+frag})
 const extract=program(`
 // The bloom target's spare alpha channel holds scalar in-scattering.
 // Integrate here at 1/4 dimensions, preserving full-resolution extinction.
 uniform highp sampler3D sunMap;
 uniform mat4 toWorld;
 uniform vec3 originW;
 float scatter(){
 vec4 farP=toWorld*vec4(v*2.-1.,texture2D(zbuf,v).r*2.-1.,1.);
 vec3 ray=farP.xyz/farP.w-originW;
 float len=length(ray);ray/=max(len,.001);
 float phase=max(0.,dot(ray,normalize(vec3(-11.,8.,-18.))));
 float ds=min(len,26.)/18.;
 float offset=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 float sunlight=0.;
 for(int j=0;j<18;j++){
 vec3 point=originW+ray*(float(j)+offset)*ds;
 vec3 cell=(point+vec3(9.,.125,9.))/vec3(18.,12.,18.);
 float trans=texture(sunMap,clamp(cell,0.,1.)).r;
 float border=1.-smoothstep(.44,.5,max(abs(cell.x-.5),abs(cell.z-.5)));
 sunlight+=mix(.56,trans,border)*exp(-max(0.,point.y)*.28)*ds;
 }
 return sunlight*(.002+.047*pow(phase,9.));
 }
 
 vec3 peak(vec2 off){
  vec3 c=texture2D(src,v+off*pixel).rgb;
  float peak=max(c.r,max(c.g,c.b));
  return min(c,vec3(3.6))*smoothstep(.53,1.27,peak);
 }
 void main(){
  vec3 c=peak(vec2(0.))*2.;
  c+=peak(vec2(-1.5,1.5))+peak(vec2(1.5,1.5))+peak(vec2(-1.5,-1.5))+peak(vec2(1.5,-1.5));
  gl_FragColor=vec4(c/6.,strength>.5?scatter():0.);
 }`)
 const combine=program(`
 float distanceAt(vec2 uv){
  float z=texture2D(zbuf,uv).x;
  return planes.x*planes.y/(planes.y-z*(planes.y-planes.x));
 }
 float edgePair(float z,vec2 axis){
  float a=z-distanceAt(v+axis),b=z-distanceAt(v-axis);
  float a0=clamp(a*5.,-1.,1.)*(1.-smoothstep(.45,1.65,abs(a)));
  float b0=clamp(b*5.,-1.,1.)*(1.-smoothstep(.45,1.65,abs(b)));
  return max(0.,a0+b0-.05);
 }
 vec3 curve(vec3 x){
  vec3 den=1.+max(vec3(0),x-.42)*.84;
  return x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);
 }
 void main(){
  vec3 c=texture2D(src,v).rgb;
  vec4 lightSample=texture2D(glow,v);vec3 halo=lightSample.rgb*2.;
  float z=distanceAt(v);
  float ao=0.;
  vec2 d=vec2(.873,.488);
  for(int i=0;i<8;i++){
   vec2 p=pixel*d;
   halo+=texture2D(glow,v+p*(6.+1.36*float(i))).rgb;
   if(i<4 && strength>.5)ao+=edgePair(z,p*clamp(164./z,2.4,13.));
   d=mat2(.7071,.7071,-.7071,.7071)*d;
  }
  vec3 n=texture2D(src,v+pixel*vec2(.72,.72)).rgb;
  vec3 s=texture2D(src,v-pixel*vec2(.72,.72)).rgb;
  c=mix(c,(n+s)*.5,.08);if(strength>.5)c=c*exp(-.005*min(30.,z))+vec3(1.,.66,.35)*lightSample.a;
  vec2 corners=(v-.5)*1.45;
  c*=exposure*(1.-.22*dot(corners,corners))*(1.-min(.38,.097*ao));
  vec3 col=curve(max(c,vec3(0.))+.038*halo);
  float luma=dot(col,vec3(.23,.69,.08));
  col=mix(vec3(luma),col,.87);
  col+=vec3(.004,.008,.023)*(1.-smoothstep(.0,.16,luma));
  col*=mix(vec3(1.035,1.01,.991),vec3(.98,1.,1.035),snow);
  gl_FragColor=vec4(max(col,vec3(0.)),1.);
  #include <colorspace_fragment>
 }`)
 return function draw(scene,cam,on,quality,stage){
  if(!on){renderer.render(scene,cam);return}
  renderer.getDrawingBufferSize(size)
  const w=size.x,h=size.y
  if(w<2||h<2)return
  if(sceneRT.width!==w||sceneRT.height!==h){
   sceneRT.setSize(w,h);bright.setSize(Math.ceil(w/4),Math.ceil(h/4))
   uni.pixel.value.set(1/w,1/h)
  }
  uni.toWorld.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);uni.originW.value.copy(cam.position);uni.planes.value.set(cam.near,cam.far);uni.snow.value=stage===1?1:0
  uni.exposure.value=[1.15,.97,1.19][stage]
  uni.strength.value=quality>.71?1:0
  renderer.info.autoReset=false;renderer.info.reset()
  renderer.setRenderTarget(sceneRT);renderer.render(scene,cam)
  screen.material=extract;renderer.setRenderTarget(bright);renderer.render(quad,ortho)
  screen.material=combine;renderer.setRenderTarget(null);renderer.render(quad,ortho)
  renderer.info.autoReset=true
 }
}

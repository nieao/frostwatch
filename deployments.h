#pragma once
// All purchases are committed by the fixed simulation, never by the HUD.
namespace td {
Point origin37[8];
bool validPoint(float x,float z,float h){
 float a=__builtin_fabsf(x),b=__builtin_fabsf(z);
 if(!(a<=11 && b<=11))return false;
 // Clear strips between the curved turret plinths and outer rampart.
 if(h==0)return a>=6.15f||b>=5.35f||
    (z>=3.41f&&z<=3.59f&&a<=2.03f)||
    (z<=-3.33f&&z>=-3.58f&&a<=2.68f&&(x>=-.68f||x<=-2.46f||z<=-3.55f))||
    (a>=4.05f&&a<=4.37f&&z>=-.45f&&z<=1.16f);
 if(h==2.52f)return (__builtin_fabsf(z-2.45f)<.01f&&a<=1.85f)||
    (__builtin_fabsf(z+2.66f)<.01f&&a<=.25f)||
    (__builtin_fabsf(a-3.1f)<.01f&&z>=.76f&&z<=1.02f);
 return h==1.8f&&((__builtin_fabsf(a-wallX)<.01f&&b<=3.21f)||(__builtin_fabsf(b-wallZ)<.01f&&a<=4.01f));
}
bool occupied(float x,float z,float h,int ignore,bool soldier){
 for(int j=0;j<8;j++){
  if(j!=ignore&&towers[j].kind){
   float dx=x-pads[j].x,dz=z-pads[j].z;
   if(dx*dx+dz*dz<(soldier?1.18f:2.1025f))return true;
  }
  const float* q=ui+160+12*j;
  if(q[0]>0&&q[4]>0&&(!soldier||__builtin_fabsf(q[3]-h)<.1f)){
   float dx=x-q[6],dz=z-q[7];if(dx*dx+dz*dz<(soldier?.81f:1.18f))return true;
   dx=x-q[1];dz=z-q[2];if(dx*dx+dz*dz<(soldier?.64f:1.18f))return true;
  }
 }
 return false;
}
// Guard auto-placement has its own entry codes. The old slot contract
// deliberately keeps strict overlap rejection for purchases and moves.
struct Post40{float x,z,h;};
constexpr Post40 high40[]={
 {-.38f,.025f,5.68f},{1.33f,-.27f,4.68f},{-1.29f,-.34f,5.04f},
 {3.37f,-1.17f,4.21f},{-3.14f,2.21f,5.07f},{3.14f,2.21f,4.81f},
 {-2.45f,-.31f,6.36f},{2.44f,-.49f,6.03f},
 {-1.57f,-2.34f,7.22f},{1.48f,-1.78f,7.31f},
 {-.292f,-1.23f,9.52f},
 {5.15f,4.35f,3.85f},{-5.15f,4.35f,3.85f},
 {5.15f,-4.35f,3.85f},{-5.15f,-4.35f,3.85f}
};
int nearby40(float x,float z,float h,int kind,bool shuffle){
 if(state>=2||!(x>=-11&&x<=11&&z>=-11&&z<=11&&h>=0&&h<=11))return -1;
 if(ui[152]>=8)return -3;
 if(gold<fees37[kind])return -4;
 unsigned salt=hash(runSeed+unsigned(ui[153])*719u+kind*33u);
 if(shuffle){
  float a=PI*jitter(salt),r=.62f+.31f*jitter(salt+1);
  x+=sn(a)*r;z+=cs(a)*r;
 }
 float best=1e6f;Post40 q={};
 auto check=[&](float px,float pz,float y,bool high=false){
  float d=(x-px)*(x-px)+(z-pz)*(z-pz)+.57f*(h-y)*(h-y);
  if(d>=best||(!high&&!validPoint(px,pz,y))||occupied(px,pz,y,-1,true))return;
  for(auto &a:watch)if(a.kind&&__builtin_fabsf(a.h-y)<2.16f&&
   (dist(a.home,{px,pz})<.84f||dist(a.p,{px,pz})<.69f))return;
  best=d;q={px,pz,y};
 };
 check(x,z,h);
 for(auto p:high40)check(p.x,p.z,p.h,true);
 for(int j=0;j<4;j++)for(int i=-20;i<=20;i++){
  float u=i*.2f;
  Point p=rotate({u,radius(j)},j);check(p.x,p.z,1.8f);
  p=rotate({u,j%2?4.19f:3.56f},j);check(p.x,p.z,0);
  p=rotate({u,j==0?2.45f:j==2?2.66f:3.1f},j);check(p.x,p.z,2.52f);
 }
 for(int ring=1;ring<=6;ring++)for(int j=0;j<24;j++){
  float a=j*PI/12;check(x+.48f*ring*sn(a),z+.48f*ring*cs(a),0);
 }
 if(best>1e5f)return -5;
 int result=recruit(kind,q.x,q.z,q.h);
 if(result==1){selected=-1;refresh();}
 return result;
}
void initial40(){
 if(ui[153]||state!=0)return;
 unsigned seed=hash(runSeed+stage*773u);
 int saved=gold;
 for(int j=0;j<2;j++){
  int side=(int(seed&3)+j*2)%4;
  int kind=1+int(hash(seed+11+j)%3);
  for(int i=0;i<12;i++){
   float offset=(int((hash(seed+j*77u)+i*5u)%12)-5.5f)*.48f;
   Point p=rotate({offset,radius(side)},side);
   bool ok=!occupied(p.x,p.z,1.8f,-1,true);
   for(auto t:pads)if(dist(p,t)<1.6f)ok=false;
   if(!ok)continue;
   gold=saved+fees37[kind];
   if(recruit(kind,p.x,p.z,1.8f)==1)break;
  }
 }
 gold=saved;beginSquad41();refresh();
}

}
extern "C" {
int squadUp(int index){return td::promote41(index);}
float padY(int i){return i>=0&&i<8?td::padHeight[i]:0;}
int place37(int i,float x,float z,float h,int kind){
 using namespace td;
 if((i==-40||i==-41)&&kind>=1&&kind<=3)return nearby40(x,z,h,kind,i==-41);
 if(state>=2||!validPoint(x,z,h))return -1;
 if(kind>=1&&kind<=3){
  if(occupied(x,z,h,-1,true))return -5;
  int result=recruit(kind,x,z,h);
  if(result==1){selected=-1;refresh();}
  return result;
 }
 if(i<0||i>=8)return -6;
 if(kind==0){if(!towers[i].kind||state!=0)return -1;}
 else if(kind<21||kind>24||towers[i].kind)return -1;
 if(occupied(x,z,h,i,false))return -5;
 if(kind&&gold<cost[kind-20])return -4;
 auto old=pads[i];int prior=selected;float lift=padHeight[i];
 selected=i;pads[i]={x,z};padHeight[i]=h;
 if(kind&&command(kind)!=1){selected=prior;pads[i]=old;padHeight[i]=lift;refresh();return -5;}
 selected=-1;refresh();return 1;
}
}

void walkways37(){
 using namespace td;
 // Gilt edges, enamel inlays and corbels mark the four accessible galleries.
 for(int j=0;j<4;j++){
  float radius38=j==0?2.45f:j==2?2.66f:3.10f,w=j==0?4.65f:1.43f;
  float centre=j==1?-.89f:j==3?.89f:0;
  auto slab=[&](int c,float u,float y,float d,float sx,float sy,float sz,float pitch=0.f){
   Point p=rotate({u+centre,radius38+d},j);
   part(0,c,p.x,y,p.z,sx,sy,sz,pitch,j*PI*.5f);
  };
  slab(0xf1ce99,0,2.362f,-.08f,w,.183f,1.12f);
  slab(0xad7046,0,2.461f,-.08f,w+.045f,.056f,1.17f);
  slab(0x345778,0,2.501f,-.08f,w-.079f,.038f,1.092f);
  for(int sign=-1;sign<=1;sign+=2){
   slab(0xfad37d,sign*(w*.5f-.095f),2.52f,-.08f,.044f,.025f,1.03f);
   slab(0xc07661,sign*(w*.5f-.244f),2.135f,-.134f,.19f,.216f,1.03f,-.47f);
  }
 }

 for(int i=0;i<8;i++){
  if(watch[i].kind&&watch[i].h>3){
   auto p=watch[i].p;float h=watch[i].h;
   part(7,0x263c65,p.x,h-.35f,p.z,.95f,.67f,.95f,PI);
   part(2,0xeeb858,p.x,h-.054f,p.z,1.13f,.094f,1.13f);
   part(2,0x284e65,p.x,h-.013f,p.z,1.01f,.036f,1.01f);
  }
  if(watch[i].kind&&watch[i].h==1.8f){
   auto p=watch[i].p;
   part(2,0x233750,p.x,1.681f,p.z,.86f,.24f,.86f);
   part(2,0xe4ae56,p.x,1.796f,p.z,.91f,.048f,.91f);
  }
  if(towers[i].kind&&padHeight[i]==1.8f){
   auto p=pads[i];
   part(7,0x624455,p.x,1.615f,p.z,1.31f,.52f,1.31f);
   part(2,0xe6bb6a,p.x,1.79f,p.z,1.55f,.092f,1.55f);
  }
 }
}


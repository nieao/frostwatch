#pragma once
namespace td {
struct Point{float x,z;};
// Lanes are rotated clockwise from the south in world +Z.
constexpr Point routes[3][5]={
 {{7.4f,9.96f},{7.4f,8.55f},{0,8.55f},{0,6.4f},{0,2.9f}},
 {{-7.8f,9.92f},{-5.6f,8.28f},{-1.4f,9.34f},{0,7.6f},{0,2.9f}},
 {{6.2f,10.f},{4.4f,8.43f},{-2.75f,9.68f},{0,7.8f},{0,2.9f}}
};
int stage;
constexpr int N=16;
Point lanes[4][N+1],pads[8];
float arc[4][N+1];
unsigned nextSeed=1,runSeed=1,waveSeed=1;
void seed(unsigned v){nextSeed=v&0xffffffu;}
unsigned hash(unsigned n){n^=n>>16;n*=0x7feb352du;n^=n>>15;n*=0x846ca68bu;return n^(n>>16);}
float jitter(unsigned n){return float(hash(n)&65535u)/32767.5f-1.f;}
Point lerp(Point a,Point b,float t){return {a.x+t*(b.x-a.x),a.z+t*(b.z-a.z)};}
float lengths[4];
constexpr float wallX=5.15f,wallZ=4.35f,halfWall=.21f,battlement=1.8f;
enum Transit{Vault=4,Inside=8,Crash=16,Clear=32};
float normal(Point p,int side){return side==0?p.z:side==1?p.x:side==2?-p.z:-p.x;}
float radius(int side){return side%2?wallX:wallZ;}
float gate(int side){return side%2?3.9f:2.9f;}
Point rotate(Point p,int side){
 while(side--){float a=p.x;p.x=p.z;p.z=-a;}
 return p;
}
constexpr int cost[]={0,70,85,105,125};
constexpr int hue[]={0xffcb79,0xffda77,0x5df5ff,0xff6d34,0xc5a1ff};
constexpr float reach[]={0,4.5f,3.75f,4.2f,4.1f};
constexpr float wait[]={0,.37f,.75f,1.12f,.76f};
constexpr float power[]={0,14,11,37,23};
constexpr int waveN[]={0,10,14,17,20,23,25,28,32};

struct Tower{int kind,branch;float cd,yaw;} towers[8];
struct Enemy{
 int kind,side;
 float prog,hp,life,phase,hit,slow,stop,aura,yaw;
 Point p;
 unsigned id;
 float bias,pace,alt,age,duration,rest,lean,rage,boost,flightY;
 int pose,damage,car,flags,duel,target; unsigned rival;
 Point origin,dest;
 float tread,clutch,lift,sideSlip,bruise,stagger; Point foot;
 Point recoilStart; float recover,prevYaw;
 float ice38,fire38,lift38,melt38;
 unsigned splashAt41;
 int perch38;
 int seat39,push39;int climb7;float board7,pole7;int siege,blows;float siegeTime;
 float fallTime; int tumble; // Remaining relay depth, including this walker
} mob[36];
struct Spark{Point p,q;float ttl;int kind;float y0,y1;} flashes[64];
float padHeight[8];
float ui[324],clock,spawn,storm,carry,depart7;
int gold,hp,wave,state,spawned,killed,lost,speed,selected,slot;
float minf(float x,float y){return x<y?x:y;}
float maxf(float x,float y){return x>y?x:y;}
float dist(Point a,Point b){float x=a.x-b.x,z=a.z-b.z;return x*x+z*z;}
float angle(float x,float z){
 float a=__builtin_fabsf(x),b=__builtin_fabsf(z),q=minf(a,b)/(maxf(a,b)+1e-6f);
 float y=q*(.78539816f+.273f*(1-q));if(a>b)y=PI*.5f-y;if(z<0)y=PI-y;return x<0?-y:y;
}
void plan(){
 waveSeed=hash(runSeed+wave*101+stage*917u)&0xffffffu;ui[86]=float(waveSeed);
 for(int side=0;side<4;side++){
  Point v[5];
  for(int j=0;j<5;j++){
   v[j]=routes[stage][j];
   unsigned n=waveSeed+97*side+2*j;
   v[j].x+=j==4?0:jitter(n)*(j==0?.56f:j==3?.34f:.5f);
   v[j].z+=j==4?0:jitter(n+1)*.23f;
   if(j==4&&side%2)v[j].z=3.9f;
   v[j]=rotate(v[j],side);
  }
  Point *l=lanes[side];l[0]=v[0];
  // Replace each turn by a rounded quadratic bend with a bounded cutback.
  for(int i=1;i<4;i++){
   Point a=lerp(v[i],v[i-1],.24f),b=lerp(v[i],v[i+1],.24f);
   for(int j=0;j<=4;j++){
    float f=j*.25f;
    l[1+(i-1)*5+j]=lerp(lerp(a,v[i],f),lerp(v[i],b,f),f);
   }
  }
  l[N]=v[4];arc[side][0]=0;
  for(int j=1;j<=N;j++)arc[side][j]=arc[side][j-1]+sqrtf(dist(l[j],l[j-1]));
  lengths[side]=arc[side][N];
 }
}
Point at(float s,int side){
 int lo=0,hi=N;
 while(hi-lo>1){int m=(lo+hi)/2;if(arc[side][m]<s)lo=m;else hi=m;}
 return lerp(lanes[side][lo],lanes[side][hi],minf(1,maxf(0,(s-arc[side][lo])/maxf(.0001f,arc[side][hi]-arc[side][lo]))));
}
bool hordeMode;
int quota38(){return hordeMode?48:waveN[wave];}
bool held38(const Enemy &e){return e.ice38>0||e.lift38>0||e.melt38>0;}
float alt38(const Enemy &e){return e.alt+(e.lift38>0?sn(PI*e.lift38*.5f)*2.6f:0);}
int lane(int n){if(hordeMode)return (n+int(waveSeed))%4;return (n/2+n/8+int(waveSeed))%4;}
int type(int n){
 if(n>=quota38())return 0;
 if(hordeMode){
  constexpr int kinds[]={1,3,1,4,5,1,3,2,1,4,1,3,1,2,5,1,3,1};
  return n<12?(n%3?1:3):n==47?6:kinds[(n-12+stage*5)%18];
 }
 if(wave==8&&(n==9||n==18))return 6;
 if(wave==4&&n==9)return 6;
 if(stage==1&&n%4==1)return 4;
 if(stage==2&&n%6==3)return 5;
 if(stage==2&&n%7==4)return 3;
 if(wave>=5&&n%8==4)return 5;
 if(wave>=4&&n%6==1)return 4;
 if(wave>=3&&(n%5==2|| (wave>=7&&n%4==1)))return 2;
 if(wave>=2&&(n%4<=1||wave==6))return 3;
 return 1;
}
float range(Tower t){return reach[t.kind]*(t.branch==2?1.4f:1.f);}
int price(int kind){return cost[kind]*4/5;}
int refund(Tower t){return (cost[t.kind]+(t.branch?price(t.kind):0))*7/10;}
void spark(Point p,Point q,int k,float y0=0,float y1=0){flashes[slot++%64]={p,q,k>=6?.35f:.2f,k,y0,y1};}
// Detachable toy parts use a fixed pool. Last bounce scales to zero.
struct Loose {Point p,v;float h,up,age;int kind,color;};
Loose loose[56];int cursor;
void detach(Enemy &e,bool duel){
 if(e.damage>=2)return;
 int k=++e.damage;
 ui[81+k]++;if(duel)ui[104+k]++;
 float a=e.yaw+PI+(k==2?-1.08f:.6f)+.45f*jitter(e.id+k);
 float y=(k==1?1.97f:1.07f)*(e.kind==6?1.48f:e.kind==2?1.17f:1.f);
 int c=e.kind==4?0x78ddeb:e.kind==5?0x6fd8a6:e.kind==2?0x628599:e.kind==3?0xef7448:0x855aaa;
 loose[cursor++%56]={e.p,{sn(a)*1.74f,cs(a)*1.74f},y+e.alt,k==1?3.8f:2.7f,0,k,c};
}
void pieces(float dt){
 for(auto&l:loose)if(l.kind){
  l.age+=dt;if(l.age>=1.8f){l.kind=0;continue;}
  Point prev=l.p;
  l.p.x+=dt*l.v.x;l.p.z+=dt*l.v.z;l.up-=dt*15;l.h+=l.up*dt;
  if(l.h<battlement&&__builtin_fabsf(l.p.x)<wallX+.33f&&__builtin_fabsf(l.p.z)<wallZ+.33f){
   for(int i=0;i<4;i++)if(normal(prev,i)>=radius(i)+.33f&&normal(l.p,i)<radius(i)+.33f){
    l.p=prev;
    if(i%2)l.v.x*=-.64f;else l.v.z*=-.64f;
    break;
   }
  }
  if(l.h<=.18f){l.h=.18f;l.up=-l.up*.37f;l.v.x*=.55f;l.v.z*=.55f;}
 }
}
void drawPieces(){
 for(auto&l:loose)if(l.kind){
  float w=minf(1,(1.8f-l.age)*2.4f),a=minf(1.16f,l.age)*7;
  if(l.kind>=3){
   float x=l.p.x,y=l.h,z=l.p.z;
   if(l.kind==3){
    part(1,0x93cc87,x,y,z,.65f*w,.61f*w,.61f*w,a,a);
    for(int i=-1;i<=1;i+=2)part(4,0xffef89,x+.29f*w*sn(a+i*.46f),y+.06f*w,z+.29f*w*cs(a+i*.46f),.13f*w,.12f*w,.13f*w);
   }else if(l.kind==4){
    part(7,l.color,x,y,z,.63f*w,.53f*w,.55f*w,a,a);
    part(2,0xffc14f,x,y,z,.67f*w,.09f*w,.6f*w,a,a);
   }else if(l.kind==5){
    part(0,0x493254,x,y,z,.23f*w,.21f*w,.42f*w,a,a);
   }else{
    for(int i=0;i<4;++i)part(2,0xf9be47,x,y+.075f*i*w,z,.24f*w,.041f*w,.24f*w,.26f*sn(a+i));
   }
   if(l.age<.27f){
    float f=(.27f-l.age)*w;
    for(int i=0;i<3;i++)part(4,0xffec98,x,y,z,f*.52f,f*3.46f,f*.52f,a,0,i*PI/3);
   }
  }else if(l.kind==1){
   part(7,l.color,l.p.x,l.h,l.p.z,.53f*w,.23f*w,.53f*w,a*.78f,a);
   part(2,0xe8bf6a,l.p.x,l.h,l.p.z,.68f*w,.08f*w,.68f*w,a*.78f,a);
  }else{
   part(2,l.color,l.p.x,l.h,l.p.z,.21f*w,.46f*w,.21f*w,a,a);
   float d=.24f*w*sn(a);
   part(1,0x8ad39b,l.p.x+d*sn(a),l.h+.24f*w*cs(a),l.p.z+d*cs(a),.25f*w,.24f*w,.27f*w);
  }
 }
}
#include "burst41.h"
void damage(Enemy& e,float dmg,int k){
 if(e.hp<=0||!(dmg>0))return;
 if(e.kind==6&&e.pose==6)dmg*=.58f;
 if(e.kind==2&&k==1)dmg*=.6f;
 if(e.slow&&(k==3||k==4))dmg*=1.42f;
 if(stage==1&&k==3&&e.kind==4)dmg*=1.8f;
 if(stage==2&&k==4&&e.kind==5)dmg*=1.8f;
 if(k==2&&e.kind!=4)e.slow=1.6f;
 if(k==0)e.stop=e.kind==6?.6f:1.6f;
 e.hit=.22f;e.hp-=dmg;
 if(e.hp<e.life*.7f&&!e.damage)detach(e,false);
 if(e.hp<e.life*.29f&&e.damage==1&&e.pose!=1)detach(e,false);
 if(e.hp<=0){record41(e,k);if(e.flags&Inside)ui[148]++;if(e.pose==2&&(e.flags&(Crash|Clear)))ui[110]++;killed++;gold+=e.kind==6?35:4;spark(e.p,e.p,7,0,alt38(e));}
}
void deploy(){
 int k=type(spawned),side=lane(spawned);
 constexpr float mult[]={0,1,2.1f,.69f,1.35f,1.18f,4.5f};
 float life=hordeMode?154*mult[k]:(31+wave*wave*1.55f)*mult[k];
 if(ui[275]==0)life*=.92f;
 for(auto &e:mob)if(e.hp<=0){
  e={k,side,0,life,life,float(spawned),0,0,0,.6f,PI,at(0,side)};
  e.id=hash(waveSeed+spawned*119u);
  e.bias=jitter(e.id)*.3f;e.pace=1+.1f*jitter(e.id+1);e.car=-1;
  if(hordeMode&&spawned<20){
   int group=(spawned-8)/3,job=(spawned-8)%3;
   int car=spawned<8?spawned%4:job==2?0:group;
   e.car=car;e.pose=1;e.flags=1;
   e.seat39=spawned<8?1+spawned/4:3+job;
   e.duration=8.42f+car*.38f+.19f*(e.seat39%3)-ui[320]+.08f*jitter(e.id);
   if(spawned<8){
    e.origin=e.p={0,0};ui[78]++;
   }else{
    e.pole7=(group+.5f)*PI/6.f;
    e.board7=(e.pole7+.78f+.17f*car)/.39f-ui[320];
    e.climb7=1;
    e.origin=e.p={10.21f*sn(e.pole7),10.21f*cs(e.pole7)};
    ui[321]++;
   }
  }else if(hordeMode){
   // Three files crowd the gate. The vanguard clears the lower ledges
   // before the second rank arrives, leaving the doorway visible.
   e.flags=1;e.rest=12;e.pace=1.14f;e.prog=lengths[side]-4.6f;
   e.bias=(spawned/4%3-1)*1.28f;
   e.p=at(e.prog,side);
  }
  spawned++;spawn+=hordeMode?(spawned<8?.025f:spawned<20?.12f:spawned==20?3.6f:.218f):maxf(.39f,.94f-wave*.065f)*(spawned%2?.5f:1.5f);
  return;
 }
 spawn=0;
}
int priorities[8];
bool sieging(const Enemy &e){return e.pose==3||(e.flags&(Clear|Inside|Vault));}
bool prefer(const Enemy &a,const Enemy &b,int mode){
 if(bool(a.siege)!=bool(b.siege))return bool(a.siege);
 if(mode==1&&a.hp!=b.hp)return a.hp>b.hp;
 if(mode==2&&sieging(a)!=sieging(b))return sieging(a);
 return lengths[a.side]-a.prog<lengths[b.side]-b.prog;
}
void act(Tower &t,int i,float dt){
 if(!t.kind)return;
 t.cd=maxf(0,t.cd-dt);
 Enemy* first=nullptr;
 Point p=pads[i];
 float r=range(t);
 for(auto &e:mob)if(e.hp>0&&!(priorities[i]==2&&(e.flags&Crash))&&dist(e.p,p)<=r*r&&(!first||prefer(e,*first,priorities[i])))first=&e;
 if(!first)return;
 t.yaw=angle(first->p.x-p.x,first->p.z-p.z);
 if(t.cd>0)return;
 int k=t.kind;
 t.cd=wait[k];Point q=first->p;
 float d=power[k]*(t.branch==1?1.73f:t.branch==2?1.15f:1.f);
 spark(p,q,k,padHeight[i],alt38(*first));damage(*first,d,k);
 if(k==3||k==2){
  float radius=(k==3?1.82f:1.25f)*(t.branch==2?1.37f:1.f);
  for(auto &e:mob)if(&e!=first&&e.hp>0&&dist(q,e.p)<radius*radius)damage(e,d*.75f,k);
  spark(q,q,8+k);
 }else if(k==4){
  Enemy* chain[5]={first};
  for(int j=1;j<(t.branch==2?5:3);j++){
   float best=9;Enemy* target=nullptr;
   for(auto &e:mob)if(e.hp>0&&!(priorities[i]==2&&(e.flags&Crash))&&dist(q,e.p)<best){
    bool seen=false;for(int f=0;f<j;f++)if(&e==chain[f])seen=true;
    if(!seen){target=&e;best=dist(q,e.p);}
   }
   if(!target)break;
   chain[j]=target;spark(q,target->p,5,alt38(*chain[j-1]),alt38(*target));q=target->p;d*=.78f;damage(*target,d,k);
  }
 }
}
int command(int cmd){
 if(state>=2)return -2;
 if(cmd==1&&state==0){depart7=clock;state=1;spawn=0;return 1;}
 if(cmd==2&&state==1&&storm<=0){
  int n=0;
  for(auto& e:mob)if(e.hp>0){spark(e.p,e.p,6,0,alt38(e));damage(e,36+wave*5,0);n++;}
  if(n){storm=18;return 1;}
 }
 if(cmd==3){speed=3-speed;return 1;}
 if(cmd==4){selected=-1;return 1;}
 if(cmd>=10&&cmd<=17){selected=cmd-10;return 1;}
 if(selected<0)return -2;
 Tower &t=towers[selected];
 if(!t.kind&&cmd>=21&&cmd<=24){
  for(int j=0;j<8;++j)if(towers[j].kind){
   float dx=pads[j].x-pads[selected].x,dz=pads[j].z-pads[selected].z;
   if(dx*dx+dz*dz<1.45f*1.45f)return -3;
  }
  int k=cmd-20;if(gold<cost[k])return -1;
  gold-=cost[k];t={k,0,0,0};return 1;
 }
 if(t.kind&&!t.branch&&(cmd==31||cmd==32)){
  int fee=price(t.kind);if(gold<fee)return -1;
  gold-=fee;t.branch=cmd-30;return 1;
 }
 if(t.kind&&cmd==33){gold+=refund(t);t={};priorities[selected]=0;padHeight[selected]=0;return 1;}
 if(t.kind&&cmd==35){priorities[selected]=(priorities[selected]+1)%3;return 1;}
 return -2;
}
float size(int k);
#ifdef GUARD37
void guardStep(float);
#endif
#include "siege37.h"
void refresh(){
 siegeStats();
 for(int j=0;j<4;++j)ui[70+j]=0;
 for(int j=spawned;j<quota38();j++)ui[70+lane(j)]++;
 for(auto&e:mob)if(e.hp>0)ui[70+e.side]++;
 ui[111]=ui[84]=ui[85]=0;
 for(auto&e:mob)if(e.hp>0){if(e.pose==1&&!e.climb7)ui[84]++;if(e.pose==3)ui[85]++;if(e.pose==2&&(e.flags&(Crash|Clear)))ui[111]++;}
 ui[272]=maxf(ui[272],ui[84]);
 int alive=0;ui[19]=ui[61]=ui[62]=0;
 for(auto&e:mob)if(e.hp>0){
  alive++;if(e.kind==6){ui[61]+=e.hp;ui[62]+=e.life;}
 }
 if(ui[62])ui[19]=100*ui[61]/ui[62];
 ui[0]=gold;ui[1]=hp;ui[2]=wave;ui[3]=hordeMode?1:8;ui[4]=state;ui[5]=alive+quota38()-spawned;ui[6]=quota38();ui[7]=killed;
 ui[8]=storm;ui[9]=speed;ui[10]=selected;
 Tower s=selected<0?Tower{}:towers[selected];
 ui[11]=s.kind;ui[12]=s.branch;ui[13]=s.branch?0:price(s.kind);ui[14]=refund(s);ui[15]=type(spawned);ui[16]=18;ui[18]=lost;ui[60]=range(s);
 for(int j=0;j<6;j++)ui[63+j]=0;
 for(int j=spawned;j<quota38();j++)ui[62+type(j)]++;
 for(int j=0;j<4;j++){ui[20+j]=cost[j+1];if(j<3)ui[56+j]=reach[j+1];}
 ui[59]=selected<0?0:priorities[selected];
 for(int j=0;j<8;j++){
  ui[24+4*j]=pads[j].x;ui[25+4*j]=pads[j].z;ui[26+4*j]=towers[j].kind;ui[27+4*j]=towers[j].branch;
 }
}
// Director data is read-only. Repeated camera queries never advance the simulation.
struct Smash { Point p;float y,yaw,life;unsigned id; } smashes[32];
unsigned smashIndex;
void level(int index){
 reset41();
 for(int i=320;i<324;i++)ui[i]=0;depart7=0;ui[272]=ui[273]=ui[274]=0;hordeMode=false;resetSiege();for(float &v:padHeight)v=0;
 stage=index>=0&&index<=2?index:0;
 for(int i=128;i<141;++i)ui[i]=0;
 ui[69]=stage;runSeed=nextSeed;ui[74]=float(runSeed);
 for(int i=75;i<=86;++i)ui[i]=0;
 for(int i=107;i<=111;++i)ui[i]=0;
 for(int side=0;side<4;side++){
  float r=side%2?6.55f:6.05f;
  pads[2*side]=rotate({-2.05f,r+(stage==1?.26f:0)},side);
  pads[2*side+1]=rotate({2.05f,r-(stage==2?.34f:0)},side);
 }
 for(auto&e:mob)e={};
 smashIndex=0;for(auto &a:smashes)a={};
 for(auto&t:towers)t={};
 for(auto&p:priorities)p=0;
 for(auto&f:flashes)f={};
 for(auto&l:loose)l={};cursor=0;ui[104]=ui[105]=ui[106]=0;
 clock=spawn=storm=carry=0;state=killed=lost=slot=spawned=0;hp=20;gold=420+stage*15;wave=speed=1;selected=-1;ui[17]=0;plan();refresh();
}
void horde38(int map=0){
 level(map);hordeMode=true;gold=800;refresh();
}
void reset(){level(0);}
float size(int k);
struct Car {Point p;float y,yaw;Enemy* rider;};
Car train[4];
void director(float *out,unsigned focus=0){
 for(int i=0;i<8;i++)out[i]=0;
 float top=-1;
 auto take=[&](int kind,float weight,Point p,float y,unsigned id,float progress,float yaw){
  if(focus&&(id&0xffffffu)==focus)weight+=120;
  if(weight<=top)return;
  top=weight;
  out[0]=float(kind);out[1]=p.x;out[2]=y;out[3]=p.z;
  out[4]=float(id&0xffffffu);out[5]=minf(1,maxf(0,progress));
  out[6]=sn(yaw);out[7]=cs(yaw);
 };
 for(const auto&a:smashes)if(a.life>0){
  float t=1-a.life/1.32f;
  take(6,140-t*19,a.p,a.y,a.id,t,a.yaw);
 }
 for(const auto&e:mob)if(e.hp>0){
  float t=e.duration?minf(1,e.age/e.duration):0;
  float h=alt38(e)+size(e.kind);
  if(e.siege)take(9,e.siege==2?129:112,e.p,h,e.id,siegePose(e),e.yaw);
  if(e.pose==1)take(1,e.clutch>0?100:54,e.p,h,e.id,t,e.yaw);
  if(e.pose==2){
   bool vault=e.flags&(Vault|Clear);
   take(vault?8:2,vault?115:95,e.p,h,e.id,t,e.yaw);
  }
  if(e.duel) {
   const auto&o=mob[e.target];Point q=e.p;
   if(o.hp>0&&o.id==e.rival)q=lerp(q,o.p,.5f);
   take(3,e.duel==2||e.duel==-2?71:68,q,h,e.id,t,e.yaw);
  }
  if(e.pose==0&&e.boost>0&&!(e.flags&Inside))
   take(4,79,e.p,h,e.id,1-e.boost/.84f,e.yaw);
  if(e.pose==3)take(5,e.lift>0?99:61,e.p,h,e.id,e.alt/battlement,e.yaw);
  if(e.pose==6)take(7,107,e.p,h,e.id,t,e.yaw);
 }
}
void poseFor(Enemy&e,int pose,float duration){e.pose=pose;e.age=0;e.duration=duration;}
// Slab entry of an inward segment. Both endpoints straddle every wall face
// whose outward normal has a positive numerator.
float impact(Point p,Point q,float margin){
 float t=0;
 for(int side=0;side<4;side++){
  float d=normal(p,side)-radius(side)-margin;
  if(d>0)t=maxf(t,d/(normal(p,side)-normal(q,side)));
 }
 return t;
}
// A wall impact fans out into the same lane. Only free walkers are
// eligible. Resolve each next contact at the moment the falling body lands,
// so a walker intercepted during the wind-up cannot keep passing the shove.
bool relay(Point p,int side,int depth){
 Enemy *nearby=nullptr;
 float best=depth==3?2.55f*2.55f:1.82f*1.82f;
 for(auto &o:mob){
  if(o.hp<=0||held38(o)||o.side!=side||o.kind==6||o.pose||o.boost||o.alt>0||o.stop||
     o.recover||o.duel||(o.flags&Inside)||o.tumble||normal(o.p,side)<normal(p,side)-.26f)continue;
  float d=dist(o.p,p);
  if(d<best){nearby=&o;best=d;}
 }
 if(!nearby)return false;
 Enemy &o=*nearby;
 o.origin=o.p;o.prevYaw=o.yaw;o.tumble=depth;o.fallTime=clock;
 o.rest=maxf(o.rest,1.35f);o.stagger=.215f;
 poseFor(o,5,.5f+.035f*depth);ui[133]++;
 return true;
}
#ifdef CHAIN36_TEST
bool disableRelay;
#endif
void domino(Point p,int side){
#ifdef CHAIN36_TEST
 if(disableRelay)return;
#endif
 if(ui[132]&&clock-ui[136]<2.65f)return;
 if(!relay(p,side,3))return;
 ui[132]++;ui[134]=p.x;ui[135]=p.z;ui[136]=clock;
}
void tumbleStep(Enemy &e){
 float t=minf(1,e.age/e.duration);
 float push=sn(PI*t),wobble=sn(2*PI*t)*push;
 Point d=rotate({(e.id&1?.115f:-.115f)*wobble,.29f*push},e.side);
 e.p={e.origin.x+d.x,e.origin.z+d.z};
 e.yaw=e.prevYaw+(e.id&1?.55f:-.55f)*wobble;
 e.alt=t<.31f?.16f*sn(PI*t/.31f):t>.58f&&t<.84f?.067f*sn(PI*(t-.58f)/.26f):0;
 if(e.tumble>0&&t>=.29f){
  // Do not resume an old relay after a long freeze or a newer impact.
  if(e.tumble>1&&clock-e.fallTime<.45f)relay(e.p,e.side,e.tumble-1);
  e.tumble=-e.tumble;
 }
 if(t>=1){e.p=e.origin;e.yaw=e.prevYaw;e.tumble=0;poseFor(e,0,0);}
}
void launch(Enemy&e,bool bumped){
 int side=__builtin_fabsf(e.p.x)/wallX>__builtin_fabsf(e.p.z)/wallZ?(e.p.x>0?1:3):(e.p.z>0?0:2);
 e.origin=e.p;e.flightY=e.alt;e.side=side;e.car=-1;
 // Carry some train momentum into the throw. The landing bias remains inside
 // the inner slab, so corner releases can hit either of the two exposed faces.
 float along=normal({sn(e.yaw),cs(e.yaw)},(side+1)%4);
 e.dest=rotate({along*(bumped?1.86f:1.26f)+.49f*jitter(e.id+4),radius(side)-.78f},side);
 e.prog=lengths[side]-radius(side)+gate(side);
 // Four narrow release windows per revolution; rail tangent gives the angle.
 float phase=angle(e.p.x,e.p.z)+.78539816f*jitter(e.id+177);
 float tHit=impact(e.origin,e.dest,halfWall+.19f);
 float tClear=impact(e.origin,e.dest,-halfWall);
 bool clear=cs(4*phase-.7f)>.98769f;
 if(clear){
  e.flags|=Clear;
  // Parabola is concave: test both bounds of the whole wall span.
  float need=0;
  for(int i=0;i<2;i++){float t=i?tHit:tClear;
   need=maxf(need,(battlement+.12f-e.flightY*(1-t))/(t*(1-t)));
  }
  e.boost=maxf(need,6.f);
 }else{
  e.flags|=Crash;
  e.dest=lerp(e.origin,e.dest,tHit);
  e.boost=bumped?1.64f:2.56f;
 }
 e.yaw=angle(e.dest.x-e.p.x,e.dest.z-e.p.z);
 poseFor(e,2,clear?1.29f:.38f+.46f*tHit);
 if(bumped)ui[79]++;
 ui[80]++;
}
void grabCar(Enemy&e,int n){
 auto &c=train[n];
 if(c.rider){
  e.clutch=.38f;
  launch(*c.rider,true);
  c.rider->stagger=.18f;
  spark(e.p,e.p,9);
 }
 e.car=n;c.rider=&e;e.flags|=1;e.origin=e.p;e.flightY=e.alt;e.boost=0;e.sideSlip=e.recover=0;
 poseFor(e,1,1.36f+.36f*jitter(e.id+7));ui[78]++;
}
#include "train39.h"
bool ride(Enemy&e){
 if(e.pose==1){
  Car &c=train[e.car];float t=minf(1,e.age/.21f);
  e.yaw=c.yaw;
  float offset=.27f*size(e.kind);
  Point hold={c.p.x-offset*sn(c.yaw),c.p.z-offset*cs(c.yaw)};
  // Ease onto the moving grip without an end-of-jump velocity snap.
  float catchUp=t*t*(3-2*t);
  e.p=lerp(e.origin,hold,catchUp);
  e.alt=(c.y-1.62f*size(e.kind))*(2*t-t*t)+e.flightY*(1-t)*(1-t);
  e.phase+=.145f;
  if(e.age>=e.duration||e.stop){c.rider=nullptr;launch(e,false);}
  return true;
 }
 if(e.pose==2){
  float t=minf(1,e.age/e.duration);
  if(e.flags&Vault){
   float x=minf(1,t*1.36f);
   e.p=lerp(e.origin,e.dest,x*x*(3-2*x));
   // Cross the full thickness at roof height, then drop behind the wall.
   float drop=maxf(0,(t-.63f)/.37f);
   e.alt=maxf(0,battlement*(1-drop*drop)+1.16f*t*(1-t));
  }else{
   e.p=lerp(e.origin,e.dest,t);
   e.alt=e.flightY*(1-t)+e.boost*t*(1-t)+(e.flags&Crash?.57f*t:0.f);
  }
  if(t>=1){
   if(e.flags&Crash){
    ui[107]++;ui[280]=e.p.x;ui[281]=e.alt+.69f;ui[282]=e.p.z;
    smashes[smashIndex++%32]={e.p,e.alt+.69f,e.yaw,1.32f,e.id};
    while(e.damage<2)detach(e,false);
    // Find the *actual* impacted slab, not the chosen destination gate.
    int face=0;
    for(int m=1;m<4;m++)if(normal(e.p,m)-radius(m)>normal(e.p,face)-radius(face))face=m;
    ui[137+face]++;domino(e.p,face);
    Point tangent=rotate({1,0},face);
    float speed=1/e.duration;
    Point velocity={(e.dest.x-e.origin.x)*speed,(e.dest.z-e.origin.z)*speed};
    float normalKick=minf(4.5f,maxf(1.35f,-normal(velocity,face)*.54f));
    float skid=(velocity.x*tangent.x+velocity.z*tangent.z)*.36f;
    for(int j=0;j<5;j++){
     float scatter=jitter(e.id+534+j);
     Point v=rotate({skid+2.22f*scatter,normalKick*(.84f+.08f*j)},face);
     float h=j==0?1.94f:j==1?1.35f:.89f;
     loose[cursor++%56]={e.p,v,h,1.25f+(4-j)*.74f+.6f*scatter,.0002f,j==4?5:3+j,j%2?0x814296:0x82c68b};
    }
    poseFor(e,0,0);damage(e,e.hp+1,0);
   }else{
    ui[e.flags&Vault?109:108]++;
    e.alt=0;e.boost=0;e.flags=Inside|1;e.rest=.7f;
    e.dest=rotate({.24f*jitter(e.id+3),gate(e.side)},e.side);
    poseFor(e,0,0);spark(e.p,e.p,9);
   }
  }
  return true;
 }
 if(!e.stop&&e.kind!=6&&!(e.flags&1)&&e.prog>0&&((e.id&1)||wave==1)){
  for(int n=0;n<4;n++){
   Car &c=train[n];
   if(dist(e.p,c.p)<1.55f&&(!c.rider||(!held38(*c.rider)&&c.rider->age>.215f))){
    grabCar(e,n);return true;
   }
  }
 }
 return false;
}
float spacing(const Enemy&a,const Enemy&b){return .806f*(size(a.kind)+size(b.kind));}
Point outside(Point p,int side,float margin){
 float add=maxf(0,radius(side)+halfWall+margin-normal(p,side));
 Point n=rotate({0,add},side);return {p.x+n.x,p.z+n.z};
}
void squareOff(Enemy&b,Enemy&f){
 Point c=lerp(b.p,f.p,.5f);
 // Side-on to the path: the advancing pair get separate recovery lanes.
 Point dir=normal(f.p,(f.side+1)%4)>=normal(b.p,(b.side+1)%4)?rotate({1,0},f.side):rotate({-1,0},f.side);
 float delta=normal(f.p,f.side)-normal(b.p,b.side);
 float lean=maxf(-.38f,minf(.38f,delta*.44f));
 Point normalAxis=rotate({0,1},f.side);
 float q=sqrtf(1-lean*lean);
 dir={dir.x*q+normalAxis.x*lean,dir.z*q+normalAxis.z*lean};
 float h=.5f*spacing(b,f);
 c=outside(c,f.side,1.04f+__builtin_fabsf(lean)*h);
 b.p=b.origin={c.x-dir.x*h,c.z-dir.z*h};
 f.p=f.origin={c.x+dir.x*h,c.z+dir.z*h};
 b.recover=f.recover=0;
 b.yaw=angle(dir.x,dir.z)+.225f;f.yaw=b.yaw+PI;
 b.sideSlip=normal(dir,(b.side+1)%4)>0?-.57f:.57f;f.sideSlip=-b.sideSlip;
}
// A shove interrupts both walkers. A second collision at the wall can form a step.
void crowd(Enemy&e){
 if(e.rest||e.pose||e.kind==6||e.prog<.36f||(e.flags&Inside))return;
 for(auto&o:mob){
  if(&e==&o||o.hp<=0||held38(o)||(o.flags&Inside)||o.side!=e.side||o.rest||o.pose||o.stop||o.kind==6||dist(e.p,o.p)>1.08f)continue;
  Enemy &b=e.prog<o.prog?e:o,&f=&b==&e?o:e;
  if(normal(f.p,e.side)-radius(e.side)<1.75f||((b.id^f.id)&3)==1){
   poseFor(f,5,.84f);b.boost=.84f;ui[76]++;
   b.tread=.54f*size(f.kind);b.foot=f.p;b.origin=b.p;b.flightY=b.alt;
   b.target=int(&f-mob);b.rival=f.id;
   f.yaw=angle(f.p.x-b.p.x,f.p.z-b.p.z);
   f.rest=b.rest=1.95f;
  }else{
   poseFor(b,4,.72f);poseFor(f,7,.72f);
   squareOff(b,f);
   b.lean=f.lean=0;
   f.target=int(&b-mob);f.rival=b.id;
   b.duel=1;b.target=int(&f-mob);b.rival=f.id;
   if(hash(b.id+f.id+unsigned(ui[75]))&1){f.duel=2;f.target=int(&b-mob);f.rival=b.id;}
   ui[75]++;f.rest=b.rest=2.85f;
  }
  break;
 }
}
void advance(Enemy&e,float dt){
 if(e.seat39){if(!held38(e)){e.age+=dt;e.clutch=maxf(0,e.clutch-dt);e.bruise=maxf(0,e.bruise-dt);e.hit=maxf(0,e.hit-dt);}crowd39(e);return;}
 if(held38(e))return;
 e.hit=maxf(0,e.hit-dt);e.stop=maxf(0,e.stop-dt);e.slow=maxf(0,e.slow-dt);
 e.clutch=maxf(0,e.clutch-dt);e.stagger=maxf(0,e.stagger-dt);e.bruise=maxf(0,e.bruise-dt);
 e.rest=maxf(0,e.rest-dt);e.rage=maxf(0,e.rage-dt);
 if(!e.stop||e.pose==1||e.pose==2)e.age+=dt;
 if(e.pose==1||e.pose==2){ride(e);return;}
 if(e.stop)return;
 if(e.tumble){tumbleStep(e);return;}
 if(e.flags&Inside){innerStep(e,dt);return;}
 if(e.pose==3){
  // Alternate the two hand plants; a helper gives a short boost rather than teleporting upward.
  float rise=dt*(e.kind==6?1.56f:1.21f)*(e.slow?.7f:1.f)*(1+.31f*sn(2*e.phase));
  if(e.lift>0){
   float d=minf(e.lift,dt*2.16f);rise+=d;e.lift-=d;
  }
  if(e.stagger>0)rise*=-.58f;
  rise=maxf(-e.alt,rise);
  e.alt+=rise;e.phase+=2*PI*rise/(.64f*size(e.kind));
  if(e.alt>=battlement){
   e.alt=battlement;e.origin=e.p;e.flags|=Vault;
   e.dest=rotate({hordeMode?normal(e.p,(e.side+1)%4):.36f*jitter(e.id+1),radius(e.side)-.78f},e.side);
   poseFor(e,2,.68f);
  }
  return;
 }
 if(e.pose){
  if(e.duel||e.pose==7){
   float dt0=e.duel==1||e.duel==-1?0:.267f;
   float t=minf(1,maxf(0,(e.age-dt0)/.418f));
   float lunge=(e.duel?.041f*sn(PI*t):0)-.18f*sn(PI*e.bruise/.255f);
   e.p={e.origin.x+sn(e.yaw)*lunge,e.origin.z+cs(e.yaw)*lunge};
  }
  if(e.duel>0&&e.age>=(e.duel==1?.20f:.468f)){
   Enemy &other=mob[e.target];
   if(other.hp>0&&other.id==e.rival&&dist(other.p,e.p)<(spacing(other,e)+.25f)*(spacing(other,e)+.25f)){
    other.hit=.22f;other.bruise=.255f;
    if(e.duel==2)ui[104]++;
    detach(other,true);
   }
   e.duel=-e.duel;
  }
  if(e.age>=e.duration){
   if(e.duel||e.pose==7){e.recover=.52f;e.recoilStart=e.p;e.prevYaw=e.yaw;}
   e.duel=0;poseFor(e,0,0);
  }
  else return;
 }
 if(!e.recover&&ride(e))return;
 if(e.kind==6&&!(e.flags&2)&&(e.prog>lengths[e.side]*.27f||e.hp<.7f*e.life)){
  e.flags|=2;poseFor(e,6,1.f);ui[81]++;
  for(auto&o:mob)if(o.hp>0&&dist(o.p,e.p)<30){o.rage=4.2f;o.slow=0;}
  return;
 }
 crowd(e);if(e.pose)return;
 float speed=(e.kind==3?3.25f:e.kind==2?1.46f:e.kind==6?1.28f:1.98f)*.78f*(1+.026f*wave)*(e.slow?(e.kind==6?.8f:.52f):1.f);
 speed*=e.pace*(e.rage?1.38f:1.f);
 e.boost=maxf(0,e.boost-dt);
 if(e.boost)speed*=1.48f;
 e.alt=0;
 e.prog=minf(lengths[e.side],e.prog+speed*dt);e.phase+=speed*dt*5.6f/size(e.kind);
 Point ahead=at(e.prog+.32f,e.side),prev=at(e.prog-.32f,e.side);
 e.yaw=angle(ahead.x-prev.x,ahead.z-prev.z);
 e.lean*=1-3*dt;
 float off=(e.bias+.105f*sn(e.prog*1.4f+e.id%31)+e.lean)*minf(1,e.prog);
 e.p=at(e.prog,e.side);
 e.p.x+=cs(e.yaw)*off;e.p.z-=sn(e.yaw)*off;
 if(e.sideSlip){
  e.recover=maxf(0,e.recover-dt);
  float t=1-e.recover/.52f;t=t*t*(3-2*t);
  Point side=rotate({e.sideSlip,0},e.side);
  e.p.x+=side.x;e.p.z+=side.z;
  if(e.recover>0){
   float diff=e.yaw-e.prevYaw;
   while(diff>PI)diff-=2*PI;
   while(diff<-PI)diff+=2*PI;
   e.yaw=e.prevYaw+diff*t;
   e.p=lerp(e.recoilStart,e.p,t);
   e.p=outside(e.p,e.side,.91f);
  }else{
   float fade=dt*.74f;
   e.sideSlip=e.sideSlip>0?maxf(0,e.sideSlip-fade):minf(0,e.sideSlip+fade);
  }
 }
 if(e.boost>0&&e.tread>0){
  float t=1-e.boost/.84f;
  const auto&o=mob[e.target];
  if(o.id!=e.rival||o.hp<=0)e.tread=maxf(.01f,e.tread-3.4f*dt);
  if(t<.34f){
   float u=t/.34f;
   e.p=lerp(e.origin,e.foot,u);e.alt=e.flightY*(1-u)+e.tread*u+.82f*u*(1-u);
  }else if(t<.51f){
   e.p=e.foot;e.alt=e.tread-.044f*sn(PI*(t-.34f)/.17f);
   e.alt=maxf(0,e.alt);
  }else{
   float u=(t-.51f)/.49f;
   e.p=lerp(e.foot,e.p,u);e.alt=e.tread*(1-u)+2.13f*u*(1-u);
  }
 }
 if(e.kind==5&&(e.aura-=dt)<=0){
  e.aura=1.8f;spark(e.p,e.p,9);
  for(auto &o:mob)if(&o!=&e&&o.hp>0&&dist(o.p,e.p)<8)o.hp=minf(o.life,o.hp+12+wave);
 }
 float wall=radius(e.side)+halfWall+.36f;
 if(normal(e.p,e.side)<=wall){
  e.p=rotate({normal(e.p,(e.side+1)%4),wall},e.side);
  e.yaw=angle(-rotate({0,1},e.side).x,-rotate({0,1},e.side).z);
  for(auto &o:mob)if(o.hp>0&&o.side==e.side&&o.pose==3&&dist(o.p,e.p)<1.3f&&o.alt<1.05f&&o.alt+.7f>e.alt){
   e.lift=minf(.73f,o.alt+.7f-e.alt);
   o.stagger=.215f;ui[76]++;break;
  }
  e.recover=0;e.sideSlip=0;ui[77]++;ui[283]=e.p.x;ui[284]=e.alt+1.f;ui[285]=e.p.z;poseFor(e,3,battlement);
  if(e.lift>0)domino(e.p,e.side);
 }
}
// During the pivot back to the route keep the pair on opposite sides. The
// correction is tangent to the castle wall and cannot push a walker through it.
void separateDuels(){
 for(auto&e:mob)if(e.hp>0&&(e.pose==4||e.pose==7||e.recover>0)){
  auto&o=mob[e.target];
  if(held38(e)||held38(o)||o.hp<=0||o.id!=e.rival||o.side!=e.side||o.rival!=e.id||o.pose==1||o.pose==2||o.pose==3)continue;
  float need=spacing(e,o)-.06f;
  float f=normal(e.p,e.side)-normal(o.p,e.side);
  if(f*f>=need*need)continue;
  float sign=e.sideSlip>=0?1.f:-1.f;
  int dir=(e.side+1)%4;
  float gap=sign*(normal(e.p,dir)-normal(o.p,dir));
  if(gap<0&&dist(e.p,o.p)>need*need)continue;
  float shift=(sqrtf(need*need-f*f)-gap)*.5f;
  if(shift<=0)continue;
  Point d=rotate({sign*shift,0},e.side);
  e.p.x+=d.x;e.p.z+=d.z;o.p.x-=d.x;o.p.z-=d.z;
 }
}
void settle38(){
 if(state!=1)return;
 if(!hp){state=3;ui[277]=0;fuse41=0;return;}
 if(spawned!=quota38())return;
 for(auto &e:mob)if(e.hp>0)return;
 if(fuse41)return;
 begin41=end41;
 if(hordeMode||wave==8)state=2;
 else {state=0;wave++;plan();spawned=0;gold+=62;for(auto&t:towers)t.cd=0;}
}
void tick(float dt){
 clock+=dt;pieces(dt);if(hordeMode&&state<=1)ui[320]=state==1?clock-depart7:0;
 for(auto&a:smashes)if(a.life>0)a.life-=dt;
 for(auto&f:flashes)f.ttl=maxf(0,f.ttl-dt);
#ifdef GUARD37
 if(state==0)guardStep(dt);
#endif
 if(state!=1)return;
#ifdef STAGE_TACTICS
 stageTick(dt);
#endif
 advance41(dt);
 storm=maxf(0,storm-dt);
 if(spawned<quota38()&&(spawn-=dt)<=0)deploy();
 for(int j=0;j<8;j++)act(towers[j],j,dt);
 for(int n=0;n<4;n++){
  auto&c=train[n];c.rider=nullptr;
  trainPoint(hordeMode?ui[320]*.5f-1.f:clock,n,c.p.x,c.y,c.p.z,c.yaw);
 }
 for(auto &e:mob)if(e.hp>0&&e.pose==1&&!e.climb7)train[e.car].rider=&e;
#ifdef GUARD37
 guardStep(dt);
#endif
 for(auto&e:mob)if(e.hp>0)advance(e,dt);
 separateDuels();
 settle38();
}
void step(float dt,int cmd){
 settle38();
 if(cmd)ui[17]=command(cmd);
 if(state<2&&dt>0){
  carry+=minf(.25f,dt)*speed;
  constexpr float d=1.f/60.f;
  while(carry+1e-7f>=d){tick(d);carry=maxf(0,carry-d);if(state>=2)break;}
 }
 refresh();
}
float size(int k){return k==2?1.17f:k==3?.86f:k==4?1.04f:k==6?1.48f:1.f;}
void beam(Point a,float y,Point b,float h,float width,int c){
 float d=sqrtf(dist(a,b)),v=h-y;
 if(d<.001f&&__builtin_fabsf(v)<.001f)return;
 part(0,c,(a.x+b.x)*.5f,(y+h)*.5f,(a.z+b.z)*.5f,width,width,sqrtf(d*d+v*v),-angle(v,d),angle(b.x-a.x,b.z-a.z));
}
// The lake is the ellipse in festival/world.js, before the 1/3.25 conversion.
bool waterAt(float x,float z){
 float a=(3.25f*x-24)/18,b=(3.25f*z-23)/26;
 return a*a+b*b<1.085f;
}
void pier(float x,float z,float r){
 part(2,0x392c3b,x,-.29f,z,r,.69f,r);
 part(2,0xb78b56,x,-.023f,z,r+.045f,.073f,r+.045f);
}
struct PadView{
 float base;
 void part(int shape,int rgb,float x,float y,float z,float a,float b,float c,float rx=0,float ry=0,float rz=0){
  ::part(shape,rgb,x,y+base,z,a,b,c,rx,ry,rz);
 }
 void beam(Point a,float y,Point b,float h,float w,int rgb){td::beam(a,y+base,b,h+base,w,rgb);}
 void fittings(Point p,int k,int branch,float recoil,int c,int trim){
 const int brass=0xf5b45c,edge=0xffe8ae,steel=0x172744;
 constexpr int enamel[]={0,0x903643,0x13759c,0x9b2f2a,0x53419a};
 float x=p.x,z=p.z;
 if(!base&&waterAt(x,z)){
  part(2,0x50373b,x,-.056f,z,1.71f,.27f,1.71f);
  for(int i=0;i<4;i++)pier(x+cs(PI*.5f*i)*.61f,z+sn(PI*.5f*i)*.61f,.26f);
 }
 part(2,brass,x,.36f,z,1.32f,.08f,1.32f);
 part(7,enamel[k],x,.745f,z,1.272f,.715f,1.272f);
 part(2,steel,x,1.061f,z,1.16f,.106f,1.16f);
 part(2,edge,x,1.234f,z,.93f,.044f,.93f);
 for(int i=0;i<6;i++){
  float a=(i+.5f)*PI/3,u=sn(a),v=cs(a);
  part(0,steel,x+.53f*u,.74f,z+.53f*v,.232f,.406f,.074f,-.275f,a);
  part(0,c,x+.569f*u,.744f,z+.569f*v,.094f,.24f+.078f*recoil,.054f,-.275f,a);
  part(1,edge,x+.65f*u,.384f,z+.65f*v,.102f,.092f,.102f);
 }
 if(branch==1){
  // Power upgrade: four carmine shields with a gilded fin above each.
  for(int i=0;i<4;i++){
   float a=PI*.5f*i+.7854f,u=sn(a),v=cs(a);
   part(7,trim,x+.59f*u,1.18f,z+.59f*v,.32f,.45f,.32f,.48f,a);
   part(3,brass,x+.72f*u,1.54f,z+.72f*v,.28f,.58f,.28f,.43f,a);
  }
 }else if(branch==2){
  // Range upgrade: a wide equatorial ring and revolving satellite pennants.
  part(8,trim,x,1.39f,z,1.99f,1,1.99f);
  for(int j=0;j<3;j++){
   float a=clock*1.42f+j*2.094395f,u=sn(a),v=cs(a);
   part(0,brass,x+.81f*u,1.35f,z+.81f*v,.139f,.113f,.41f,-.27f,a);
   part(6,trim,x+.986f*u,1.41f,z+.986f*v,.24f,.32f,.24f);
  }
 }
}
void crest(Tower t,Point p,float kick,int c){
 float x=p.x,z=p.z;
 constexpr int gold=0xe5a94e,lit=0xffefaa,dark=0x172744;
 if(t.kind==1){
  float u=sn(t.yaw),v=cs(t.yaw);
  part(2,dark,x,1.38f,z,.97f,.23f,.97f);
  part(2,gold,x,1.52f,z,.91f,.076f,.91f);
  for(int i=-1;i<=1;i+=2){
   float dx=x+i*.88f*v-.18f*u,dz=z-i*.88f*u-.18f*v;
   part(6,lit,dx,1.72f,dz,.24f,.22f,.24f);
   beam({dx,dz},1.72f,{x-.68f*u,z-.68f*v},1.72f,.038f,c);
   part(0,0xffb43d,x+i*.136f*v,1.81f,z-i*.136f*u,.065f,.076f,1.61f,0,t.yaw);
  }
  part(3,lit,x+u*(.94f-kick*.26f),1.86f,z+v*(.94f-kick*.26f),.33f,.58f,.33f,PI*.5f,t.yaw);
  part(0,0xffe08b,x-.66f*u,1.963f,z-.66f*v,.38f,.2f,.09f,0,t.yaw);
 }else if(t.kind==2){
  part(2,dark,x,1.32f,z,.78f,.18f,.78f);
  part(8,c,x,1.52f,z,1.48f,1,1.48f);
  for(int j=0;j<4;j++){
   float a=-clock*1.06f+j*PI*.5f,dx=x+.63f*sn(a),dz=z+.63f*cs(a);
   part(6,0xdbffff,dx,1.97f+.15f*sn(clock*3+j),dz,.148f,.27f,.148f,0,a);
  }
  part(6,0xfffbea,x,2.03f+.07f*sn(clock*3),z,.77f,.37f,.77f,0,clock);
 }else if(t.kind==3){
  for(int j=0;j<8;j++){
   float a=PI*.25f*j,dx=x+.62f*sn(a),dz=z+.62f*cs(a);
   part(0,dark,dx,1.64f,dz,.18f,.54f,.12f,0,a);
   part(0,c,dx+.063f*sn(a),1.63f,dz+.063f*cs(a),.087f,.35f,.036f,0,a);
  }
  part(2,0x4c2737,x,1.94f,z,1.34f,.114f,1.34f);
  part(8,0xffdd73,x,2.082f,z,1.13f,1,1.13f);
  for(int i=0;i<4;i++){
   float a=clock*.92f+i*1.57f,f=clock*1.2f+.25f*i;f-=int(f);float d=.112f*(1-f)+.01f;
   part(4,0xffdd60,x+.42f*sn(a),2.1f+.91f*f,z+.42f*cs(a),d,d*1.42f,d);
  }
 }else{
  for(int j=-1;j<=1;j+=2){
   float dx=x+j*.63f;
   beam({x, z},1.38f,{dx,z},1.78f,.19f,gold);
   part(2,0x362d68,dx,2,z,.215f,.58f,.215f);
   part(4,0xffceff,dx,2.375f,z,.245f,.245f,.245f);
   if(kick>.68f)beam({dx,z},2.375f,p,2.6f,.054f,c);
  }
  part(8,c,x,2.525f,z,1.14f,1,1.14f);
 }
}
void model(int i){
 Tower t=towers[i];Point p=pads[i];float x=p.x,z=p.z;
 int k=t.kind,c=hue[k],trim=t.branch==1?0xff6d4d:t.branch==2?0x77efd3:0xe7b874;
 if(!k)return;
 constexpr int iron=0x283356;
 part(5,0x100822,x,.083f,z,2.4f,.01f,1.86f);
 part(2,iron,x,.19f,z,1.68f,.28f,1.68f);
 part(8,c,x,.34f,z,1.66f,1,1.66f);
 float kick=t.cd/wait[k];
 fittings(p,k,t.branch,kick,c,trim);
 crest(t,p,kick,c);
 part(7,0x415880,x,.73f,z,1.23f,.8f,1.23f);
 part(2,trim,x,1.16f,z,1.16f,.12f,1.16f);
 for(int j=0;j<6;j++){
  float a=j*PI/3;
  part(0,trim,x+.48f*sn(a),.8f,z+.48f*cs(a),.1f,.83f,.16f,-.25f,a);
  if(t.branch==1)part(3,trim,x+.54f*sn(a),1.34f,z+.54f*cs(a),.17f,.43f,.17f);
 }
 float y=1.94f+.06f*sn(clock*3+i)+.16f*t.cd/wait[k];
 if(k==1){
  part(1,0x802a39,x,1.43f,z,.8f,.74f,.8f);
  for(int j=-1;j<=1;j+=2){
   float a=t.yaw+j*.42f;
   part(0,trim,x+j*.52f*cs(t.yaw),1.67f,z-j*.52f*sn(t.yaw),1.08f,.18f,.21f,0,a);
  }
  part(0,iron,x,1.75f,z,.25f,.22f,1.84f,0,t.yaw);
  part(4,c,x+.91f*sn(t.yaw),1.75f,z+.91f*cs(t.yaw),.29f,.29f,.29f);
 }else if(k==2){
  for(int j=0;j<5;j++){
   float a=j*2*PI/5+clock;
   part(3,0x329bd2,x+.35f*sn(a),1.6f,z+.35f*cs(a),.34f,1.05f,.34f,.55f,a);
  }
  for(int j=-1;j<=1;j+=2)part(3,c,x,y+.31f*j,z,.65f,.68f,.65f,j==1?0:PI);
 }else if(k==3){
  part(1,0x892a3d,x,1.58f,z,1.34f,1.17f,1.34f);
  part(2,trim,x,2,z,1.16f,.18f,1.16f);
  part(4,c,x,y+.22f,z,.94f,.84f,.94f);
  for(int j=0;j<4;j++)part(3,0xffad38,x+.26f*sn(j*3+clock),y+.49f,z+.26f*cs(j*3+clock),.38f,.74f+.22f*sn(clock*5+j),.38f);
 }else{
  part(2,iron,x,1.78f,z,.42f,1.22f,.42f);
  for(int j=0;j<4;j++)part(2,j%2?trim:0x7d54cd,x,1.37f+j*.25f,z,.72f+j*.08f,.12f,.72f+j*.08f);
  part(4,c,x,y+.65f,z,.67f,.67f,.67f);
  for(int j=0;j<3;j++)part(4,c,x+.8f*sn(clock*3+2.1f*j),2.43f,z+.8f*cs(clock*3+2.1f*j),.19f,.19f,.19f);
 }
}
};
void model(int i){PadView{padHeight[i]}.model(i);}
// Bound secondary decoration separately. Keep actual contacts visible under load.
void burstAt(Point p,float y,float t,int color,int n,float spread){
 float w=.115f*(1-t)+.006f;
 for(int j=0;j<n;j++){
  float a=2*PI*j/n+.71f*y,r=spread*(.17f+t*(1.5f-.62f*t))*(j%2?.75f:1);
  float h=y+t*(1-t)*(j%2?.97f:1.86f)-.16f*t;
  part(j%3?0:4,j%3?color:0xfff5c3,p.x+sn(a)*r,h,p.z+cs(a)*r,w,w,(j%2?2.3f:1.44f)*w,.39f-t,a);
 }
}
void fork(Point a,float y,Point b,float h,int color,float w,int n,float amp){
 Point last=a;
 float ht=y;
 int tick=int(clock*26);
 for(int j=1;j<=n;j++){
  float u=float(j)/n;
  Point q=lerp(a,b,u);float z=y+u*(h-y);
  if(j<n){
   q.x+=amp*jitter(tick+j*37);
   q.z+=amp*jitter(tick+j*11);
   z+=.74f*amp*jitter(tick+j*23);
  }
  beam(last,ht,q,z,w,j%2?color:0xf1f8ff);
  ht=z;last=q;
 }
}
void volley(const Spark& f,float t,bool full){
 int k=f.kind;
 float fall=1-t,w=.091f*fall+.023f;
 Point q=f.q;
 float y=1.2f+f.y1;
 if(k<=5){
  int c=k==5?hue[4]:hue[k];
  float h=f.y0+(k==5?1.2f:k==4?2.55f:k==2?2.2f:k==3?2.48f:1.84f);
  if(k==4||k==5)fork(f.p,h,q,y,c,w,full?6:3,.227f);
  else if(k==3){
   Point last=f.p;float ht=h;
   for(int i=1;i<=4;i++){
    float u=i*.25f;Point pt=lerp(f.p,q,u);float rise=h+u*(y-h)+2.5f*u*(1-u);
    beam(last,ht,pt,rise,w*(.35f+.2f*i),i%2?0xffbb46:c);
    last=pt;ht=rise;
   }
  }else{
   beam(f.p,h,q,y,w*.79f,c);
   if(full){
    float u=.52f+.42f*t;Point pt=lerp(f.p,q,u);
    part(4,0xfffbe1,pt.x,h+u*(y-h),pt.z,.18f,.18f,.18f);
   }
  }
  float big=(k==3?.47f:.33f)*fall+.045f;
  part(4,c,q.x,y,q.z,big,big,big);
  burstAt(q,y,t,c,full?6:3,.67f);
 }else if(k==6){
  Point top={q.x+.37f,q.z+.18f};
  if(t<.76f){
   fork(top,5.54f,q,y,0xffd551,w*1.16f,full?7:4,.39f);
   if(full&&t<.5f)fork({q.x+.21f,q.z},3.5f,{q.x-1,q.z+.31f},2.52f,0x8fdbff,w*.69f,3,.18f);
  }
  part(8,0xffdc75,q.x,.179f,q.z,.43f+t*1.3f,1,.43f+t*1.3f);
  burstAt(q,y,t,0xffbf45,full?7:3,1);
 }else if(k==7||k==8){
  burstAt(q,f.y1+.81f,t,k==7?0xe5a1ff:0xff8349,full?8:4,1.1f);
 }else{
  int c=k==9?0x58ff93:hue[k-8];
  float r=.2f+t*(k==9?5:k==10?2.5f:3.64f);
  part(8,c,q.x,.16f,q.z,r,1,r);
  if(full)for(int j=0;j<8;j++){
   float a=PI*.25f*j,dx=q.x+.44f*r*sn(a),dz=q.z+.44f*r*cs(a);
   float h=.09f+(.45f+.14f*(j%2))*sn(PI*t);
   if(k==10)part(3,j%2?0xd2fcff:0x5cd9ec,dx,.16f+h*.36f,dz,.16f,h,.16f,.43f,a);
   if(k==11)part(6,j%2?0xffce51:0xff5424,dx,h,dz,.11f,h*.54f,.11f,.74f,a);
   if(k==9&&j%2)for(int n=0;n<2;n++)part(0,c,dx,.5f+t,dz,.08f,.32f,.08f,0,a,n*PI*.5f);
  }
 }
}

void draw(){
 for(int side=0;side<4;side++){
  int c=stage==1?(side%2?0x83f8ff:0xc2d3ff):stage==2?(side%2?0xc995ff:0xff7ab9):side%2?0x87cbe8:0xf0af69;
  Point entry=lanes[side][0];
  for(int f=0;f<8;f++){
   float a=PI*.25f*f;
   part(4,c,entry.x+.83f*sn(a),.24f+.13f*sn(clock*4.f+a),entry.z+.83f*cs(a),.09f,.23f,.09f);
  }
  part(8,c,entry.x,.12f,entry.z,1.57f,1,1.57f);
  part(8,c,entry.x,.15f,entry.z,1.2f+.23f*sn(clock*4),1,1.2f+.23f*sn(clock*4));
  for(int j=0;j<N;j++){
   Point a=lanes[side][j],b=lanes[side][j+1];
   float yaw=angle(b.x-a.x,b.z-a.z),d=sqrtf(dist(a,b));
   float u=sn(yaw),v=cs(yaw),cx=(a.x+b.x)*.5f,cz=(a.z+b.z)*.5f;
   // A thick continuous deck, even across the narrow gaps at a curved joint.
   part(0,0x493237,cx,-.067f,cz,1.29f,.248f,d+.06f,0,yaw);
   for(int m=-1;m<=1;m+=2){
    float px=cx+.567f*m*v,pz=cz-.567f*m*u;
    part(0,0x542f2b,px,.058f,pz,.152f,.11f,d+.04f,0,yaw);
    part(0,c,px,.118f,pz,.061f,.022f,d+.03f,0,yaw);
   }
   int segments=int(d/.49f)+1;
   for(int k=0;k<segments;k++){
    float r=(k+.5f)/segments,px=a.x+r*(b.x-a.x),pz=a.z+r*(b.z-a.z);
    bool wet=waterAt(px,pz);
    part(0,k%2?0x956152:0xb7815e,px,.057f,pz,1.05f,.043f,.957f*d/segments,0,yaw);
    if((k%3==0&&d>.96f)||(j%4==0&&k==0)){
     part(0,0x533a36,px,-.071f,pz,1.58f,.211f,.19f,0,yaw);
     for(int m=-1;m<=1;m+=2){
      float sx=px+m*.69f*v,sz=pz-m*.69f*u;
      if(wet)pier(sx,sz,.19f);
      part(2,0x573944,sx,wet?.147f:.068f,sz,.176f,wet?.38f:.148f,.176f);
      part(2,wet?0xffdb86:0xb77e44,sx,wet?.34f:.15f,sz,.195f,.063f,.195f);
     }
    }
   }
   part(2,0x714439,a.x,-.053f,a.z,1.27f,.221f,1.27f);
  }
  for(int j=0;j<9;j++){
   float pos=.5f+j*lengths[side]/9; Point p=at(pos,side),q=at(pos+.22f,side);
   float yaw=angle(q.x-p.x,q.z-p.z);
   for(int t=-1;t<=1;t+=2)
    part(0,sn(clock*4-j)> .62f?0xffffff:c,p.x+t*.12f*cs(yaw),.09f,p.z-t*.12f*sn(yaw),.078f,.015f,.41f,0,yaw-.7f*t);
  }
 }
 for(auto &a:smashes)if(a.life>.88f){
  float t=(1.32f-a.life)/.44f;
  if(t<.65f){
   float radius=.15f+1.21f*t;
   for(int j=0;j<8;j++){
    float alpha=j*PI*.25f;
    float dx=cs(a.yaw)*sn(alpha),dz=-sn(a.yaw)*sn(alpha);
    float size=.09f*(1-t)+.005f;
    part(0,j%2?0xffc440:0xffffd8,a.p.x+dx*radius,a.y+cs(alpha)*radius,a.p.z+dz*radius,size,.72f*(1-t),size,0,a.yaw,-alpha);
   }
  }
  for(int j=0;j<9;j++){
   float b=j*2.39996f,r=.14f+.96f*t,w=.13f*(1-t)+.004f;
   part(4,j%2?0xffcf65:0xff8452,a.p.x+r*sn(b),a.y+.71f*sn(2*b)*t,a.p.z+r*cs(b),w,w*1.64f,w);
  }
 }
 drawPieces();
 for(int j=0;j<8;j++)model(j);
 for(auto&e:mob)if(e.hp>0){
  float x=e.p.x,z=e.p.z,y=2.54f*nightcast::scale(e.kind);
  y+=alt38(e);
  float wind=maxf(0,1-(lengths[e.side]-e.prog)/1.18f);
  float t=e.pose==3?e.alt/battlement:e.duration?minf(1,e.age/e.duration):0;
  int shown=e.pose;
  if(e.duel==1||e.duel==-1)t=minf(1,e.age/.418f);
  if(e.duel==-1&&e.bruise>0){shown=7;t=1-e.bruise/.255f;}
  if((e.duel==2||e.duel==-2)&&e.age>.267f){shown=4;t=minf(1,(e.age-.267f)/.418f);}
  if(shown==7)t=e.bruise>0?1-e.bruise/.255f:0.f;
  if(e.seat39){
   float cycle=e.age*1.14f;cycle-=int(cycle);
   if(e.climb7){shown=e.climb7==1?9:1;t=e.phase/(2*PI);t-=int(t);}
   else if(e.duration-e.age<.31f||e.bruise>0){shown=7;t=e.bruise>0?1-e.bruise/.255f:1-(e.duration-e.age)/.31f;}
   else if(e.seat39==1){shown=e.clutch>0?4:5;t=e.clutch>0?1-e.clutch/.38f:.46f+.12f*sn(e.phase);}
   else{shown=cycle<.53f?4:1;t=cycle<.53f?cycle/.53f:(cycle-.53f)/.47f;}
  }
  if(e.siege){shown=e.siege==1?9:8;t=siegePose(e);}
  float feet=alt38(e);
#ifdef MELT38
  int start=::count;
#endif
  stunt(e.kind,x,z,e.yaw+e.lift38*10,e.phase,e.stop||e.pose||e.siege||held38(e)?0:1,e.hit/.22f,0,feet,shown,e.damage,t);
#ifdef MELT38
  if(e.melt38>0){
   float squash=maxf(.012f,minf(1,e.melt38));
   for(int i=start;i < ::count;i++){
    float *m=::pool[i].m;
    m[1]*=squash;m[5]*=squash;m[9]*=squash;m[13]=feet+(m[13]-feet)*squash;
   }
   continue;
  }
#endif
  if(e.bruise>0||e.clutch>0||e.stagger>0){
   float life=maxf(e.bruise/.255f,maxf(e.clutch/.38f,e.stagger/.215f));
   for(int i=0;i<3;i++){
    float a=i*2.0944f+clock*13.f,r=.62f-.18f*life;
    part(4,i?0xffbe40:0xfff6a6,x+sn(a)*r,y-.1f+.14f*sn(2*a),z+cs(a)*r,.12f*life,.18f*life,.12f*life);
   }
  }
  if(e.pose==6){float r=.7f+9*t;part(8,0xff6353,x,.21f,z,r,1,r);}
  if(e.rage)part(8,0xff9644,x,.17f,z,1.71f,1,1.71f);
  if(wind>0)part(8,0xff6942,x,.16f,z,1.4f+wind,1,1.4f+wind);
  if(e.hit||e.kind==6||e.hp<e.life*.85f){
   float r=e.hp/e.life;
   part(0,0x15182e,x,y,z,1.18f,.11f,.1f);
   part(0,0xff6d5b,x-.54f*(1-r),y+.033f,z+.046f,1.08f*r,.078f,.081f);
  }
  if(e.slow||e.stop)part(8,e.stop?0xffe678:0x4ef4ff,x,.14f,z,1.48f,1,1.48f);
 }
 drawSiege();
 int detail=16;
 for(auto&f:flashes)if(f.ttl>0){
  float t=1-f.ttl/(f.kind>=6?.35f:.2f);
  volley(f,t,detail-->0);
 }
}
}


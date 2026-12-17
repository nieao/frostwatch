constexpr float PI=3.14159265f;
extern "C" __attribute__((import_module("env"),import_name("sine"))) float sine(float);
extern "C" __attribute__((import_module("env"),import_name("cosine"))) float cosine(float);
inline float sn(float a){return sine(a);}
inline float cs(float a){return cosine(a);}
inline float sqrtf(float a){return __builtin_sqrtf(a);}
extern "C" void* memset(void* p,int v,unsigned long n){auto q=(volatile unsigned char*)p;while(n--)*q++=v;return p;}
extern "C" void* memcpy(void* p,const void* s,unsigned long n){auto q=(volatile unsigned char*)p;auto a=(const unsigned char*)s;while(n--)*q++=*a++;return p;}
struct Instance{float shape,color,m[16];};
Instance pool[10000];
int count,over;
void part(int shape,int rgb,float x,float y,float z,float sx,float sy,float sz,float rx=0,float ry=0,float rz=0){
 if(count>=10000||shape<0||shape>8){over++;return;}
 float a=rx?cs(rx):1,b=rx?sn(rx):0,c=ry?cs(ry):1,d=ry?sn(ry):0,e=rz?cs(rz):1,f=rz?sn(rz):0;
 pool[count++]={float(shape),float(rgb),{(c*e+d*b*f)*sx,a*f*sx,(c*b*f-d*e)*sx,0,(d*b*e-c*f)*sy,a*e*sy,(d*f+c*b*e)*sy,0,a*d*sz,-b*sz,a*c*sz,0,x,y,z,1}};
}
#define actor rigActor
#include "actors.h"
#undef actor
#include "parade.h"
void actor(int k,float x,float z,float yaw,float phase,float walk,float hit,float action,float y){
 part(5,0x100822,x,.082,z,1.42,.01,1.04);
 if(!k)part(8,0xffde78,x,.092,z,1.54,1,1.54);
 rigActor(k,x,z,yaw,phase,walk,hit,action,y);
}
#include "park.h"
#include "detail.h"
float clockV;
void device(int id,float x,float z,float cooldown,float pulse){
 int c=cooldown>0?0x697191:id<2?0x63ffbf:0x70ddff;
 part(2,0x252541,x,.04,z,1.5,.12,1.5);
 part(8,c,x,.115,z,1.42,1,1.42);
 float y=.72+.1*sn(clockV*3+id);
 for(int i=0;i<8;i++){
 float a=PI*.25*i+clockV*.4;
 part(0,0xe8ad57,x+.6*cs(a),.15,z+.6*sn(a),.13,.1,.13,0,-a);
 }
 if(cooldown<=0){
 if(id<2){for(int i=0;i<2;i++)part(0,c,x,y,z,.22,.83,.21,0,clockV,i*PI/2);}
 else for(int i=0;i<3;i++)part(0,c,x,y,z,.11,1,.13,0,clockV,PI*i/3);
 part(4,c,x,y,z,.33,.33,.33);
 }else part(2,c,x,.12,z,1.2f-.09f*cooldown,.08,1.2f-.09f*cooldown);
 if(pulse>0)part(8,c,x,.17,z,1+3*pulse,1,1+3*pulse);
}
void fx(int type,float x,float z,float t){
 int col[]={0xffc858,0xffe999,0xff7a48,0x64ffc7,0x83ebff,0xff5247,0xc793ff};
 int c=col[type],n=type==1?36:12;
 float r=(type==1?5:type==4?7:1.6f)*t*(2-t),h=.08f+2.7f*t*(1-t);
 if(type!=0&&type!=6)part(8,c,x,.16,z,2*r+.01,1,2*r+.01);
 for(int i=0;i<n;i++){
 float a=i*PI*2/n,s=.15f*(1-t)+.01f;
 part(i%3?0:4,c,x+r*cs(a),h*(1+i%4*.6f),z+r*sn(a),s,s*2,s,0,-a,6*t);
 }
}
#include "game.h"
#include "train.h"
#define STAGE_TACTICS
namespace td { void stageTick(float); }
#define GUARD37
#define MELT38
#include "tower.h"
#include "divine38.h"
#include "guard37.h"
#include "deployments.h"
#include "tactics.h"
#include "rampart.h"
void bells(){
 for(int i=-1;i<=1;i+=2){
  float x=i*2.76f,z=-6.56f,y=2.04f,a=siege::bell>6?sn((8-siege::bell)*14)*.4f:0;
  int c=siege::bell?0x736782:0xf7b34e;
  part(0,0x7c4750,x,2.57f,z,.12f,.11f,1.04f);
  part(1,c,x,y+.13f,z,.62f,.66f,.62f,0,0,a);
  part(7,c,x+.13f*sn(a),y-.12f,z,.86f,.43f,.86f,0,0,a);
  part(2,c,x+.29f*sn(a),y-.31f,z,.94f,.09f,.94f,0,0,a);
  part(4,0xffed92,x+.55f*sn(a),y-.44f,z,.17f,.21f,.17f);
  part(8,c,x,.095f,z,2.3f,1,2.3f);
 }
}
float turn=0,pose=0;
float enemyList[1+36*5];

extern "C" {
void roundSeed(unsigned value){td::seed(value);}
void rail(float time){
 for(int i=0;i<4;i++){
  float *p=td::ui+88+4*i;trainPoint(time,i,p[0],p[1],p[2],p[3]);
 }
}
// Work crews restore at most four points per match. No credit on a failed call.
int repairGate(){
 using namespace td;
 if(state!=0||hp<=0||hp>=20||ui[141]>=2||ui[142]==wave||selected>=0)return 0;
 int amount=hp==19?1:2;
 if(gold<22*amount)return 0;
 gold-=22*amount;hp+=amount;ui[141]++;ui[142]=wave;ui[143]+=amount;
 refresh();return amount;
}
void level(int k){td::level(k);td::guardReset();td::resetDivine();for(int j=0;j<8;j++)td::origin37[j]=td::pads[j];td::ui[141]=td::ui[142]=td::ui[143]=0;td::ui[87]=0;td::patrol={};td::patrolStats();shot(0);}
int site(int i,float x,float z){
 using namespace td;
 if(i<0||i>=8||state>=2||(state&&towers[i].kind))return 0;
 if(!(x>=-11&&x<=11&&z>=-11&&z<=11))return 0;
 if(x>-6.15f&&x<6.15f&&z>-5.35f&&z<5.35f)return 0;
 for(int j=0;j<8;j++)if(i!=j&&towers[j].kind){
  float dx=x-pads[j].x,dz=z-pads[j].z;
  if(dx*dx+dz*dz<1.45f*1.45f)return 0;
 }
 padHeight[i]=0;pads[i]={x,z};selected=i;refresh();return 1;
}
void swarm38(int k){level(k);td::horde38(k);td::patrolStats();shot(0);}
void garrison40(){if(td::state==0&&!td::ui[153])td::initial40();}
float* enemyData(){
 int n=0;
 for(auto &e:td::mob)if(e.hp>0){
  int i=1+n*4;enemyList[i]=e.p.x;enemyList[i+1]=e.p.z;enemyList[i+2]=e.kind;enemyList[i+3]=e.hp/e.life;enemyList[145+n]=td::alt38(e)+1.65f*td::size(e.kind);n++;
 }
 enemyList[0]=n;return enemyList;
}
void defenseStart(){level(0);}
void defenseStep(float dt,int cmd){int was=td::state;
 int sell=(cmd==33&&td::selected>=0&&td::padHeight[td::selected]>0)?td::selected:-1;
 td::divineStep(dt);td::step(dt,cmd);
 if(sell>=0&&!td::towers[sell].kind){td::pads[sell]=td::origin37[sell];td::refresh();}
 td::ui[87]=td::clock;
 if(was==1&&td::state!=1){td::finishStage();td::refresh();}
 td::patrolStats();shot(0);}
float* defenseData(){return td::ui;}
void view(float a,float p){turn=a;pose=p;}
Instance* data(){return pool;}
float* stats(){return hud;}
int overflow(){return over;}
int build(){count=0;park();ornament();return count;}
float* heroDeaths(){return siege::falls41;}
void start(){reset();}
void tick(float dt,float x,float z,int b){step(dt,x,z,b);}
int take(float x,float z){return grab(x,z);}
void moveTo(float x,float z){drag(x,z);}
void toss(float x,float z){fling(x,z);}
int frame(float time,int menu){
 count=0;clockV=time;
 if(menu==2){td::draw();td::stageDraw();walkways37();td::guardDraw();}
 else if(menu>=10){
   int k=menu-10;
   float cycle=time*1.35f;cycle-=int(cycle);
   part(2,0x24253c,1.25f,.06f,3,2.9f,.12f,2.9f);
   part(8,0xffbc4d,1.25f,.135f,3,2.76f,1,2.76f);
   actor(k,1.25f,3,turn,time*(pose==1?8:2.4f),pose==1?1:0,pose==3?sn(PI*cycle):0,pose==2?cycle:0,.13f);
 }else if(menu){
 actor(0,1.25,3,-.38,time*2,.0,0,0,0);
 for(int i=0;i<10;i++)actor(1+i%6,1.2f+cs(i*2.4f)*(2.4+i*.46f),1.5f-i*.49f,.4*sn(i),time*2+i,.32,0,0,0);
 }else {drawGame();bells();}
 if(menu==2&&td::stage){
  for(int j=0;j<140;j++){
   float f=sn(j*43.87f),v=time*(td::stage==1?.142f:.225f)+j*.617f;
   v-=int(v);
   float x=sn(413.f*j)*12+sn(f*6+v*9)*.4f,z=cs(26.12f*j)*11;
   float y=(td::stage==1?1-v:v)*8;
   float d=.058f*sn(v*PI)+.008f;
   part(4,td::stage==1?0xd5faff:0xff72ce,x,y,z,d,d,d);
  }
 }
 for(int i=0;i<88;i++){
 float a=i*73.6f+time*.08f,s=.014f+.023f*(1+sn(i+time*2));
 part(4,i%3?0xffcc64:0x73fffd,10*cs(a),1.8+1.65*sn(31*i+time*.48),8*sn(a*2),s,s,s);
 }
 return count;
}
}



#include "trinkets.h"

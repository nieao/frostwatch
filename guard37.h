#pragma once
namespace td {
struct Keeper {
 int kind,mode,target,side;
 Point home,p,impact;
 float h,hp,yaw,phase,cd,hurt,hit,bite,impactY;
 bool inside;
};
Keeper watch[8];
constexpr float vitality[]={0,203,294,125}, stride37[]={0,4.18f,3.78f,5.94f};
constexpr int fees37[]={0,70,95,80}, colours37[]={0,0x3cd4dd,0xffb345,0xef92d6};
void roster(){
 int alive=0,busy=0;
 for(int i=0;i<8;i++){
  Keeper &a=watch[i];float *r=ui+160+12*i;
  if(a.kind){alive++;busy+=a.mode==1||a.mode==2;}
  r[0]=a.kind;r[1]=a.p.x;r[2]=a.p.z;r[3]=a.h;r[4]=a.hp;r[5]=vitality[a.kind];
  r[6]=a.home.x;r[7]=a.home.z;r[8]=a.mode;r[9]=a.cd;r[10]=a.hit;r[11]=a.kind?a.target:-1;
 }
 ui[152]=alive;ui[159]=busy;
}
float bound37(float,float);
#include "squad41.h"
void guardReset(){
 resetSquad41();
 for(auto&a:watch)a={};
 for(int i=152;i<256;i++)ui[i]=0;
 roster();
}
bool court37(Point p){return __builtin_fabsf(p.x)<wallX&&__builtin_fabsf(p.z)<wallZ;}
int recruit(int kind,float x,float z,float h){
 if(kind<1||kind>3||!(x>=-12&&x<=12&&z>=-12&&z<=12)||(h!=0&&h!=1.8f&&h!=2.52f&&!(h>3&&h<10)))return -1;
 if(state>=2)return -2;
 if(ui[152]>=8)return -3;
 if(gold<fees37[kind])return -4;
 Point p={x,z};
 for(auto&a:watch)if(a.kind&&a.h==h&&(dist(a.home,p)<.81f||dist(a.p,p)<.64f))return -5;
 for(auto&a:watch)if(!a.kind){
  a={};a.kind=kind;a.home=a.p=p;a.hp=vitality[kind];a.target=-1;a.h=h;a.inside=court37(p);
  a.side=__builtin_fabsf(x)/wallX>__builtin_fabsf(z)/wallZ?(x>0?1:3):(z>0?0:2);
  a.yaw=angle(x,z);a.phase=ui[153]*2.4f;
  gold-=fees37[kind];ui[153]++;roster();refresh();return 1;
 }
 return -3;
}
float bound37(float x,float lim){return maxf(-lim,minf(lim,x));}
void march37(Keeper&a,Point q,float dt){
 if(a.h>3)return;
 if(a.h>2){
  if(a.side%2){q.x=a.home.x;q.z=maxf(.76f,minf(1.02f,q.z));}
  else {q.z=a.home.z;q.x=bound37(q.x,a.side==0?1.85f:.25f);}
 }else if(a.h){
  if(a.side%2){q.x=a.home.x;q.z=bound37(q.z,maxf(wallZ-.3f,__builtin_fabsf(a.home.z)));}
  else {q.z=a.home.z;q.x=bound37(q.x,maxf(wallX-.3f,__builtin_fabsf(a.home.x)));}
 }else if(a.inside){
  if(a.side%2){q.x=a.home.x;q.z=maxf(-.45f,minf(1.16f,q.z));}
  else{
   q.z=a.home.z;q.x=bound37(q.x,a.side==0?2.03f:2.68f);
   if(a.side==2&&a.home.z> -3.55f)q.x=a.home.x<=-2.46f?minf(-2.46f,q.x):maxf(-.68f,q.x);
  }
 }else{
  // Stay in the half-plane containing the original post.
  float d=normal(a.home,a.side),limit=minf(d,radius(a.side)+.52f);
  if(normal(q,a.side)<limit)q=rotate({normal(q,(a.side+1)%4),limit},a.side);
 }
 float len=sqrtf(dist(a.p,q));
 if(len<.001f)return;
 float step=minf(stride37[a.kind]*dt,len);
 Point p=lerp(a.p,q,step/len);
 for(auto&o:watch)if(&o!=&a&&o.kind&&o.h==a.h&&dist(p,o.p)<.56f&&dist(p,o.p)<dist(a.p,o.p))return;
 for(int i=0;i<8;i++)if(towers[i].kind&&a.h==padHeight[i]&&dist(p,pads[i])<.86f&&dist(a.p,pads[i])>dist(p,pads[i]))return;
 a.phase+=step*4.6f;a.p=p;
}
void guardStep(float dt){
 advanceSquad41(dt);
 if(dt<=0||state>=2||ui[152]==0)return;
 for(auto&a:watch)if(a.kind){
  int k=a.kind;
  a.cd=maxf(0,a.cd-dt);a.hit=maxf(0,a.hit-dt);a.hurt=maxf(0,a.hurt-dt);a.bite=maxf(0,a.bite-dt);
  int target=-1;float best=100,reach37=(k==3?3.9f:k==2?1.52f:1.27f)+(a.h?.5f:0);
  float zone=k==3?6.5f:4.9f;
  if(a.h>3)reach37=zone;
  else reach37*=1.30f;
  if(state==1)for(int i=0;i<36;i++){
   Enemy&e=mob[i];
   if(e.hp<=0||e.pose==1||dist(e.p,a.home)>zone*zone)continue;
   if(!a.h&&a.inside!=court37(e.p))continue;
   const float rise=alt38(e);
   if(rise>a.h+(k==3?4.6f:1.75f))continue;
   if(a.inside&&a.h!=1.8f&&a.h<3){
    // Don't chase targets on the opposite side through the keep.
    if(normal(e.p,a.side)<1.9f&&!(e.side==a.side&&e.siege))continue;
    if(k!=3){
     Point closest=a.p;
     if(a.side%2)closest.z=maxf(a.h?.76f:-.45f,minf(a.h?1.02f:1.16f,e.p.z));
     else closest.x=bound37(e.p.x,a.side==0?(a.h?1.85f:2.03f):(a.h?.25f:2.68f));
     if(dist(closest,e.p)>reach37*reach37)continue;
    }
   }
   float score=dist(e.p,a.p)-(a.target==i?.48f:0)-(e.flags&Inside?1.2f:0);
   if(e.siege&&(a.inside||dist(e.p,a.p)<=reach37*reach37))score-=e.siege==2?50.f:32.f;
   if(score<best){best=score;target=i;}
  }
  bool ready=a.mode==2&&target==a.target;
  a.target=target;
  Point q=target<0?a.home:mob[target].p;
  float d=sqrtf(dist(a.p,q));
  if(target<0){
   a.mode=d>.025f?3:0;
   if(!state)a.hp=minf(vitality[k],a.hp+dt*5.6f);
  }else a.mode=d>reach37?1:2;
  float yaw=a.mode?angle(q.x-a.p.x,q.z-a.p.z):angle(a.home.x,a.home.z);
  float delta=yaw-a.yaw;
  if(delta>PI)delta-=2*PI;if(delta< -PI)delta+=2*PI;
  a.yaw+=bound37(delta,dt*10);
  if(a.yaw>PI)a.yaw-=2*PI;if(a.yaw< -PI)a.yaw+=2*PI;
  if(a.mode==1||a.mode==3)march37(a,q,dt);
  if(a.mode!=2)continue;
  Enemy&e=mob[target];
  if(!ready)a.cd=maxf(a.cd,.13f);
  // Yield space to a closing walker so faces stay apart while trading hits.
  if(!a.h&&alt38(e)<.35f&&d<.91f&&d>.002f){
   Point away={(a.p.x-q.x)/d,(a.p.z-q.z)/d};
   march37(a,{q.x+.96f*away.x,q.z+.96f*away.z},dt);
  }
  if(d<1.42f&&alt38(e)+1.12f>=a.h&&!a.hurt&&!e.stop&&!held38(e)){
   float take=(e.kind==6?38.f:e.kind==2?22.f:14.f)*(k==1?.65f:1.f);
   ui[155]+=minf(take,a.hp);a.hp-=take;a.hurt=.88f;a.hit=.21f;
   if(a.hp<=0){spark(a.p,a.p,7,0,a.h);ui[156]++;a={};continue;}
  }
  if(a.cd>0||__builtin_fabsf(delta)>.55f)continue;
  float old=e.hp;
  a.cd=k==3?.56f:k==2?1.02f:.75f;a.bite=.26f;
  a.impact=e.p;a.impactY=alt38(e)+.92f*size(e.kind);
  damage(e,k==3?14.f:k==2?43.f:24.f,5);
  ui[157]++;ui[158]+=minf(old,old-e.hp);
  if(e.hp<=0){ui[154]++;a.target=-1;}
  else if(k!=3)e.stop=maxf(e.stop,(k==1?.35f:.22f)*(e.kind==6?.45f:1.f));
  if(k==2)for(auto&o:mob)if(&o!=&e&&o.hp>0&&o.pose!=1&&dist(o.p,e.p)<1.65f&&__builtin_fabsf(alt38(o)-alt38(e))<1.f&& (a.h||a.inside==court37(o.p))){
   ui[158]+=minf(o.hp,14);damage(o,14,5);if(o.hp>0)o.stop=maxf(o.stop,.13f);ui[157]++;if(o.hp<=0)ui[154]++;
  }
 }
 roster();
}
void guardDraw(){
 drawSquad41();
 for(auto&a:watch)if(a.kind){
  int k=a.kind,accent=colours37[k],fur=k==1?0xffbd87:k==2?0xb96942:0xffeddb;
  const int ink=0x302438,gold37=0xffce64,cream=0xffe7b0,coat=k==1?0x23679e:k==2?0xa43b37:0x7252ad;
  float u=sn(a.yaw),v=cs(a.yaw),size=k==2?1.12f:k==3?.86f:1.f;
  bool run=a.mode==1||a.mode==3;
  float stride=run?sn(a.phase):0,bob=run?.094f*__builtin_fabsf(stride):.018f*sn(clock*3+a.phase);
  float load=a.mode==2?maxf(0,1-a.cd/.13f):0;
  float thrust=maxf(sn(.5f*PI*load),sn(.5f*PI*a.bite/.26f)),hurt=a.hit/.21f;
  float y=a.h+(a.h?.01f:.092f),cy=.78f+bob-.08f*hurt,hy=cy+.56f,f=.16f*thrust-.09f*hurt;
  auto piece=[&](int sh,int c,float x,float h,float z,float w,float b,float d,float pitch=0,float roll=0){
   part(sh,c,a.p.x+size*(x*v+z*u),y+h*size,a.p.z+size*(z*v-x*u),w*size,b*size,d*size,pitch,a.yaw,roll);
  };
  if(!a.h&&!a.inside&&waterAt(a.p.x,a.p.z))piece(2,0x845734,0,-.088f,0,1.15f,.17f,1.15f);
  piece(8,accent,0,.018f,0,1.16f,1,1.16f);
  piece(7,hurt>.65f?0xffffff:coat,0,cy,f,.79f,.74f,.62f,.13f*thrust);
  piece(0,coat,0,cy,-.315f,.69f,.83f,.08f,.13f+.15f*stride);
  piece(2,accent,0,cy+.28f,f,.79f,.151f,.67f);
  piece(0,gold37,0,cy+.217f,f+.325f,.157f,.157f,.07f,0,.785f);
  piece(1,fur,0,hy,f,.798f,.72f,.73f);
  for(int sign=-1;sign<=1;sign+=2){
   float walk=sign*stride,arm=k==3?.54f+.61f*thrust:k==1&&sign<0?.92f+.43f*thrust:.38f+thrust*1.14f-walk*.48f;
   piece(0,ink,sign*.162f,.339f+bob*.38f,walk*.113f,.205f,.423f,.228f,-walk*.61f);
   piece(4,ink,sign*.173f,.128f+.103f*maxf(0,walk),walk*.259f+.052f,.295f,.246f,.389f);
   piece(0,coat,sign*.383f,cy+.11f-.205f*cs(arm),f+.205f*sn(arm),.232f,.417f,.234f,-arm);
   piece(4,fur,sign*.398f,cy+.11f-.404f*cs(arm),f+.404f*sn(arm),.285f,.257f,.28f);
   piece(4,ink,sign*.145f,hy+.033f,f+.332f,.086f,.122f,.076f);
   piece(4,cream,sign*.145f+.013f,hy+.063f,f+.364f,.029f,.036f,.029f);
   if(k!=1){
    float ear=k==3?.742f:.32f;
    piece(4,fur,sign*.258f,hy+ear*.71f,f-.036f,.273f,ear,.215f,-.16f-bob,-sign*.253f);
    piece(4,k==3?0xff92ae:0x673934,sign*.266f,hy+ear*.73f,f+.03f,.152f,ear*.69f,.13f,-.16f-bob,-sign*.253f);
   }
  }
  if(k==1){
   piece(1,coat,0,hy+.238f,f,.913f,.448f,.836f);
   piece(2,gold37,0,hy+.148f,f,.937f,.081f,.86f);
   piece(4,accent,0,hy+.466f,f-.103f,.168f,.237f,.546f,.16f);
   float z=f+.44f+.26f*thrust;
   piece(0,gold37,-.35f,cy,z,.64f,.797f,.125f);
   piece(0,coat,-.35f,cy,z+.06f,.549f,.70f,.076f);
   piece(0,accent,-.35f,cy,z+.115f,.26f,.26f,.067f,0,.785f);
  }else{
   piece(4,cream,0,hy-.107f,f+.344f,.35f,.229f,.196f);
   piece(4,ink,0,hy-.047f,f+.432f,.122f,.086f,.086f);
  }
  if(a.bite>0){
   float fade=a.bite/.26f;
   if(k==3||a.h>3)beam({a.p.x+.28f*u,a.p.z+.28f*v},y+cy*size,a.impact,a.impactY,.113f*fade,accent);
   if(k==2)part(8,gold37,a.impact.x,a.impactY-.665f,a.impact.z,2.5f-2*fade,1,2.5f-2*fade);
   part(4,accent,a.impact.x,a.impactY,a.impact.z,.47f*fade,.72f*fade,.47f*fade,0,0,.54f);
  }
  if(a.hp<vitality[k]){
   float ratio=a.hp/vitality[k],top=y+(k==3?2.385f:2.117f)*size;
   part(0,ink,a.p.x,top,a.p.z,1.01f,.116f,.092f);
   part(0,ratio<.3f?0xff805c:0x59ffb6,a.p.x-.47f*(1-ratio),top+.019f,a.p.z+.025f,.94f*ratio,.078f,.089f);
  }
 }
}
}


#pragma once
// Fixed-step park marshal. An express wave trades time for coins.
// UI 120 cooldown,121 sector,122 duration,123 stops,124 express,
// 125 express clears,126 income,127 number held this deployment.
namespace td {
struct Patrol {
 int sector=-1;
 float cooldown=0,ttl=0;
 unsigned held[3]={};
 int catches=0,clears=0,income=0;
 bool express=false;
 Point post{};
} patrol;
void patrolStats(){
 auto &p=patrol;ui[120]=p.cooldown;ui[121]=p.sector;ui[122]=p.ttl;
 ui[123]=p.catches;ui[124]=p.express;ui[125]=p.clears;ui[126]=p.income;
 ui[127]=0;for(auto id:p.held)if(id)ui[127]++;
}
void stageTick(float dt){
 auto &p=patrol;
 if(p.express&&spawn>0)spawn-=dt*.65f;
 p.cooldown=maxf(0,p.cooldown-dt);
 if(p.ttl<=0)return;
 p.ttl=maxf(0,p.ttl-dt);
 if(!p.ttl){p.sector=-1;for(auto &v:p.held)v=0;return;}
 // Up to three individual ground opponents per call. A boss breaks through faster.
 if(p.ttl<.33f)return;
 for(auto &e:mob){
  if(e.hp<=0||e.pose||e.stop||e.boost||e.flags&Inside||e.side!=p.sector||dist(e.p,p.post)>3.32f)continue;
  bool seen=false;int slot=-1;
  for(int i=0;i<3;++i){if(p.held[i]==(e.id|1u))seen=true;if(!p.held[i])slot=i;}
  if(seen||slot<0)continue;
  p.held[slot]=e.id|1u;p.catches++;
  e.stop=minf(p.ttl,e.kind==6?.62f:2.1f);
  e.yaw=angle(p.post.x-e.p.x,p.post.z-e.p.z);
  spark(e.p,e.p,9);
 }
}
void stageDraw(){
 auto &p=patrol;if(!p.ttl)return;
 float x=p.post.x,z=p.post.z,t=clock*4,phase=minf(1,minf((7-p.ttl)*4,p.ttl*3));
 float a=p.sector*PI*.5f,hop=(1-phase)*1.8f;
 part(8,0x5effdb,x,.16f,z,3.62f,1,3.62f);
 for(int j=0;j<10;j++){
  float k=.62832f*j+.32f*t;
  part(4,0xffdf77,x+1.81f*sn(k),.21f+.08f*cs(k*3),z+1.81f*cs(k),.125f,.19f,.125f);
 }
 for(int k=-1;k<=1;k+=2){
  float dx=x+cs(a)*k*.85f,dz=z-sn(a)*k*.85f;
  part(5,0x181934,dx,.1f,dz,1.1f,1,1.1f);
  rigActor(0,dx,dz,a-k*.24f,t+k,.18f,0,maxf(0,sn(t+k)),hop);
 }
}
void finishStage(){
 auto &p=patrol;
 if(p.express&&state!=3){p.clears++;p.income+=32;gold+=32;}
 p.express=false;p.sector=-1;p.ttl=0;for(auto &v:p.held)v=0;
}
}
extern "C" int rally(int side){
 using namespace td;
 if(state!=1||side<0||side>=4||patrol.cooldown>0||ui[70+side]<=0)return 0;
 patrol.ttl=7;patrol.cooldown=15;patrol.sector=side;
 patrol.post=rotate({0,radius(side)+1.69f},side);
 patrolStats();return 1;
}
extern "C" int expressWave(){
 if(td::state!=0)return 0;
 td::step(0,1);td::patrol.express=true;td::patrolStats();return 1;
}
extern "C" void shot(unsigned focus){td::director(td::ui+112,focus);}

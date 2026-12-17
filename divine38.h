#pragma once
namespace td {
constexpr float radius38[]={0,4.3f,4.7f,4.5f,3.5f,4.4f,bombRadius41};
constexpr float reuse38[]={0,5,6,5.5f,8,7,bombReuse41};
float targets38[1+36*11];
void resetDivine(){for(int i=264;i<275;i++)ui[i]=0;}
int punish(int k,Point p,float hit=0){
 if(k<1||k>6||state!=1||!(dist(p,{0,0})<=400))return -1;
 if(k==6){int n=castBomb41(p);if(n>0)fire41=hit;return n;}
 if(ui[264+k]>0)return -1;
 int n=0;
 for(auto &e:mob)if(e.hp>0&&dist(e.p,p)<=radius38[k]*radius38[k]){
  n++;
  bool boss=e.kind==6;
  float base=52+10*wave;
  if(k==1){
   float mult=e.lift38>0?2.5f:e.ice38>0?2:e.siege?1.4f:1;
   spark(e.p,e.p,6,0,alt38(e));damage(e,base*mult,0);
  }else if(k==2){
   e.lift38=boss?.65f:2;
   damage(e,base*(e.fire38>0?1.3f:.36f),5);
  }else if(k==3){
   bool frozen=e.ice38>0;e.ice38=0;e.fire38=3;
   damage(e,base*(frozen?1.65f:.22f),3);
  }else if(k==4){
   e.melt38=1;
  }else{
   e.fire38=0;e.ice38=3.6f;
  }
  if(hit>0&&e.hp>0)damage(e,hit,3);
 }
 if(n){ui[264+k]=reuse38[k];ui[270]+=n;ui[271]++;}
 return n;
}
void divineStep(float dt){
 if(state!=1||dt<=0)return;
 dt=minf(.25f,dt)*speed;
 for(int i=265;i<=269;i++){ui[i]=maxf(0,ui[i]-dt);if(ui[i]<.0001f)ui[i]=0;}
 for(auto &e:mob)if(e.hp>0){
  bool boss=e.kind==6;
  if(e.lift38>0){
   e.lift38=maxf(0,e.lift38-dt);
   if(!e.lift38)damage(e,28+wave*5,5);
  }
  if(e.fire38>0){
   float d=minf(dt,e.fire38);e.fire38-=d;
   damage(e,d*(21+5*wave)*(e.lift38>0?2:1),5);
  }
  if(e.ice38>0){
   e.ice38=maxf(0,e.ice38-dt);
   if(!e.ice38)damage(e,boss?e.life*.28f:e.hp+1,5);
  }
  if(e.melt38>0){
   float d=minf(dt,e.melt38);e.melt38-=d;
   damage(e,boss?e.life*.35f*d:e.melt38?e.life*d*.55f:e.hp+1,5);
  }
 }
}
}
extern "C" {
int cardCast(int k,float x,float z,float hit){int n=td::punish(k,{x,z},hit>=0&&hit<=30?hit:0);td::refresh();return n;}
int cast38(int k,float x,float z){int n=td::punish(k,{x,z});td::refresh();return n;}
float* status38(){
 int n=0;float *v=td::targets38;
 for(auto &e:td::mob)if(e.hp>0){
  int i=1+11*n++;v[i+9]=float(e.siege);v[i+10]=float(e.side);v[i]=float(e.id);v[i+1]=e.p.x;v[i+2]=td::alt38(e);v[i+3]=e.p.z;
  v[i+4]=e.ice38;v[i+5]=e.fire38;v[i+6]=e.lift38;v[i+7]=e.kind;v[i+8]=e.melt38;
 }
 v[0]=n;return v;
}
}

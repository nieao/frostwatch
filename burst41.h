#pragma once
// Included in td. Header at 0; 64 records of 8 floats; suffix metrics
// 513..515 are detonations, last hit count, and kills due to splash.
float obituary41[516];
int nextMode41=0;
extern "C" float *deaths41(){return obituary41;}
extern "C" int difficulty41(int mode){
 if(mode!=0&&mode!=1)return -1;
 return nextMode41=mode; // Applied by level() only. No mid-wave HP changes.
}
constexpr float bombRadius41=4.15f,bombDelay41=.85f,bombReuse41=9.f;
struct Echo41{Point p;float height;int depth;unsigned due;};
Echo41 echoes41[64];
unsigned begin41,end41,frame41;
int fuse41;float fire41;
void reset41(){
 begin41=end41=frame41=0;fuse41=0;
 for(float &n:obituary41)n=0;
 ui[275]=float(nextMode41);
 for(int i=276;i<=279;i++)ui[i]=0;
}
float body41(const Enemy &e){
 const float scale=e.kind==2?1.17f:e.kind==3?.86f:e.kind==4?1.04f:e.kind==6?1.48f:1.f;
 return alt38(e)+.94f*scale*(e.melt38>0?e.melt38:1.f);
}
void record41(const Enemy &e,int source){
 int depth=source==71?1:source==72?2:0;
 int slot=int(obituary41[0]++)%64;
 float *v=obituary41+1+slot*8;
 v[0]=float(e.id&0xffffffu);v[1]=e.kind;v[2]=e.p.x;v[3]=body41(e);v[4]=e.p.z;
 v[5]=float(hash(e.id^runSeed^0xb125419u)%5);v[6]=clock;v[7]=depth?1.f:0.f;
 if(depth)obituary41[515]++;
 // No recursion: a direct kill can reach two neighbours. Each of those
 // can reach exactly one further neighbour. All remain separate kills.
 if(depth<2&&end41-begin41<64){
  echoes41[end41++%64]={e.p,v[3],depth,frame41+6};
 }
}
void damage(Enemy &,float,int);
void splash41(){
 while(begin41!=end41&&echoes41[begin41%64].due<=frame41){
  Echo41 echo=echoes41[begin41++%64];
  const float reach=echo.depth?1.35f:1.78f;
  for(int i=0;i<(echo.depth?1:2);i++){
   Enemy *near=nullptr;
   float best=reach*reach;
   for(auto &e:mob)if(e.hp>0&&e.splashAt41<=frame41){
    float dy=body41(e)-echo.height;
    float d=dist(echo.p,e.p)+dy*dy;
    if(d<=best){near=&e;best=d;}
   }
   if(!near)break;
   near->splashAt41=frame41+18;
   float hit=(6.f+wave*1.25f)*(echo.depth?.52f:1.f);
   damage(*near,hit,71+echo.depth);
  }
 }
}
int castBomb41(Point p){
 if(ui[276]>0||fuse41)return -1;
 fire41=0;ui[276]=bombReuse41;ui[277]=bombDelay41;ui[278]=p.x;ui[279]=p.z;
 ui[271]++;fuse41=51;
 return 1;
}
void advance41(float dt){
 frame41++;
 ui[276]=maxf(0,ui[276]-dt);
 if(ui[276]<.0001f)ui[276]=0;
 splash41();
 if(!fuse41)return;
 ui[277]=float(--fuse41)/60.f;
 if(fuse41)return;
 Point p={ui[278],ui[279]};
 int hits=0;
 for(auto &e:mob)if(e.hp>0){
  float d=dist(e.p,p);
  if(d>bombRadius41*bombRadius41)continue;
  hits++;
  float strength=1.f-.42f*d/(bombRadius41*bombRadius41);
  damage(e,(83.f+12.f*wave)*strength+fire41,70);
  if(e.hp>0)e.lift38=maxf(e.lift38,e.kind==6?.65f:2.f);
 }
 ui[270]+=hits;obituary41[513]++;obituary41[514]=float(hits);
}


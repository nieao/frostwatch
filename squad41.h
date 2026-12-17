#pragma once
// Included inside td. Mobile patrols share the world clock and the damage
// pipeline; their roster does not consume any of the eight static slots.
struct Rover41 {
 int role,rank,mode,kills,target;
 unsigned mark;
 Point p,anchor,impact;
 float life,cd,hurt,down,phase,yaw,pace,flash,impactY,heal,cast,turn;
};
Rover41 scouts41[3];
constexpr float health41[]={0,124,151,84,97,96,86};
constexpr float hit41[]={0,15,21,14,10,10,12};
constexpr float pace41[]={0,4.9f,6.4f,4.25f,4.75f,6.1f,4.45f};
constexpr float period41[]={0,.68f,.94f,.91f,.65f,.45f,.8f};
constexpr float radius41[]={0,1.58f,1.93f,4.18f,3.75f,3.36f,4.05f};
constexpr int dye41[]={0,0xe55449,0x416bc5,0xab5fe3,0x31af77,0xef9c31,0x56d9ea};
float life41(const Rover41&a){return health41[a.role]*(1+.32f*(a.rank-1));}
int fee41(const Rover41&a){return a.rank==1?45:a.rank==2?75:0;}
void roster41(){
 for(int i=0;i<3;i++){
  const auto&a=scouts41[i];float *r=ui+290+i*10;
  r[0]=a.role;r[1]=a.rank;r[2]=fee41(a);r[3]=a.life;r[4]=life41(a);
  r[5]=a.p.x;r[6]=a.p.z;r[7]=a.mode;r[8]=a.down;r[9]=a.kills;
 }
}
void resetSquad41(){
 for(auto&a:scouts41)a={};
 for(int i=286;i<320;i++)ui[i]=0;
}
void beginSquad41(){
 if(scouts41[0].role)return;
 unsigned salt=hash(runSeed+stage*317u+4013u);
 for(int i=0;i<3;i++){
  Rover41&a=scouts41[i];
  int pair=(i+salt%3)%3,side=(i+(salt>>6))%4;
  a.role=1+pair*2+int(hash(salt+i)&1u);
  a.rank=1;a.life=life41(a);a.target=-1;
  a.anchor=a.p=rotate({0,radius(side)+2.89f},side);
  a.yaw=side*PI*.5f;a.phase=i*2.09f;
 }
 roster41();
}
int promote41(int i){
 if(i<0||i>2||state>=2||!scouts41[i].role)return -1;
 auto&a=scouts41[i];int fee=fee41(a);
 if(!fee)return -2;
 if(gold<fee)return -4;
 gold-=fee;a.rank++;ui[289]++;
 if(!a.down)a.life=minf(life41(a),a.life+health41[a.role]*.53f);
 roster41();refresh();return 1;
}
bool clear41(const Rover41&a,Point p){
 if(__builtin_fabsf(p.x)<wallX+.61f&&__builtin_fabsf(p.z)<wallZ+.61f)return false;
 if(__builtin_fabsf(p.x)>11.62f||__builtin_fabsf(p.z)>11.62f)return false;
 auto cuts=[&](Point q,float rr){float d=dist(p,q);return d<rr&&d<dist(a.p,q);};
 for(auto&o:scouts41)if(&o!=&a&&cuts(o.p,1.08f))return false;
 for(auto&o:watch)if(o.kind&&!o.h&&cuts(o.p,.95f))return false;
 for(int i=0;i<8;i++)if(towers[i].kind&&!padHeight[i]&&cuts(pads[i],1.18f))return false;
 return true;
}
// Follow the short way around an inflated castle rectangle. When blocked
// keep the last bypass direction for a few steps instead of alternating.
float follow41(Rover41&a,Point q,float dt,bool chase){
 int side=0;for(int s=1;s<4;s++)if(normal(a.p,s)-radius(s)>normal(a.p,side)-radius(side))side=s;
 if(normal(q,side)<radius(side)+.62f){
  float u=normal(q,(side+1)%4),x=normal(a.p,(side+1)%4);
  if(__builtin_fabsf(x)<radius(side+1)+.68f){
   float sign=u+x*.38f>=0?1.f:-1.f;
   q=rotate({sign*(radius(side+1)+1.08f),radius(side)+1.02f},side);
  }
 }
 float yaw=angle(q.x-a.p.x,q.z-a.p.z);
 float step=minf(sqrtf(dist(a.p,q)),dt*pace41[a.role]*(chase?1:.39f)*(1+.09f*(a.rank-1)));
 float sign=a.turn<0?-1.f:1.f;
 for(int j=0;j<9;j++){
  float turn=j==0?0:sign*(j%2?1:-1)*((j+1)/2)*.49f;
  Point p={a.p.x+sn(yaw+turn)*step,a.p.z+cs(yaw+turn)*step};
  if(!clear41(a,p))continue;
  if(turn)a.turn=turn;
  a.p=p;a.phase+=step*4.3f;a.pace=chase?1:.56f;
  return yaw+turn;
 }
 return yaw;
}
void strike41(Rover41&a,Enemy&e,float amount){
 if(e.hp<=0)return;
 float prior=e.hp;
 damage(e,amount,5);
 ui[287]++;ui[288]+=minf(prior,prior-e.hp);
 if(e.hp<=0){ui[286]++;a.kills++;}
}
void advanceSquad41(float dt){
 if(!scouts41[0].role||dt<=0||state>=2)return;
 for(int i=0;i<3;i++){
  auto&a=scouts41[i];int k=a.role;
  a.cd=maxf(0,a.cd-dt);a.hurt=maxf(0,a.hurt-dt);a.flash=maxf(0,a.flash-dt);
  a.heal=maxf(0,a.heal-dt);a.cast=maxf(0,a.cast-dt);a.pace=0;
  if(a.down){
   a.down=maxf(0,a.down-dt);
   if(a.down)continue;
   a.life=life41(a);a.mode=0;a.hurt=1.2f;
  }
  if(!state)a.life=minf(life41(a),a.life+dt*12);
  float best=1e6f,reach=radius41[k]+.19f*(a.rank-1);int target=-1;
  if(state==1)for(int j=0;j<36;j++){
   auto&e=mob[j];if(e.hp<=0||e.pose==1||alt38(e)>(k<3?1.8f:4.72f))continue;
   float d=dist(a.p,e.p);
   if((e.flags&Inside)&&k<3)continue;
   float score=d-(a.target==j&&a.mark==e.id?7:0);
   if(e.siege&&k>=3)score-=18;
   if(e.kind==6)score-=6;
   for(auto&o:scouts41)if(&o!=&a&&o.target==j&&e.kind!=6&&!o.down)score+=6;
   if(score<best){target=j;best=score;}
  }
  bool ready=a.mode==2&&a.target==target&&target>=0&&a.mark==mob[target].id;
  a.target=target;
  float yaw=a.yaw;
  if(target<0){
   a.mode=0;
   Point dest={a.anchor.x+.75f*sn(clock*.62f+i),a.anchor.z+.75f*cs(clock*.62f+i)};
   if(dist(a.p,dest)>.16f)yaw=follow41(a,dest,dt,false);
  }else{
   auto&e=mob[target];a.mark=e.id;
   float d=dist(a.p,e.p);
   bool engaged=d<=reach*reach;
   a.mode=engaged?2:1;
   if(!engaged){
    Point q=e.p;
    if(e.flags&Inside)q=rotate({normal(q,(e.side+1)%4),radius(e.side)+.74f},e.side);
    yaw=follow41(a,q,dt,true);
   }else{
    yaw=angle(e.p.x-a.p.x,e.p.z-a.p.z);
    if(d<(k<3?.84f:3.24f))follow41(a,{2*a.p.x-e.p.x,2*a.p.z-e.p.z},dt,false);
    if(!ready)a.cd=maxf(a.cd,.115f);
   }
   if(d<2.33f&&alt38(e)<1.24f&&!held38(e)&&e.stop<=0&&a.hurt<=0){
    a.life=maxf(0,a.life-(e.kind==6?33.f:e.kind==2?19.f:12.f));a.hurt=.84f;
    if(!a.life){a.down=5.3f-a.rank*.4f;a.mode=3;a.target=-1;a.flash=0;continue;}
   }
   if(engaged&&!a.cd&&cs(yaw-a.yaw)>.62f){
    float dmg=hit41[k]*(1+.57f*(a.rank-1));
    a.cd=period41[k];a.flash=.23f;a.impact=e.p;a.impactY=alt38(e)+.94f*size(e.kind);
    strike41(a,e,dmg);
    if(e.hp>0){
     if(k==6)e.slow=maxf(e.slow,1.41f);
     if(k==1||k==2)e.stop=maxf(e.stop,k==2?.21f:.145f);
    }
    if(k==3||k==6||k==2)for(auto&o:mob)if(&o!=&e&&o.hp>0&&o.pose!=1&&dist(o.p,e.p)<(k==2?1.24f:2.29f)&&__builtin_fabsf(alt38(o)-alt38(e))<1.2f){
     strike41(a,o,dmg*(k==3?.58f:.31f));
     if(k==6&&o.hp>0)o.slow=maxf(o.slow,.85f);
    }
   }
  }
  if(k==4&&!a.heal){
   for(auto&o:scouts41)if(!o.down&&dist(a.p,o.p)<27&&o.life<life41(o)){
    o.life=minf(life41(o),o.life+9+4*a.rank);o.cast=.44f;a.heal=1.9f;
   }
   for(auto&o:watch)if(o.kind&&dist(a.p,o.p)<19&&o.hp<vitality[o.kind]){
    o.hp=minf(vitality[o.kind],o.hp+6+3*a.rank);a.heal=1.9f;
   }
  }
  float diff=yaw-a.yaw;
  while(diff>PI)diff-=2*PI;while(diff< -PI)diff+=2*PI;
  a.yaw+=bound37(diff,dt*10);
  if(a.yaw>PI)a.yaw-=2*PI;if(a.yaw< -PI)a.yaw+=2*PI;
 }
 roster41();
}
void drawSquad41(){
 for(auto&a:scouts41)if(a.role){
  int k=a.role,coat=dye41[k],ink=0x2b2540,cream=0xffebbd,gilt=a.rank>1?0xffcb53:0xc1daea;
  float x=a.p.x,z=a.p.z,u=sn(a.yaw),v=cs(a.yaw),s=sn(a.phase)*a.pace;
  float swing=sn(PI*a.flash/.23f),bob=.083f*__builtin_fabsf(s)+.019f*cs(clock*3+a.phase);
  float y=.092f+(k==2?.48f:0),h=y+1.34f+bob;
  auto shape=[&](int m,int col,float l,float b,float f,float w,float t,float d,float rx=0,float rz=0){
   part(m,col,x+v*l+u*f,b,z+v*f-u*l,w,t,d,rx,a.yaw,rz);
  };
  if(waterAt(x,z))shape(2,0x4c7691,0,.003f,0,1.21f,.163f,1.21f);
  shape(8,coat,0,.11f,0,1.32f,1,1.32f);
  if(a.down){
   shape(4,coat,0,.29f,0,.74f,.51f,.74f);
   shape(0,cream,0,.88f,.05f,.12f,.58f,.12f);shape(0,cream,0,.88f,.05f,.56f,.12f,.12f);
   continue;
  }
  if(k==2){
   shape(4,0x995438,0,.75f+bob,0,.72f,.73f,1.39f);
   shape(4,0xb96539,0,1.08f+bob,.59f,.44f,.86f,.47f,.34f);
   shape(4,cream,0,1.25f+bob,.84f,.46f,.45f,.67f,.32f);
   shape(4,ink,0,1.18f+bob,.63f,.33f,.71f,.26f,.4f);
   for(int j=-1;j<=1;j+=2)for(int l=-1;l<=1;l+=2){
    shape(0,ink,j*.19f,.41f+bob*.5f,l*.39f+.14f*s*j*l,.164f,.64f,.17f,-.58f*s*j*l);
    if(l>0)shape(4,ink,j*.171f,1.33f+bob,.93f,.088f,.098f,.088f);
   }
  }
  shape(7,a.hurt>.72f?cream:coat,0,h-.56f,0,.71f,.76f,.59f,.14f*swing);
  shape(0,ink,0,h-.61f,-.31f,.65f,.79f,.078f,.22f+.18f*s);
  shape(2,gilt,0,h-.68f,0,.68f,.096f,.58f);
  shape(4,0xf7ad7c,0,h,0,.786f,.76f,.755f);
  shape(4,ink,0,h+.13f,-.086f,.836f,.67f,.662f);
  for(int j=-1;j<=1;j+=2){
   float step=s*j;
   shape(0,ink,j*(k==2?.354f:.15f),y+.34f+bob*.45f,.11f*step,.218f,.497f,.22f,-step*.55f);
   shape(4,ink,j*(k==2?.35f:.15f),y+.14f+.093f*maxf(0,step),.254f*step+.063f,.29f,.263f,.36f);
   shape(4,ink,j*.142f,h+.03f,.325f,.087f,.134f,.081f);
   shape(4,cream,j*.146f,h+.052f,.358f,.036f,.044f,.034f);
   shape(0,coat,j*.334f,h-.54f,.104f+.12f*swing,.224f,.525f,.203f,-.45f-.71f*swing+.53f*step);
   shape(4,cream,j*.38f,h-.71f+.17f*swing,.21f+.24f*swing,.239f,.237f,.25f);
   if(a.rank>=2)shape(4,gilt,j*.32f,h-.37f,0,.343f,.173f,.334f);
  }
  shape(2,k==4?cream:coat,0,h+.25f,0,k==3?1.02f:.86f,.207f,.84f);
  shape(2,gilt,0,h+.17f,0,.89f,.067f,.855f);
  if(k<=2){
   shape(4,coat,0,h+.422f,-.092f,.17f,.228f,.619f,.22f);
   shape(0,gilt,.364f,h-.35f,.33f+.39f*swing,.171f,.78f,.11f,.19f+swing*1.21f);
   shape(0,coat,-.39f,h-.58f,.37f,.48f,.595f,.113f);
   shape(0,cream,-.39f,h-.58f,.45f,.209f,.209f,.05f,0,.785f);
  }else if(k==4){
   shape(0,0xdf3d52,0,h+.256f,.429f,.075f,.25f,.06f);
   shape(0,0xdf3d52,0,h+.256f,.429f,.25f,.071f,.062f);
   shape(0,cream,-.34f,h-.68f,.27f,.429f,.361f,.298f);
  }else if(k==5){
   shape(4,0x57ac65,.19f,h+.5f,-.03f,.16f,.622f,.14f,-.49f,-.39f);
   shape(0,0x6c412c,.395f,h-.53f,.452f,.082f,.92f,.109f);
  }else{
   shape(3,coat,0,h+.514f,0,.804f,.675f,.802f,-.15f);
   shape(2,0x955031,.457f,h-.599f,.37f,.083f,1.41f,.083f);
   shape(6,k==3?0xffce68:0x95ffff,.457f,h+.19f,.37f,.32f,.458f,.32f,0,.34f);
  }
  if(a.rank==3)for(int j=-1;j<=1;j+=2)shape(0,0xffd570,j*.44f,h+.32f,-.077f,.13f,.413f,.131f,0,-.66f*j);
  if(a.flash>0){
   float f=a.flash/.23f;
   if(k>2)beam({x+.36f*u,z+.36f*v},h-.37f,a.impact,a.impactY,.104f*f,coat);
   else part(8,gilt,a.impact.x,a.impactY-.42f,a.impact.z,1.68f-f,1,1.68f-f);
   part(4,coat,a.impact.x,a.impactY,a.impact.z,.48f*f,.62f*f,.48f*f);
  }
  if(a.cast>0)shape(8,0x58ffaa,0,.25f+(.44f-a.cast)*3,0,1.32f,1,1.32f);
  if(a.life<life41(a)){
   float r=a.life/life41(a);
   part(0,ink,x,h+.95f,z,.93f,.103f,.075f);
   part(0,0x84f2a7,x-.42f*(1-r),h+.97f,z+.02f,.84f*r,.093f,.101f);
  }
 }
}


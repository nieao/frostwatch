#pragma once
// Included inside td. Contact planes come from the scaled festival facade.
// The inner grille is recessed: climb the cheeks beside the open arch.
float innerFace(int side){return side==0?9.f/3.25f:side==2?7.5f/3.25f:8.5f/3.25f;}
// Reserve three staggered rows. Top climbers go first during the horde,
// so the next row can settle without climbing through occupied footholds.
void reserve38(Enemy &e){
 unsigned mask=0;
 for(auto &o:mob)if(o.hp>0&&o.side==e.side&&o.perch38>0)mask|=1u<<(o.perch38-1);
 for(int n=0;n<12;n++){
  int row=n/3,col=(n+e.side)%3;
  if(hordeMode&&row<3)row=2-row;
  int pos=row*3+col;
  if(!(mask&(1u<<pos))){e.perch38=pos+1;return;}
 }
 e.perch38=1;
}
int row38(const Enemy&e){return e.perch38?(e.perch38-1)/3:0;}
float face38(const Enemy&e){
 float front=innerFace(e.side);
 int col=e.perch38?(e.perch38-1)%3:0;
 // Recessed front gate, flanking turrets and the narrower upper keep.
 if(e.side==0&&col==1)front=2.25f+.52f*minf(1,e.alt*1.4f);
 if(e.side==2&&!col)front=2.79f;
 if(e.side%2&&col==1)front=2.97f;
 float f=minf(1,maxf(0,(e.alt-1.34f)/1.05f));
 if(e.side==0)front+=(.76f-front)*f;
 if(e.side%2&&col!=1)front-=f*.56f;
 return front;
}
Point grip(const Enemy &e){
 int col=e.perch38?(e.perch38-1)%3:0;
 float across=(col-1)*(e.side%2?1.34f:1.56f);
 if(e.side==2)across=-across;
 if(e.side%2)across+=(e.side==1?.27f:-.27f);
 across+=row38(e)%2?.17f:-.08f;
 return rotate({across,face38(e)+.36f*size(e.kind)},e.side);
}
float gateReady38;
struct ChipBurst{
 Point p;
 float y,born;
 int side,blow;
 unsigned id;
} chips[16];
// Keep marks per foothold, not per living mob or the short debris ring.
ChipBurst scars38[4][12];
int patched38[4],repairCount38;
void restore38(){
 // Match masonry36: restore one point on the most damaged face,
 // resolving ties in south/east/north/west order.
 while(repairCount38<ui[143]){
  int face=0;
  for(int j=1;j<4;j++)if(ui[128+j]-patched38[j]>ui[128+face]-patched38[face])face=j;
  if(ui[128+face]<=patched38[face])break;
  repairCount38++;patched38[face]++;
  ChipBurst *oldest=nullptr;
  for(auto &m:scars38[face])if(m.blow){
   if(ui[128+face]==patched38[face])m={};
   else if(!oldest||m.born<oldest->born)oldest=&m;
  }
  if(oldest)oldest->blow=0;
  if(hp==20)for(auto &row:scars38)for(auto &m:row)m={};
 }
}
unsigned chipCursor;
void resetSiege(){
 for(auto &c:chips)c={};
 for(auto &row:scars38)for(auto &m:row)m={};
 repairCount38=0;for(int &p:patched38)p=0;
 chipCursor=0;gateReady38=0;
 for(int j=256;j<=263;j++)ui[j]=0;
 for(int j=144;j<=151;j++)ui[j]=0;
}
void siegeStats(){
 restore38();
 ui[256]=hordeMode;ui[259]=maxf(0,gateReady38-clock);
 for(int i=260;i<264;i++)ui[i]=0;
 ui[144]=ui[145]=ui[146]=0;
 for(auto &e:mob)if(e.hp>0&&(e.flags&Inside)){
  ui[144]++;if(e.siege){ui[144+e.siege]++;ui[260+e.side]++;}
 }
 ui[257]=maxf(ui[257],ui[145]+ui[146]);
}
float windup(const Enemy &e){return e.kind==6?.82f:e.kind==3?.56f:.68f;}
float ascent(const Enemy &e){// Strike the masonry below the roof coping, including on the taller rigs.
 float reach=e.kind==6||e.kind==2?1.36f:e.kind==3?1.45f:1.32f;
 return maxf(.16f,2.08f-reach*size(e.kind))+1.63f*row38(e);}
float siegePose(const Enemy &e){
 return minf(1,e.siege==1?e.alt/ascent(e):e.siegeTime/windup(e));
}
void strike(Enemy &e){
 float s=size(e.kind);
 bool heavy=e.kind==6||e.kind==2;
 float contact=heavy?.69f:e.kind==3?.65f:.40f;
 Point p=rotate({normal(e.p,(e.side+1)%4)+contact*s,face38(e)+.035f},e.side);
 float y=e.alt+(heavy?1.36f:e.kind==3?1.45f:1.32f)*s;
 chips[chipCursor++%16]={p,y,clock,e.side,++e.blows,e.id};
 scars38[e.side][e.perch38?e.perch38-1:0]=chips[(chipCursor-1)%16];
 ui[147]++;ui[149]=p.x;ui[150]=p.z;ui[151]=clock;
 // A hit always chips the facade. The shared gate cannot take a
 // whole crowd's damage in one frame. Attackers remain targetable.
 if(!hp||e.blows<(e.kind==6?3:2)||clock<gateReady38)return;
 int loss=hordeMode?1:e.kind==6?3:e.kind==2?2:1;
 if(loss>hp)loss=hp;
 hp-=loss;ui[128+e.side]+=loss;ui[258]++;
 gateReady38=clock+(hordeMode?1.28f:1.02f);
 spark(p,p,8);
}
void innerStep(Enemy &e,float dt){
 float s=size(e.kind);
 if(e.slow)dt*=e.kind==6?.81f:.68f;
 if(!e.siege){
  if(!e.perch38)reserve38(e);
  e.dest=grip(e);
  float gap=sqrtf(dist(e.p,e.dest)),d=minf(gap,dt*(e.kind==6?1.9f:2.24f));
  if(gap>.0001f){
   e.yaw=angle(e.dest.x-e.p.x,e.dest.z-e.p.z);
   e.p=lerp(e.p,e.dest,d/gap);
  }
  e.phase+=d*5.6f/s;e.prog+=d;
  if(gap<=d){
   e.p=e.dest;e.siege=1;e.phase=-2*PI*ascent(e)/(.64f*s);
   Point facing=rotate({0,-1},e.side);e.yaw=angle(facing.x,facing.z);
  }
  return;
 }
 if(e.siege==1){
  float rise=minf(ascent(e)-e.alt,dt*(1.61f+.38f*sn(e.phase*2)));
  e.phase+=2*PI*rise/(.64f*s);e.alt+=rise;e.p=grip(e);
  if(e.alt>=ascent(e)){e.siege=2;e.siegeTime=0;}
  return;
 }
 float cycle=windup(e),contact=.70f*cycle;
 float prev=e.siegeTime;
 e.siegeTime+=dt;
 if(prev<contact&&e.siegeTime>=contact)strike(e);
 if(e.siegeTime>=cycle)e.siegeTime-=cycle;
}
void drawSiege(){
 // Smoke belongs to the masonry and outlives its attacker. Fade just
 // the embers and smoke, leaving the fracture until a repair crew comes.
 for(const auto &row:scars38)for(const auto &c:row)if(c.blow){
  float t=clock-c.born,a=c.side*.5f*PI;
  Point p=c.p;float h=c.y;
  part(0,0x4e3238,p.x,h,p.z,.46f,.18f,.04f,0,a,-.39f);
  if(t<12.f){
   float warmth=minf(1,(12-t)*.5f);
   part(4,0xff8533,p.x+.03f*sn(a),h,p.z+.03f*cs(a),.27f*warmth,.086f*warmth,.098f,0,a,.22f*sn(clock*6));
   for(int i=0;i<3;i++){
    float f=clock*.69f+i*.3333f+.17f*(c.id%17);f-=int(f);
    float d=(.18f+.39f*f)*minf(1,(1-f)*4)*warmth;
    Point drift=rotate({.26f*sn(f*4+c.id%11)*f+.42f*f,.14f+.12f*f},c.side);
    part(6,i%2?0x786370:0x62586a,p.x+drift.x,h+f*1.51f,p.z+drift.z,d,d*1.16f,d,f*2,a);
   }
  }
  const float w=1;
  for(int j=0;j<3;j++){
   float ax=0,ay=0;
   for(int n=0;n<3;n++){
    float dx=.105f*(j-1)+.048f*jitter(c.id+n+19*j);
    float dy=-.085f-.048f*jitter(c.id+17*n+j);
    Point q=rotate({ax+dx*.5f,.004f+.002f*j},c.side);
    float thick=(.042f-.009f*n)*w;
    part(0,t<.115f?0xffbc51:0x65323b,c.p.x+q.x,c.y+ay+dy*.5f,c.p.z+q.z,thick,sqrtf(dx*dx+dy*dy)+.014f,.021f,0,c.side*PI*.5f,angle(dx,-dy));
    ax+=dx;ay+=dy;
   }
  }
 }
 for(const auto &c:chips)if(c.blow){
  float t=clock-c.born;
  if(t>=.98f)continue;
  // Two ripples along the facade, followed by tumbling sugar bricks.
  for(int j=0;j<2;j++){
   float f=(t-.126f*j)/.315f;
   if(f<0||f>=1)continue;
   float r=.19f+f*(j?.54f:.89f),d=.062f*(1-f)+.011f;
   for(int n=0;n<7;n++){
    float a=n*2*PI/7+j*.45f;
    Point q=rotate({r*sn(a),.035f+.05f*sn(PI*f)},c.side);
    part(4,j?0xffb949:0xfff6bf,c.p.x+q.x,c.y+r*cs(a),c.p.z+q.z,d,.18f*(1-f)+d,d,a,0,a);
   }
  }
  for(int n=0;n<6;n++){
   unsigned seed=c.id+n*103+c.blow*37;
   float dir=jitter(seed),up=1.24f+.94f*jitter(seed+1);
   float h=c.y+t*(up-8.f*t);
   if(h<.16f)h=.16f+(.16f-h)*(.13f-.13f*t);
   float d=(.11f+.045f*jitter(seed+2))*minf(1,(.98f-t)*4);
   Point q=rotate({dir*t*1.66f,t*(.66f+.34f*jitter(seed+3))},c.side);
   part(0,n%2?0xc27155:0xffcd92,c.p.x+q.x,h,c.p.z+q.z,d*1.47f,d,d,t*8,dir,t*11);
  }
 }
}


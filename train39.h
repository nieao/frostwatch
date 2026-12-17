#pragma once
// The centre passenger straddles the seat. Two others grab the running
// boards, shove toward the middle, then tip away as the train turns.
void crowd39(Enemy &e){
 auto &c=train[e.car];
 float a=c.yaw,dx=cs(a),dz=-sn(a),f=sn(a),g=cs(a);
 int s=e.seat39==1||e.seat39==4?0:e.seat39==2?-1:1;
 float age=e.age,phase=clock*6.45f-e.car*.64f;
 float lean=sn(phase),kick=sn(phase+1.2f);
 float catchup=1;
 if(e.climb7){
  const float a=e.pole7,rx=sn(a),rz=cs(a);
  float X,Y,Z,A;trainPoint(a/.78f,0,X,Y,Z,A);
  const float side=e.seat39==5?0:e.seat39==3?-.41f:.41f;
  const float remain=e.board7-age;
  const float climb=minf(1,age/maxf(.1f,e.board7-.79f));
  float step=climb*(Y+2.18f);
  if(remain>.79f){
   float grip=10.21f+(e.seat39==5?-.35f:.04f)+.06f*sn(step*9);
   e.p={grip*rx+side*rz,grip*rz-side*rx};e.alt=step;
   e.phase=step*9.8f;e.yaw=a+(side<0?1.57f:side>0?-1.57f:0);return;
  }
  e.climb7=2;
  const float walk=minf(1,(.79f-remain)/.34f);
  const float reach=e.seat39==5?9.15f:9.52f;
  float r=10.21f+(reach-10.21f)*walk;
  e.p={r*rx+side*rz,r*rz-side*rx};e.yaw=a+PI;e.phase=age*7;
  e.alt=Y+2.18f+.14f*sn(PI*walk);
  if(remain>.45f)return;
  catchup=minf(1,1-remain/.45f);
  if(e.seat39==5){
   e.alt-=2.06f*catchup*catchup;
   if(remain<=0){
    e.yaw=c.yaw;e.seat39=0;e.climb7=0;ui[323]++;spark(e.p,e.p,7,0,e.alt);
    launch(e,true);e.stagger=.22f;
   }
   return;
  }
  e.origin=e.p;
  if(remain<=0){e.climb7=0;ui[322]++;ui[78]++;}
 }
 float tip=maxf(0,1-(e.duration-age)/.39f);tip=minf(tip,1);
 float lateral=s?s*(1.03f+.115f*kick+.17f*tip):lean*.155f;
 float fore=(s?.09f*s:e.seat39==4?.48f:-.32f)+.064f*sn(phase+s);
 Point grip={c.p.x+lateral*dx+fore*f,c.p.z+lateral*dz+fore*g};
 e.p=lerp(e.origin,grip,catchup);
 float y=c.y+(s?.46f+.16f*lean*s:1.51f+.07f*kick);
 e.alt=e.alt*(1-catchup)+y*catchup+sn(PI*catchup)*.82f+.24f*tip;if(e.climb7)return;
 e.yaw=a+(s?-s*1.42f:lean*1.39f)+tip*.74f;
 e.phase=phase;
 if(held38(e))return;
 if(e.seat39==1&&age>.8f&&int((age-.8f)/.91f)>=e.push39){
  for(auto &o:mob)if(o.hp>0&&o.pose==1&&!o.climb7&&o.car==e.car&&o.seat39==((e.push39%2)?3:2)&&!held38(o)){
   e.clutch=.38f;o.bruise=.255f;ui[273]++;break;
  }
  e.push39++;
 }
 if(age>=e.duration||e.stop){
  bool pushed=e.seat39!=1;
  e.yaw=c.yaw;
  launch(e,pushed);e.stagger=.18f;e.seat39=0;ui[274]++;
 }
}


#pragma once
namespace td {
extern "C" int junk8(int item,float x,float z){

 if(item<0||item>=9||state!=1||!(x*x+z*z<=900.f))return 0;
 int n=0;
 constexpr float powers[]={14,10,12,9,11,7,8,7,12};
 for(auto &e:mob)if(e.hp>0&&dist(e.p,{x,z})<4.84f){
  ++n;damage(e,powers[item]+wave*1.5f,5);
  if(e.hp>0){e.bruise=.25f;if(item==6&&e.kind!=6)e.slow=maxf(e.slow,.7f);}
 }
 if(n){
  float bonus=.8f+.2f*minf(3,n-1);
  for(int i=265;i<=269;i++)ui[i]=maxf(0,ui[i]-bonus);
  ui[276]=maxf(0,ui[276]-bonus);
  refresh();
 }
 return n;
}
}

#pragma once
// The Astral Clock. Local coordinates in metres, arch faces +Z.
namespace astral {
constexpr int stone=0x9888a4, pale=0xe2c4af, base=0x555075, iron=0x292643,
 teal=0x146895, tile=0x224978, gold=0xedac57, glow=0xffda80, red=0xc32952;
void rim(float x,float y,float z,float radius,int n,float w,float h,int color,bool vertical=false){
 for(int i=0;i<n;i++){
  float a=2*PI*i/n,s=radius*sn(a),c=radius*cs(a),d=2.01f*radius*sn(PI/n)/cs(PI/n);
  if(vertical) part(0,color,x+s,y+c,z,d,w,h,0,0,-a);
  else part(0,color,x+s,y,z+c,d,h,w,0,a);
 }
}
void turret(float x,float z,float r,float h,float spire){
 auto band=[&](float y,float width,float deep,int color,int shape=2){
  part(shape,color,x,y,z,r*width,deep,r*width);
 };
 band(h*.5f,2,h,stone);
 band(.4f,2.25f,.8f,base,7);
 band(1,2.08f,.2f,pale);
 band(h-1.98f,2.06f,.19f,pale);
 band(h-.52f,2.18f,.45f,base);
 band(h-.25f,2.25f,.12f,gold);
 band(h,2.4f,.38f,pale);
 for(int i=-3;i<=3;i++){
  float t=i*.72f;
  auto line=[&](float y,float d,float w,float hh,int col){
   part(0,col,x+sn(t)*r*d,y,z+cs(t)*r*d,w*r,hh,.08f,0,t);
  };
  line(h-1.26f,1,.4f,1.25f,iron);
  line(h-1.26f,1.04f,.25f,1,glow);
  line(h-1.1f,1.08f,.3f,.068f,iron);
  line(h-1.26f,1.09f,.045f,1,iron);
  line(h-1.88f,1.04f,.5f,.12f,pale);
 }
 band(h+.22f,2.8f,.16f,gold);
 for(int i=0;i<3;i++){
  float f=i*.27f;
  band(h+.27f+spire*(.5f+.5f*f),(2.82f+.16f*i)*(1-f),spire*(1-f),i==1?tile:teal,3);
  band(h+.28f+spire*f,(2.84f+.16f*i)*(1-f),.075f,i==0?iron:gold);
 }
 float tip=h+spire+.26f;
 band(tip,.22f,.25f,gold,1);
 band(tip+.41f,.045f,.88f,gold);
 for(int i=0;i<6;i++){
  part(0,red,x+.095f+i*.18f,tip+.55f+.06f*sn(i*1.2f),z+.1f*cs(i*1.2f),.21f,.44f-i*.058f,.1f);
 }
}
void entrance(){
 part(0,stone,0,2.7f,-9.24f,7,5.4f,3.9f);
 part(0,base,0,5.4f,-9.24f,7.25f,.38f,4.1f);
 part(0,gold,0,5.55f,-9.24f,7.37f,.11f,4.16f);
 for(int i=-4;i<=4;i++)part(0,pale,i*.8f,5.93f,-7.53f,.48f,.68f,.5f);
 for(int k=-1;k<=1;k+=2){
  part(0,base,k*1.97f,1.2f,-7.22f,.56f,2.4f,.46f);
  part(0,pale,k*1.97f,2.26f,-7.19f,.72f,.25f,.58f);
  part(0,pale,k*1.97f,.43f,-7.19f,.74f,.86f,.6f);
  part(0,gold,k*1.65f,1.1f,-7.09f,.07f,2.2f,.24f);
  for(int i=0;i<7;i++){
   float x=.119f+.238f*i,h=2.22f+sqrtf(2.83f-x*x);
   part(0,i%2?0x53344a:0x694150,k*x,h*.5f,-7.24f,.229f,h,.16f);
  }
  for(int i=0;i<3;i++){
   float y=.4f+i*1.18f;
   part(0,iron,k*.84f,y,-7.11f,1.61f,.15f,.12f);
   for(int j=0;j<4;j++)part(1,gold,k*(.22f+j*.41f),y,-7.01f,.086f,.086f,.08f);
  }
  part(0,gold,k*.052f,1.9f,-7.09f,.05f,3.8f,.07f);
  part(0,red,k*2.64f,3.45f,-7.18f,.74f,3.22f,.08f);
  part(0,red,k*2.64f,1.83f,-7.18f,.52f,.52f,.08f,0,0,PI/4);
  part(0,gold,k*2.64f,2.94f,-7.1f,.33f,.33f,.08f,0,0,PI/4);
 }
 for(int i=-9;i<=9;i++){
  float a=i*PI/19;
  part(0,i==0?gold:(i%2?pale:0xcda99f),1.961f*sn(a),2.24f+1.961f*cs(a),-7.17f,.304f,i?.52f:.78f,.55f,0,0,-a);
  part(0,gold,1.664f*sn(a),2.24f+1.664f*cs(a),-7.14f,.28f,.065f,.38f,0,0,-a);
 }
 // Astronomical dial
 part(2,iron,0,5.32f,-7,2.06f,.36f,2.06f,PI*.5f);
 rim(0,5.32f,-6.78f,1,28,.115f,.16f,gold,true);
 for(int i=0;i<12;i++){
  float t=i*PI/6;
  part(0,glow,.79f*sn(t),5.32f+.79f*cs(t),-6.78f,.071f,.23f,.12f,0,0,-t);
 }
 part(0,glow,-.22f,5.45f,-6.69f,.08f,.61f,.12f,0,0,1);
 part(0,glow,.24f,5.58f,-6.68f,.075f,.78f,.11f,0,0,-.75f);
 part(4,glow,0,5.32f,-6.58f,.22f,.22f,.22f);
 turret(0,-12.6f,2.21f,7.5f,3.9f);
}
void fir(float x,float z,float h){
 part(2,0x493442,x,.18f*h,z,.12f*h,.36f*h,.12f*h);
 for(int i=0;i<3;i++){
  float w=(.65f-.135f*i)*h;
  part(3,i==2?0x36878a:(i?0x266879:0x16495d),x,(.38f+.18f*i)*h,z,w,.52f*h,w);
 }
}
void lamp(float x,float z){
 part(2,iron,x,1.23f,z,.105f,2.46f,.105f);
 part(7,iron,x,.3f,z,.39f,.6f,.39f);
 part(2,gold,x,.61f,z,.24f,.112f,.24f);
 part(2,gold,x,2.44f,z,.45f,.11f,.45f);
 part(4,glow,x,2.78f,z,.44f,.63f,.44f);
 part(3,iron,x,3.19f,z,.73f,.39f,.73f);
 part(1,gold,x,3.42f,z,.148f,.148f,.148f);
}
void wheel(float x,float z){
 const float y=5.65f,r=4.7f;
 for(int s=-1;s<=1;s+=2){
  part(0,base,x+s*1.22f,2.8f,z+.19f,.26f,6.21f,.43f,0,0,s*.409f);
  rim(x,y,z+s*.23f,r,40,.11f,.14f,s<0?base:gold,true);
 }
 for(int i=0;i<16;i++){
  float a=i*PI/8,dx=r*sn(a),dy=r*cs(a);
  part(0,stone,x+.5f*dx,y+.5f*dy,z,.062f,r,.11f,0,0,-a);
  part(4,glow,x+dx,y+dy,z+.28f,.19f,.19f,.23f);
  part(1,i%2?red:teal,x+dx,y+dy-.54f,z,.88f,.71f,.92f);
  part(2,glow,x+dx,y+dy-.33f,z,.69f,.32f,.76f);
 }
 part(2,gold,x,y,z,1.3f,.91f,1.3f,PI*.5f);
 part(4,glow,x,y,z+.49f,.76f,.76f,.33f);
}
void plaza(){
 part(0,0x373752,0,-.14f,0,100,.22f,96);
 constexpr int pavers[]={0x646582,0x676886,0x696988,0x626382,0x6d6c8b};
 for(int j=-8;j<14;j++)for(int i=-11;i<=11;i++){
  float x=i*1.02f+(j&1)*.51f,z=j+.5f;
  int col=pavers[((31+i)*(j+22)+i+55)%5];
  if((x<2.1f&&x>-2.1f)||(z>-.9f&&z<.9f)) col=0x796e89;
  part(0,col,x,-.07f,z,1.003f,.14f,.982f);
 }
 for(int s=-1;s<=1;s+=2){
  for(int j=0;j<2;j++){
   part(0,j?0xa58a75:base,s*(2.2f+.09f*j),.004f,2,.07f,.006f,18);
   part(0,j?0xa58a75:base,0,.009f,s*(1.12f+.09f*j),21,.005f,.07f);
  }
  for(int j=-7;j<=10;j++){
   part(0,base,10.4f*s,.02f,j,.78f,.14f,.977f);
   part(0,0x255066,11.4f*s,.22f,j,1.26f,.5f,1);
   part(6,j%2?0x368077:0x276872,11.4f*s,.67f,j,1.36f,1.12f,1.61f);
   for(int f=0;f<3;f++)part(6,f?0xbe4775:0xffb167,11.21f*s+.26f*cs(j+f),1.11f+.07f*sn(j+f),j+.29f*sn(j+f),.22f,.21f,.23f);
  }
  for(int i=0;i<5;i++){
   lamp(10.48f*s,-5.75f+3.8f*i);
   fir(13.1f*s,-6.3f+4*i,4.1f+sn(i*5));
  }
 }
 part(2,0x525676,0,.013f,0,7.12f,.008f,7.12f);
 rim(0,.021f,0,3.47f,48,.11f,.006f,0xb19680);
 rim(0,.022f,0,2.99f,40,.06f,.006f,0x998a89);
 for(int i=0;i<16;i++){
  float a=i*PI/8;
  part(0,0xbb9980,3.22f*sn(a),.026f,3.22f*cs(a),.21f,.006f,.21f,0,a+PI/4);
  float r=i%2?1.3f:1.72f;
  part(3,i%2?0x827991:0x988591,r*sn(a),.023f,r*cs(a),.78f,i%2?1.55f:2.24f,.016f,PI/2,a);
 }
 part(2,0xbc9a80,0,.04f,0,1.57f,.02f,1.57f);
 part(2,base,0,.06f,0,1.39f,.024f,1.39f);
}
void build(){
 plaza();
 entrance();
 for(int s=-1;s<=1;s+=2){
  turret(3.94f*s,-8.6f,1.28f,5.5f,2.77f);
  turret(9.28f*s,-9.49f,1.43f,6.22f,3.25f);
  turret(5.84f*s,-13.23f,1.31f,7.58f,3.36f);
  part(0,stone,6.53f*s,1.88f,-9.09f,5.52f,3.76f,1.46f);
  part(0,pale,6.53f*s,3.74f,-9.09f,5.52f,.32f,1.68f);
  part(0,base,6.53f*s,.32f,-9.09f,5.52f,.64f,1.69f);
  for(int j=0;j<5;j++){
   float x=(5.46f+.58f*j)*s;
   part(0,pale,x,4.18f,-8.58f,.34f,.63f,.48f);
   part(0,iron,x,2.71f,-8.34f,.29f,1.07f,.13f);
   part(0,glow,x,2.71f,-8.27f,.16f,.79f,.08f);
  }
  for(int j=0;j<16;j++){
   float x=(10.89f+j*1.18f)*s;
   fir(x,-10.5f-2*cs(j*4),3+1.24f*sn(j*7));
   fir(x,-14.9f,4.52f+1.8f*sn(j*2));
   part(6,0x474e78,x,-1,-23-j%4,9,13+5*cs(j*1.25f),11);
  }
  lamp(2.76f*s,-6.96f);
 }
 wheel(-21,-17.6f);
}
}
void park(){astral::build();}


#pragma once
// One immutable instance buffer. Coordinates are in the combat plane.
extern "C" int rampart(){
 count=0;
 // Raise a paved courtyard above the lake. The four approaches stay clear.
 part(0,0x775f68,0,-.124f,0,10.54f,.33f,8.94f);
 for(int j=-6;j<=6;j++)for(int i=-7;i<=7;i++){
  if(i>-5&&i<5&&j>-4&&j<4)continue;
  part(0,((i+j)&1)?0xb79483:0xc4a28d,i*.676f,.042f,j*.66f,.671f,.045f,.654f);
 }
 for(int ix=-1;ix<2;ix+=2)for(int iz=-1;iz<2;iz+=2){
  float x=ix*4.19f,z=iz*3.41f;
  part(2,0x734553,x,.19f,z,.78f,.29f,.78f);
  part(2,0xffdd94,x,.325f,z,.82f,.062f,.82f);
  part(6,0x226459,x,.54f,z,.76f,.81f,.76f);
  for(int j=0;j<7;j++)part(4,0xf69790,x+.28f*sn(6.28f*j/7),.79f,z+.28f*cs(6.28f*j/7),.11f,.1f,.11f);
 }
 constexpr int cap=0xffe1ae,navy=0x304879,roof=0x234286,gold=0xf4b34a;
 constexpr int stone[]={0xca9287,0xdbac96,0xd69b90,0xc68e82,0xe2af9c};
 for(int side=0;side<4;++side){
  float a=side*PI*.5f,r=td::radius(side),w=td::radius(side+1);
  auto block=[&](int m,int c,float u,float h,float v,float x,float y,float z,float roll=0.f){
   auto q=td::rotate({u,r+v},side);part(m,c,q.x,h,q.z,x,y,z,0,a,roll);
  };
  block(0,0x90666a,0,.69f,0,2*w,1.48f,.37f);
  int cols=side%2?13:16;
  // Scale the relief into the existing plinth depth at all four approaches.
  auto relief=[&](int kind,int color,float u,float h,float v,float dx,float dy,float dz,float roll=0.f){
   block(kind,color,u,h,.211f+(v-.21f)*.39f,dx,dy,dz*.39f,roll);
  };
  relief(0,0x433044,0,.57f,.222f,1.30f,.88f,.028f);

  relief(0,0x362b42,0,1.07f,.23f,1.02f,.26f,.041f);
  for(int k=-2;k<=2;k++){
   const float ht=1.11f-.045f*k*k;
   relief(0,0xad7960,k*.212f,.14f+ht*.5f,.261f,.082f,ht,.053f);
  }
  for(int s=-1;s<=1;s+=2){
   relief(0,cap,.686f*s,.56f,.254f,.141f,.89f,.105f);
   relief(0,gold,.686f*s,.951f,.266f,.202f,.09f,.132f);
   relief(0,0x624458,.68f*s,.24f,.27f,.22f,.28f,.146f);
   relief(0,cap,.455f*s,1.112f,.258f,.52f,.13f,.099f,-s*.54f);
  }
  relief(0,cap,0,1.215f,.258f,.493f,.135f,.099f);
  relief(0,gold,0,1.208f,.323f,.204f,.204f,.066f,.7854f);
  for(int k=0;k<2;k++)relief(0,navy,0,.405f+k*.40f,.301f,1.19f,.067f,.05f);

  for(int j=0;j<5;j++)for(int i=0;i<=cols;i++){
   float pitch=2*w/cols,u=-w+(i+.5f*(1-j%2))*pitch;
   if(u>w-.01f||u<-w+.01f)continue;
   block(0,stone[(j*7+i*3+side)%5],u,.27f+.245f*j,0,pitch-.008f,.24f,.42f);
  }
  block(0,0x795867,0,.14f,0,2*w,.24f,.56f);
  block(0,0x865763,0,1.34f,0,2*w,.095f,.49f);
  block(0,cap,0,1.445f,0,2*w,.135f,.54f);
  int n=side%2?10:12;
  for(int i=1;i<n;i++){
   float x=w*(2.f*i/n-1);
   block(0,0xd69c8f,x,1.615f,0,.44f,.26f,.44f);
   block(0,cap,x,1.746f,0,.49f,.09f,.49f);
  }
  // Twin enamel pennants and brass lanterns flank the climbing stretch.
  for(int s=-1;s<=1;s+=2){
   float u=s*1.31f;
   const int banner=side==0?0x20657b:side==1?0x913a53:side==2?0x39487e:0x266c61;
   block(0,banner,u,.98f,.244f,.55f,.81f,.054f);
   block(0,banner,u,.59f,.244f,.385f,.385f,.052f,.7854f);
   block(0,gold,u,1.38f,.267f,.67f,.06f,.08f);
   block(0,gold,u,.94f,.285f,.23f,.23f,.048f,.7854f);
   block(0,gold,u,.678f,.29f,.062f,.30f,.034f);
   block(0,cap,s*2.83f,.77f,0,.34f,1.32f,.61f);
   block(0,navy,s*2.83f,1.05f,.35f,.24f,.52f,.16f);
   block(4,0xffd97b,s*2.83f,1.05f,.455f,.16f,.32f,.16f);
  }
  block(2,0xd09b90,w,1.02f,0,1.04f,2.04f,1.04f);
  block(2,0x835f70,w,.2f,0,1.19f,.32f,1.19f);
  for(int i=0;i<8;i++){
   float b=i*PI*.25f;
   block(4,0xffdf8a,w+.5f*sn(b),1.65f,.5f*cs(b),.123f,.38f,.123f);
  }
  block(2,0x986a6c,w,.53f,0,1.096f,.122f,1.096f);
  block(2,cap,w,.622f,0,1.14f,.071f,1.14f);
  block(7,0x915f67,w,1.33f,0,1.135f,.17f,1.135f);
  block(2,cap,w,1.418f,0,1.15f,.074f,1.15f);
  block(2,cap,w,1.99f,0,1.15f,.18f,1.15f);
  block(2,gold,w,2.115f,0,1.29f,.085f,1.29f);
  block(3,roof,w,2.76f,0,1.39f,1.26f,1.39f);
  block(3,navy,w,2.43f,0,1.43f,.54f,1.43f);
  block(2,gold,w,2.409f,0,1.139f,.067f,1.139f);
  block(2,0x5375a9,w,2.812f,0,.708f,.076f,.708f);
  block(2,gold,w,3.23f,0,.264f,.063f,.264f);
  block(2,gold,w,3.48f,0,.052f,.42f,.052f);
  block(4,0xffdf8a,w,3.74f,0,.145f,.145f,.145f);
  block(0,side%2?0x32a9bb:0xd64163,w+.24f,3.53f,0,.46f,.235f,.05f);
 }
 return count;
}

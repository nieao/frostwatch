// Suspended festival lights, garden borders and moon gate paving.
void ornament(){
 for(int side=-1;side<=1;side+=2){
  for(int i=0;i<38;i++){
   float t=i/37.f,x=side*(1.35f+11*t),y=5.35f-1.37f*sn(t*PI)+.34f*t,z=-6.88f-1.36f*t;
   part(0,0x80563c,x,y,z,.32f,.027f,.034f,0,side*.123f,side*(.03f-.39f*cs(t*PI)));
   if(i%2==0){
    int c=i%6?0xffcc70:0xff8053;
    part(2,0x673e37,x,y-.084f,z,.062f,.16f,.062f);
    part(4,c,x,y-.18f,z,.131f,.17f,.131f);
   }
   if(i%8==3){
    part(2,0xc38938,x,y-.15f,z,.023f,.3f,.023f);
    part(0,0xa02747,x,y-.59f,z,.43f,.67f,.055f,0,.22f);
    part(0,0xa02747,x,y-.91f,z,.304f,.304f,.051f,0,.22f,PI*.25f);
    part(0,0xffcc7d,x,y-.64f,z+.044f,.165f,.165f,.06f,0,.22f,PI*.25f);
   }
  }
  for(int i=0;i<30;i++){
   float z=-6.5f+.58f*i;
   part(0,0xb39177,side*9.98f,.025f,z,.046f,.02f,.54f);
   if(i%3==0)part(0,0xe1ae64,side*9.73f,.025f,z,.21f,.025f,.21f,0,PI*.25f);
   for(int j=0;j<3;j++){
    float x=side*(9.9f-.95f*sn(i*53+j*3));
    part(0,j?0xcc6f53:0xf3b457,x,.029f,z+.45f*sn(3*i+j),.136f,.017f,.071f,0,i*j*1.3f);
   }
  }
  for(int i=0;i<7;i++){
   float x=side*(3.45f+i*1.12f);
   part(7,0x4a3954,x,.26f,11.6f,.72f,.55f,.72f);
   for(int j=0;j<6;j++){
    float dx=.36f*sn(j*3.87f),dz=.36f*cs(j*3.87f);
    part(6,0x186565,x+dx,.6f,11.6f+dz,.54f,.66f,.49f);
    part(6,j%3?0xe0616d:0xffa359,x+dx,.92f,11.6f+dz,.22f,.22f,.22f);
   }
  }
 }
}

// Three staggered rows of revellers, one late arrival. Clock in musical beats.
extern "C" int parade(float t){
 count=over=0;
 // Snow-covered timber bandstand overlooking the castle.
 part(0,0x362035,0,-.24f,13,17,.43f,10);
 for(int j=-26;j<=26;j++)part(0,(j%2)?0x71859e:0x677e9a,j*.32f,.025f,13,.315f,.135f,10);
 for(int j=-8;j<=8;j++){
  part(2,0x482942,j,.65f,8.4f,.12f,1.2f,.12f);
  part(4,0xffce6e,j,1.36f,8.4f,.23f,.26f,.23f);
 }
 part(0,0xa86231,0,1.17f,8.4f,16.4f,.14f,.17f);
 for(int j=0;j<100;j++){
  float a=j*1.426f+t*1.4f,h=6.3f+j*.64f-t*(.69f+.13f*(j%5));h-=__builtin_floorf(h/6.3f)*6.3f;
  part(4,0xf6ce7e,7*sn(j*61.f)+.4f*sn(a),h,11.8f+3*cs(5.73f*j),.041f,.081f,.014f,a,j,a*2);
 }
 float beat=t*2;
 auto smooth=[](float p){p=nightcast::sat(p);return p*p*(3-2*p);};
 const float stop=1-smooth((beat-18.5f)*2);
 const float charge=smooth((t-11.57f)*2.35f);
 for(int row=2;row>=0;--row)for(int j=-row-1;j<=row+1;++j){
  bool lead=!row&&!j,late=row==1&&j==2;
  float delay=(late?.68f:row*.06f)*stop;
  float b=beat-delay;
  float pulse=PI*b;
  float arrive=smooth((b-row*.22f)/3);
  float hop=nightcast::sat(sn((b-15.5f)*PI))*smooth(b-15)*smooth(18.4f-b);
  float sway=sn(pulse*.5f)*.25f*stop;
  float x=j*1.69f+sway+(j==0?0:j<0?-1:1)*.4f*(1-arrive);
  float z=14-row*1.74f-(j<0?-j:j)*.27f-(1-arrive)*2.6f+charge*1.7f;
  float yaw=(.34f*sn(pulse*.5f)-j*.09f)*stop;
  if(b>8&&b<12)yaw+=(j<0?-1:1)*2*PI*smooth((b-8)/4);
  int k=lead?6:late?3:(row+j+5)%4==0?2:1;
  float y=.12f+.27f*hop+.052f*stop*sn(pulse)*sn(pulse);
  float talk=lead&&t>9.64f&&t<11.65f?.13f*(.63f+.37f*sn(22*t)):0;
  part(5,0x161425,x,.106f,z,lead?2.1f:1.26f,.012f,1.04f);
  nightcast::render(k,x,z,yaw,pulse,stop,0,talk,y,10,0,t);
 }
 for(int i=0;i<count;i++)pool[i].m[13]+=4.4f;
 return count;
}

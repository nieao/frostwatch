#define main bakePaths
#include "bake.cpp"
#undef main
int main(){
 FILE*f=fopen("castle.vox","rb");if(!f||fread(vox,1,sizeof vox,f)!=sizeof vox)return 1;fclose(f);
 unsigned char sun[72*48*72];
 for(int i=0;i<72*48*72;i++){
 V o={float((i%72)*2+1),float(i/72%48*2+1),float(i/3456*2+1)},n;
 Pixel h;int cnt=0;
 for(int j=0;j<8;j++){
 V p=o+sphere()*.84f;if(!trace(p,(V{-11,8,-18}.unit()+sphere()*.019f).unit(),n,h))cnt++;}
 sun[i]=cnt*255/8;
 }
 f=fopen("sun.bin","wb");fwrite(sun,1,sizeof sun,f);fclose(f);
}

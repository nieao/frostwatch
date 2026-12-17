#include <cmath>
#include <cstdio>
#include <algorithm>
struct V{float x,y,z;
 V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}
 V operator*(float t)const{return{x*t,y*t,z*t};}
 V operator*(V b)const{return{x*b.x,y*b.y,z*b.z};}
 float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V unit()const{return *this*(1/sqrtf(dot(*this)+1e-12f));}
};
struct Pixel{unsigned char r,g,b,a;};
Pixel vox[144*96*144],out[72*48*72];
unsigned seed=9487;
float rnd(){seed^=seed<<13;seed^=seed>>17;seed^=seed<<5;return (seed>>8)/16777216.f;}
V sphere(){float y=2*rnd()-1,a=6.2831853f*rnd(),r=sqrtf(1-y*y);return {r*cosf(a),y,r*sinf(a)};}
bool trace(V &p,V d,V &n,Pixel &s){
 int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);
 int a=d.x>0?1:-1,b=d.y>0?1:-1,c=d.z>0?1:-1;
 float dx=1/(fabsf(d.x)+1e-10f),dy=1/(fabsf(d.y)+1e-10f),dz=1/(fabsf(d.z)+1e-10f);
 float X=((a>0?x+1:x)-p.x)*a*dx,Y=((b>0?y+1:y)-p.y)*b*dy,Z=((c>0?z+1:z)-p.z)*c*dz,t;
 for(int i=0;i<400;i++){
 if(X<Y&&X<Z){t=X;X+=dx;x+=a;n={-float(a),0,0};}
 else if(Y<Z){t=Y;Y+=dy;y+=b;n={0,-float(b),0};}
 else{t=Z;Z+=dz;z+=c;n={0,0,-float(c)};}
 if(x<0||x>=144||z<0||z>=144||y>=96)return false;
 s=y<=0?Pixel{178,202,218,1}:vox[x+144*(y+96*z)];
 if(s.a){p=p+d*t+n*.012f;return true;}
 }return false;
}
int main(){
 FILE*f=fopen("castle.vox","rb");if(!f||fread(vox,1,sizeof vox,f)!=sizeof vox)return 1;fclose(f);
 V sun=V{-11,8,-18}.unit();constexpr int N=128;
 for(int i=0;i<72*48*72;i++){
 V o={float((i%72)*2+1),float(i/72%48*2+1),float(i/3456*2+1)};
 V sum{};float open=0;
 for(int j=0;j<N;j++){
 V p=o+sphere()*.45f,d=sphere(),n,weight={1,1,1};Pixel s;
 if(d.y>0)open+=2;
 for(int k=0;k<3;k++){
 if(!trace(p,d,n,s)){
 if(k)sum=sum+weight*V{.27,.41,.64};
 break;}
 if(!k&&d.y>0)open-=2;
 if(s.a==2){sum=sum+weight*V{5.8,2.1,.42};break;}
 weight=weight*V{s.r/255.f,s.g/255.f,s.b/255.f};
 V l=(sun+sphere()*.032f).unit(),q=p,tmp;Pixel hit;
 float a=n.dot(l);if(a>0&&!trace(q,l,tmp,hit))sum=sum+weight*V{2.8,1.61,.76}*a;
 d=(n+sphere()).unit();
 }
 }
 auto pack=[](float x){return (unsigned char)std::min(255.f,180.f*sqrtf(std::max(0.f,x/N)));};
 out[i]={pack(sum.x),pack(sum.y),pack(sum.z),(unsigned char)std::min(255.f,255*open/N)};
 }
 f=fopen("frost.bin","wb");fwrite(out,1,sizeof out,f);fclose(f);printf("%d paths, 3 bounces\n",72*48*72*N);
}

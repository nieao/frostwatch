#pragma once
float hud[32];
namespace siege {
float falls41[513];
struct Mob {
    float x,z,vx,vz,yaw,gait,hurt,bite,wind,walk;
    int hp,kind,dashId;float power,recover;
    bool flying,aimHero;
} m[40];
struct Puff {float x,z,t,life;int type;} p[64];
float px,pz,yaw,gait,walk,hp,gate,burst,dash,run,ux,uz,swat,immune,chain,elapsed,spawn,rest,frost,cd[4],flash[4];
int wave,kills,combo,best,score,result,left,hits,dashes,events,serial,chains;
Mob *held;float grip,holdTime,chill,bell;
int chimes,heals;
float bodySize(int k){return k==2?1.17f:k==3?.86f:k==4?1.04f:k==6?1.48f:1;}
int health(int k){return k==6?20:k==2?6:k==3?2:k==1?3:4;}
float sq(float a){return a*a;}
float clip(float a,float lo,float hi){return a<lo?lo:a>hi?hi:a;}
float dec(float a,float dt){return a>dt?a-dt:0;}
float face(float x,float z){
    float a=x<0?-x:x,b=z<0?-z:z;
    float t=a>b?b/(a+.00001f):a/(b+.00001f);
    float ang=t*(PI*.25f+.273f*(1-t));
    if(a>b)ang=PI*.5f-ang;
    if(z<0)ang=PI-ang;
    return x<0?-ang:ang;
}
void puff(int k,float x,float z,float life=.36f){
    Puff &q=p[events++%64];q.type=k;q.x=x;q.z=z;q.t=0;q.life=life;
}
float X(int i){return i%2?6:-6;}
float Z(int i){return i<2?-3:3;}
int nearDevice(){
    for(int i=0;i<4;i++)if(sq(px-X(i))+sq(pz-Z(i))<=6.76f)return i;
    return -1;
}
int count(){int n=0;for(auto &a:m)n+=a.hp>0;return n;}
int total(){return 6+wave*6;}
void status(){
    int id=nearDevice();
    hud[0]=hp;hud[1]=gate;hud[2]=wave;hud[3]=kills;hud[4]=combo;hud[5]=score;
    hud[6]=burst;hud[7]=dash;hud[8]=id;hud[9]=id<0?0:cd[id];hud[10]=result;
    hud[11]=px;hud[12]=pz;hud[13]=count();hud[14]=hud[13]+left;hud[15]=elapsed;
    hud[16]=best;hud[17]=total();hud[18]=rest;hud[19]=hits;hud[20]=grip;hud[22]=frost;hud[21]=chains;
    hud[23]=chill;hud[24]=bell;hud[25]=chimes;hud[26]=heals;hud[27]=0;
    for(auto &a:m)if(a.kind==6&&a.hp>0)hud[27]=a.hp;
}
void summon(){
    for(auto &a:m)if(a.hp<=0){
        int n=serial++;
        int v=(n*31+wave*11)%19;
        bool side=n%3==2;
        a.x=side?(n%2?10:-10):float(v-9);
        a.z=side?float(v%10-3):8;
        a.kind=(n%6==4|| (wave==3&&n%6==1))?2:(n%4==3|| (wave>1&&n%5==0))?3:1;
        if(wave==2&&n%7==0)a.kind=4;
        if(wave==2&&n==19)a.kind=5;
        if(wave==3&&n%7==3)a.kind=5;
        if(wave==3&&n%7==4)a.kind=4;
        if(n==44)a.kind=6;
        a.hp=health(a.kind);a.power=1.25f;a.recover=0;
        a.yaw=face(-a.x,-7-a.z);a.gait=n*1.6f;
        a.vx=a.vz=a.hurt=a.bite=a.wind=0;a.walk=1;a.dashId=-1;
        a.flying=a.aimHero=false;left--;return;
    }
}
void hit(Mob &a,int damage,float dx,float dz,float force,bool launch){
    if(a.hp<=0)return;
    float scale=force/(sqrtf(dx*dx+dz*dz)+.001f)*(a.kind==2?.62f:a.kind==6?.28f:1);
    a.vx=dx*scale;a.vz=dz*scale;a.hurt=.33f;a.wind=a.recover=0;a.flying=launch;
    a.hp-=damage;hits++;score+=10;
    if(a.hp<=0){
        kills++;combo++;if(combo>best)best=combo;chain=3.5f;score+=100+20*combo;
        puff(6,a.x,a.z,.55f);
        float* out=falls41+1+((kills-1)%64)*8;
        falls41[0]=kills;out[0]=kills*317;out[1]=a.kind;out[2]=a.x;out[3]=.93f;out[4]=a.z;out[5]=(kills+int(elapsed*17))%3;out[6]=elapsed;
        static int chainDepth=0;
        if(chainDepth<2){
         chainDepth++;int limit=chainDepth==1?2:1;
         for(auto &o:m)if(o.hp>0&& &o!=held&&sq(o.x-a.x)+sq(o.z-a.z)<3.61f){
          hit(o,1,o.x-a.x,o.z-a.z,6,true);if(!--limit)break;
         }
         chainDepth--;
        }
    }else puff(0,a.x,a.z);
}
void tick(float dt,float dx,float dz,int b){
    if(result)return;
    grip=dec(grip,dt);
    if(held&&(holdTime+=dt)>3){held=nullptr;grip=1.6f;}
    elapsed+=dt; chill=dec(chill,dt);bell=dec(bell,dt);
    for(auto &q:p)if(q.t<q.life)q.t+=dt;
    for(int i=0;i<4;i++){cd[i]=dec(cd[i],dt);flash[i]=dec(flash[i],dt);}
    frost=dec(frost,dt);burst=dec(burst,dt);dash=dec(dash,dt);run=dec(run,dt);
    bool contact=swat>.38f&&swat-dt<=.38f;swat=dec(swat,dt);immune=dec(immune,dt);chain=dec(chain,dt);if(!chain)combo=0;
    if(rest>0){
        rest=dec(rest,dt);
        if(!rest){wave++;left=total();spawn=0;}
    }
    spawn=dec(spawn,dt);
    if(left&&!spawn){summon();spawn=1.4f-.24f*wave;}
    float d=sqrtf(dx*dx+dz*dz);
    if(d>1){dx/=d;dz/=d;d=1;}
    if(!run&&d>.05f){ux=dx/d;uz=dz/d;if(swat<.16f)yaw=face(dx,dz);}
    if((b&2)&&!dash){dash=2;run=.18f;immune=.35f;dashes++;yaw=face(ux,uz);}
    float pace=chill?3.6f:6;
    walk=run?.26f:d;gait+=dt*(walk?pace*5.6f:1.8f);
    px=clip(px+dt*(run?ux*21:dx*pace),-10,10);
    pz=clip(pz+dt*(run?uz*21:dz*pace),-7,8);
    if(run&&int(run*24)!=int((run+dt)*24))puff(2,px,pz,.25f);
    int id=nearDevice();
    if((b&4)&&id>=0&&!cd[id]){
        cd[id]=12;flash[id]=1;
        if(id<2){hp=clip(hp+20,0,100);gate=clip(gate+20,0,100);puff(3,px,pz,.9f);puff(3,0,-7,.9f);}
        else {frost=4;puff(4,X(id),Z(id),1);}
    }
    bool boom=(b&1)&&!burst;
    if(boom){burst=6;immune=.45f;puff(1,px,pz,.6f);}
    Mob *target=nullptr;float nearest=2.35f*2.35f;
    for(auto &a:m)if(a.hp>0&& &a!=held){
        float x=a.x-px,z=a.z-pz,r=x*x+z*z;
        if(boom&&r<=25)hit(a,4,x,z,17,true);
        if(a.hp>0&&run&&a.dashId!=dashes&&r<2.25f){a.dashId=dashes;hit(a,2,ux,uz,14,true);}
        if(a.hp>0&&r<=nearest){target=&a;nearest=r;}
    }
    if(target&&!swat&&!run){
        yaw=face(target->x-px,target->z-pz);swat=.48f;
    }
    if(contact&&!run){
        for(auto &a:m)if(a.hp>0&& &a!=held){
            float x=a.x-px,z=a.z-pz;
            if(x*x+z*z<=5.53f&&x*sn(yaw)+z*cs(yaw)>=-.05f)hit(a,2,x,z,6,true);
        }
    }
    for(auto &a:m)if(a.hp>0&& &a!=held){
        a.hurt=dec(a.hurt,dt);a.bite=dec(a.bite,dt);a.recover=dec(a.recover,dt);a.walk=0;
        a.x+=dt*a.vx;a.z+=dt*a.vz;a.vx*=1-6*dt;a.vz*=1-6*dt;
        for(auto &o:m)if(&a!=&o&& &o!=held&&o.hp>0){
            float x=o.x-a.x,z=o.z-a.z,r=x*x+z*z;
            if(r>1)continue;
            if(a.flying&&a.hurt>.12f&&!o.hurt&&x*a.vx+z*a.vz>1){
                a.flying=false;chains++;hit(o,2,x,z,8,true);
            }
            if(r<.75f){float push=dt*5*(.87f/(sqrtf(r)+.001f)-1);a.x-=push*x;a.z-=push*z;}
        }
        a.x=clip(a.x,-10,10);a.z=clip(a.z,-7,8);
        // Two bells at the gate respond only to airborne enemies.
        if(!bell && a.flying && a.hurt>0 && sq((a.x<0?-a.x:a.x)-2.76f)+sq(a.z+6.8f)<1.7f){
          bell=8;chimes++;score+=250;puff(1,a.x,a.z,.75f);
          for(auto &o:m)if(o.hp>0&& &o!=held&&sq(o.x-a.x)+sq(o.z-a.z)<30)hit(o,3,o.x-a.x,4,13,true);
          if(a.hp<=0)continue;
        }
        if(a.hurt||frost)continue;
        a.power=dec(a.power,dt);
        if(!a.power&&a.kind==5){
          for(auto &o:m)if(&o!=&a&&o.hp>0&& &o!=held&&o.hp<health(o.kind)&&sq(o.x-a.x)+sq(o.z-a.z)<15){
            o.hp++;heals++;puff(3,o.x,o.z,.52f);a.power=2.8f;break;
          }
        }
        if(!a.power&&a.kind==4&&sq(a.x-px)+sq(a.z-pz)<14){
          if(!immune)chill=1.65f;
          puff(4,a.x,a.z,.68f);a.power=4;
        }
        float q=sq(px-a.x)+sq(pz-a.z),g=sq(a.x)+sq(a.z+7);
        bool quake=(a.kind==2&&wave>=2)||a.kind==6;
        bool hero=a.wind?a.aimHero:(q<sq(a.kind==3?4.5f:quake?2.25f:2.8f)&&g>2);
        float x=(hero?px:0)-a.x,z=(hero?pz:-7)-a.z;
        float dist=sqrtf(x*x+z*z);
        if(a.wind){
            a.wind=dec(a.wind,dt);
            if(!a.wind){
                a.bite=.95f;a.recover=.24f;
                if(hero&&dist<1.8f&&!immune){hp=dec(hp,a.kind==6?24:a.kind==2?16:9);immune=.52f;puff(0,px,pz);}
                if(!hero&&dist<(quake?5.8f:2.f)){
                    gate=dec(gate,a.kind==6?14:quake?9:a.kind==2?12:5);puff(5,0,-7);
                    if(quake){a.bite=1.7f;for(int i=1;i<=5;i++)puff(5,a.x+x*.17f*i,a.z+z*.17f*i,.1f*i);}
                }
            }
        }else if(dist>(hero?1.12f:quake?5.5f:1.35f)){
            float speed=(a.kind==3?2.55f:a.kind==6?.76f:a.kind==2?1.04f:1.45f)+wave*.12f;
            a.x+=x/dist*speed*dt;a.z+=z/dist*speed*dt;a.yaw=face(x,z);
            a.walk=1;a.gait+=dt*speed*5.6f/bodySize(a.kind);
        }else if(!a.bite){a.wind=.48f;a.aimHero=hero;a.yaw=face(x,z);}
    }
    if(!hp||!gate)result=2;
    else if(!left&&!count()&&!rest){
        if(wave==3)result=1;
        else {rest=3;burst=dash=0;hp=clip(hp+12,0,100);}
    }
}
}
void reset(){
    using namespace siege;
    for(auto &a:m)a.hp=0;
    for(auto &q:p)q.t=q.life=0;
    for(int i=0;i<4;i++)cd[i]=flash[i]=0;
    held=nullptr;grip=chill=bell=0;chimes=heals=0;
    px=pz=yaw=gait=walk=burst=dash=run=ux=swat=immune=chain=elapsed=rest=frost=0;
    hp=gate=100;uz=1;spawn=1.5f;
    falls41[0]=0;
    kills=combo=best=score=result=hits=dashes=events=serial=chains=0;
    wave=1;left=total();
    for(int i=0;i<5;i++)summon();
    status();
}
void step(float dt,float dx,float dz,int buttons){
    if(!(dt>0))return;
    dt=siege::clip(dt,0,.25f);
    while(dt>0){float h=dt>.01667f?.01667f:dt;siege::tick(h,dx,dz,buttons);dt-=h;}
    siege::status();
}
void drawGame(){
    using namespace siege;
    for(int i=0;i<4;i++)device(i,X(i),Z(i),cd[i],flash[i]);
    if(held)actor(held->kind,held->x,held->z,held->yaw,elapsed*12,1,.6f,0,1.3f);
    actor(0,px,pz,yaw,gait,walk,immune/.52f,swat>.38f?clip((.48f-swat)*5,0,.5f):1-swat*(.5f/.38f),run?.2f*sn(run*PI/.18f):0);
    for(auto &a:m)if(a.hp>0&& &a!=held){
        actor(a.kind,a.x,a.z,a.yaw,a.gait,a.walk,a.hurt/.33f,a.wind?.5f-a.wind/.96f:a.recover?1-a.recover/.48f:0,a.hurt?.28f*sn(a.hurt*PI/.33f):0);
        if(frost)fx(4,a.x,a.z,.045f);
    }
    for(auto &q:p)if(q.t<q.life)fx(q.type,q.x,q.z,q.t/q.life);
}
int grab(float x,float z){
    using namespace siege;
    if(result||grip||held)return 0;
    float bestR=1.6f*1.6f;
    for(auto &a:m)if(a.hp>0){
        float r=sq(a.x-x)+sq(a.z-z);
        if(r<bestR){bestR=r;held=&a;}
    }
    if(!held)return 0;
    if(held->kind==6){held=nullptr;return 0;}
    holdTime=held->wind=held->vx=held->vz=0;
    return 1;
}
void drag(float x,float z){
    using namespace siege;
    if(!held||result)return;
    held->x=clip(x,-10,10);held->z=clip(z,-7,8);
}
void fling(float vx,float vz){
    using namespace siege;
    if(!held||result)return;
    Mob &a=*held;
    held=nullptr;grip=1.6f;
    float speed=sqrtf(vx*vx+vz*vz);
    if(speed<.1f){vx=0;vz=1;}
    hit(a,1,vx,vz,clip(speed,16,32),true);
    status();
}

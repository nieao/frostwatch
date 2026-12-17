#pragma once
namespace nightcast {
inline float scale(int k){return k==6?1.48f:!k?1.f:.86f*(k==2?1.17f:k==3?.86f:k==4?1.04f:1.f);}
inline float angle(float a,float b){
    float v=a<0?-a:a;
    bool raised=b<0;
    if(raised)b=-b;
    if(v+b<1.e-7f)return 0;
    bool steep=v>b;
    float t=steep?b/v:v/b;
    float r=t*(.78539816f+.273f*(1.f-t));
    if(steep) r=1.5707963f-r;
    if(raised)r=3.14159265f-r;
    return a<0?-r:r;
}
inline float sat(float a){return a<0?0:a>1?1:a;}
}
namespace nightcast {
// Returns height relative to a climber moving up 0.64 body units per cycle.
// The second half-cycle is a stance interval at a fixed world height.
inline float grip(float cycle,int side,float &lift){
    float u=cycle+(side>0?.5f:0); if(u>=1)u-=1;
    float v=u<.5f?2*u:2*u-1;
    lift=u<.5f?16*v*v*(1-v)*(1-v):0;
    return .16f*(u<.5f?-1-2*v+4*v*v*(3-2*v):1-2*v);
}
inline float fade(float v){
    v=sat(v);return v*v*(3-2*v);
}
inline void render(int kind,float x,float z,float yaw,float phase,float walk,float hit,float action,float y,int pose,int damage,float progress){
    if(pose!=10)progress=sat(progress);hit=sat(hit);walk=sat(walk);
    const bool hanging=pose==1,flip=pose==2,climb=pose==3||pose==8||pose==9,slug=pose==4,seated=pose==5,roaring=pose==6;
    const bool flinch=pose==7;
    // Only spend the extra three instances on scripted beats. Ordinary
    // crowds reuse the original rig, even when the camera is in orbit.
    const bool featured=pose!=0;
    const float lunge=slug?fade((progress-.18f)/.28f)*fade((1-progress)/.45f):0;
    const float dodge=flinch?fade(progress/.23f)*fade((1-progress)/.69f):0;
    const float crouch=seated?fade(progress/.18f)*fade((1-progress)/.21f):0;
    const float fold=seated?fade((progress-.115f)/.185f)*fade((.895f-progress)/.215f):0;
    const float sway=hanging?sn(progress*12.56637f)*.074f+.107f*fade((progress-.76f)/.24f):0;
    const float kick=hanging?fade(progress/.18f)*fade((1-progress)/.22f):0;
    if(slug)action=progress;
    // Keep the receiver neutral until contact. The recoil envelope drives the
    // torso instead of an immediate hit-induced jump on that exact frame.
    if(flinch)hit=0;
    if(flinch||slug||flip)walk=0;
    if(hanging||climb||seated||roaring){walk=0;action=0;}
    const float roar=roaring?sn(3.14159265f*progress):0;
    // Offset the head and accessories slightly behind the hands. Keep
    // the contacts in the IK solution independent of the flourish.
    float follow=0,flutter=0;
    if(featured){
        const float envelope=sn(progress*3.14159265f);
        follow=sn(progress*12.56637f-.81f)*envelope;
        flutter=sn(progress*22.4f-1.35f)*envelope;
    }
    const float cartwheel=flip?6.2831853f*(progress-.067f*sn(progress*6.2831853f)):0;
    const float ct=flip?cs(cartwheel):1,st=flip?sn(cartwheel):0;
    const bool hero=!kind,heavy=kind==2,quick=kind==3,ice=kind==4,med=kind==5,king=kind==6;
    const float size=nightcast::scale(kind);
    // Inner keep: a fixed contact plane in character space. The old
    // outer wall is fixed in world space, including for the giant.
    const bool siege=pose==8,inner=siege||pose==9,mallet=heavy||king;
    const float wall=inner?.36f:.36f/size;
    const float prep=siege?fade(progress/(mallet?.44f:quick?.33f:.48f))*fade((.70f-progress)/(mallet?.22f:quick?.26f:.145f)):0;
    const float slam=siege?fade((progress-(quick?.45f:.54f))/(quick?.25f:.16f))*fade((.90f-progress)/.18f):0;
    const float recoil=siege?fade((progress-.72f)/.1f)*fade((1-progress)/.18f):0;
    const float bob=siege?recoil*sn((progress-.72f)*40):0;
    float c=cs(yaw),s=sn(yaw);
    // The support actor folds around the pelvis. Keep feet planted.
    float spine=fold*1.5707963f,spSin=sn(spine),spCos=cs(spine),pivotY=0;
    bool torso=false;
    auto p=[&](int sh,int col,float a,float b,float d,float w,float h,float l,float pitch=0,float roll=0){
        if(torso&&seated){
            float b0=b-pivotY;
            b=pivotY+b0*spCos-d*spSin;
            d=b0*spSin+d*spCos;pitch+=spine;
        }
        if(flip){
            float pivot=b-.92f;
            b=.92f+pivot*ct-d*st;
            d=pivot*st+d*ct;
            pitch+=cartwheel;
        }
        part(sh,col,x+(a*c+d*s)*size,y+b*size,z+(d*c-a*s)*size,w*size,h*size,l*size,pitch,yaw,roll);
    };
    auto limb=[&](int col,float a,float b,float d,float e,float f,float width){
        float h=b-e,l=f-d;
        p(2,col,a,(b+e)*.5f,(d+f)*.5f,width,sqrtf(h*h+l*l)+.028f,width,-nightcast::angle(l,h));
    };
    constexpr int gold=0xffbc47,brass=0xb47432,red=0xd62946,dark=0x201c36,ivory=0xfff2d1;
    int trim=hero||king?gold:heavy?0xa8c0d7:quick?0xffb437:ice?0xb5f8ff:med?ivory:0xb89fd1;
    int coat=hero?0x284873:heavy?0x384461:quick?0x9c292b:ice?0x155da8:med?0x148772:king?0x581243:0x493c51;
    if(pose==10&&!king)coat=0x1e2135;
    int skin=hero?0xffbb85:heavy?0x729088:quick?0x819678:ice?0x89a3aa:med?0x91a58b:king?0x786b80:0x7f8875;
    int glow=hero?0x8afaff:heavy?0xff7b36:quick?0xffde47:ice?0xe2ffff:med?0x76ffae:king?0x81ffd7:0xffc478;
    float pulse=sn(phase),swing=pulse*walk,step=cs(phase)*walk;
    // Wind-up, extension and a slower recovery.
    float strike=sn(3.14159265f*action); strike*=strike;
    float wind=nightcast::sat(sn(6.2831853f*action))*nightcast::sat(1-2*action);
    if(slug){
        strike=lunge;
        wind=fade(progress/.145f)*fade((.38f-progress)/.235f);
    }
    const bool dance=pose==10;
    const float snap=dance?sn(phase*2-.75f)*walk:0;
    float hip=.618f+.049f*step*step-.073f*hit-.048f*strike;
    if(dance)hip-=.061f*(1+snap);
    float breath=sn(phase*.5f)*(1-walk);
    float chest=hip+.32f+.018f*breath+.009f*swing;
    float lean=(hero?.018f:quick?.22f:king?.052f:.124f)+strike*.155f-hit*.29f-.099f*wind;
    if(hanging||climb){
        hip=.615f;chest=hanging?1.002f+.019f*sn(progress*12.56637f):.94f;
        lean=hanging?.012f+sway*.3f:.018f;
    }
    if(inner){
        hip+=.026f*pulse*(pose==9)-.052f*prep-.032f*slam;
        chest=hip+.325f+.052f*prep-.044f*slam+.029f*bob;
        lean-=.117f*prep+.052f*recoil;
    }
    if(seated){
        hip=.618f-.293f*crouch;chest=hip+.32f;lean=-.071f*(1-fold);
    }
    if(slug)lean=.08f+.24f*lunge-.164f*wind;
    if(flinch)lean-=.241f*dodge;
    if(flip)lean+=.121f*st*st;
    pivotY=hip;
    if(roaring){chest+=.082f*roar;lean-=.102f*roar;}
    float hx=(hero?.026f:.053f)*step,hy=chest+.571f-.085f*hit,hz=lean*1.47f;
    float tilt=(hero?.023f:.10f)*(1.f+swing)+.17f*hit;
    if(seated){tilt+=.17f*sn(progress*13)*crouch;hz-=.136f*fold;}
    if(hanging){hz=-.166f+sway*.156f;tilt=.061f*sn(progress*19);}
    if(climb){hz=wall-.435f;tilt=.056f*step;}
    if(inner){
        hx+=siege?.092f*prep+.067f*slam:.061f*pulse;
        hz-=.11f*prep+.056f*recoil;
        tilt+=siege?.25f*prep-.24f*slam+.139f*bob:.081f*pulse;
    }
    if(flinch){tilt-=.48f*dodge;hx+=.15f*dodge;hy+=.07f*dodge;}
    if(slug)tilt-=.17f*lunge;
    if(flip)tilt+=.32f*st;
    if(roaring)tilt+=.16f*roar*sn(progress*34);
    if(featured){
        const float weight=climb?.026f:hanging?.053f:slug?.088f:.139f;
        tilt+=weight*follow;
        if(!climb&&!hanging)hy+=.022f*flutter;
    }
    if(dance){
        hx+=.062f*swing;hy+=.043f*snap;tilt+=.25f*swing-.12f*snap;
        lean+=.043f*snap;
    }
    float wide=king?1.37f:heavy?1.24f:quick?.89f:1;
    // Feet traverse the stance segment at constant world speed. During
    // recovery a cubic joins the planted endpoints with matching velocity.
    float cycle=phase*.159154943f; cycle-=__builtin_floorf(cycle);
    if(siege)cycle=0; // staggered feet remain planted throughout the loop
    for(int side=-1;side<=1;side+=2){
        float u=cycle+(side==1?.25f:.75f);if(u>=1)u-=1;
        float v=u<.5f?2*u:2*u-1;
        float lift=u<.5f?16*v*v*(1-v)*(1-v)*walk:0;
        float foot=walk*.28049934f*(u<.5f?-1-2*v+4*v*v*(3-2*v):1-2*v);
        float ankle=.11f+lift*(quick?.206f:.154f),a=.139f*side;
        if(dance){
            const float kick=sat(side*swing);
            foot+=.42f*kick;ankle+=.21f*kick;a+=.11f*side*kick;
        }
        if(hanging){
            foot=-.081f+.161f*side*sn(phase+progress*19)*kick+sway;
            ankle=.13f+.08f*(1+side*cs(phase+progress*19))+.055f*(1-kick);
        }
        if(climb){
            float clear;
            ankle=.295f+grip(cycle,-side,clear);
            foot=wall-.229f-.148f*clear;
        }
        if(seated){ankle=.11f;foot=crouch*(.296f-.518f*fold);a*=1+.27f*crouch;}
        if(flip){ankle=.11f+.243f*st*st;foot=.21f*st*side;}
        if(slug)foot-=side*.158f*lunge;
        float dh=hip-ankle,len=sqrtf(dh*dh+foot*foot);
        float bend=sqrtf(.302f*.302f-len*len*.25f)/len;
        float ky=(hip+ankle)*.5f+foot*bend,kz=foot*.5f+dh*bend;
        if(inner&&kz>.242f)kz=.242f;
        p(1,dark,a,ankle,foot+.042f,.222f,.22f,.34f);
        limb(0x34314b,a,hip,0,ky,kz,.166f);
        limb(0x392540,a,ky,kz,ankle,foot,.172f);
        p(1,trim,a,ky,kz+.025f,.192f,.166f,.185f);
        p(1,hero?brass:coat,a,ankle-.055f,foot+.046f,.236f,.11f,.354f);
        p(1,hero||heavy?trim:coat,a,ankle+.015f,foot+.121f,.215f,.134f,.207f);
        p(2,coat,a,ankle+.079f,foot,.20f,.066f,.20f);
    }
    torso=true;
    p(7,coat,0,chest,lean,.57f*wide,.616f,.43f,lean);
    p(2,dark,0,hip+.105f,lean*.42f,.586f*wide,.117f,.47f);
    p(0,trim,0,hip+.105f,lean*.42f+.237f,.134f,.11f,.034f,0,.7854f);
    p(1,hero?red:coat,0,chest+.247f,lean,.689f*wide,.223f,.549f);
    p(1,trim,0,chest+.19f,lean+.25f,.184f,.192f,.081f);
    p(4,glow,0,chest+.19f,lean+.29f,.105f,.11f,.064f);
    float toyY=chest+.13f,toyZ=lean-.32f;
    for(int side=-1;side<=1;side+=2){
        float a=side*.322f*wide,b=chest+.161f+.022f*step*side;
        if(heavy){
            for(int i=0;i<3;i++)
                p(0,i==1?0x677c96:0x4c6380,side*.131f,chest+.105f-.089f*i,lean+.205f,.253f,.082f,.074f,lean,side*.17f);
        }else if(med){
            p(0,ivory,0,chest-.014f,lean+.219f,side>0?.069f:.196f,side>0?.196f:.069f,.036f,lean);
        }else if(ice||king){
            for(int i=0;i<3;i++)p(1,trim,side*(.081f+i*.047f),chest+.094f+i*.026f,lean+.21f-i*.017f,.056f,.056f,.056f);
        }else if(quick){
            p(0,trim,0,chest+.043f*side,lean+.217f,.05f,.165f,.036f,lean,side*.75f);
        }else p(0,trim,side*.107f,chest+.033f,lean+.193f,.042f,.283f,.041f,lean,side*.315f);
        if(damage>=2&&side==1){
            // Wooden socket and brass toy snap.
            p(1,coat,a,b,lean,.228f,.224f,.221f);
            p(2,brass,a+.102f,b,lean,.125f,.09f,.125f,0,1.571f);
            continue;
        }
        float rest=hero?-.078f:quick?-.22f:med?.33f-side*.36f:ice?.86f+side*.26f:king?.27f:heavy?.59f:.91f;
        float upper=rest-side*swing*(hero||quick?.72f:king||heavy?.19f:.31f);
        upper+=(1.49f-upper)*strike-.82f*hit-.46f*wind+.11f*breath;
        float lower=upper+(hero?.84f:quick?1.13f:med?.77f:king?.48f:.29f)*(1-strike)+.16f*step*side;
        if(slug&&side>0)upper-=1.56f*strike,lower-=.85f*strike;
        if(flinch){upper+=dodge*(.57f+side*.83f);lower+=dodge*(.95f+side*.66f);}
        if(roaring){upper+=(2.06f+side*.16f)*roar;lower+=(2.11f-side*.18f)*roar;}
        if(flip){upper+=.74f*side*st;lower+=.93f*side*st;}
        if(seated){upper=.19f+.54f*crouch;lower=1.36f+1.54f*fold;}
        if(featured&&!hanging&&!climb&&!seated){
            const float trail=side*(flip?.36f:flinch?.26f:.12f);
            upper+=trail*follow*(1-lunge);
            lower+=trail*flutter*(1-lunge);
        }
        if(dance){
            float wave=side*swing;
            upper=.83f+.91f*wave+.23f*snap;
            lower=1.89f+.76f*wave+.21f*snap;
            if(progress>=9.5f){upper=king?1.25f:.42f;lower=king?1.57f:1.09f;}
        }
        float ey=b-.283f*cs(upper),ez=lean+.283f*sn(upper);
        float wy=ey-.295f*cs(lower),wz=ez+.295f*sn(lower);
        if(slug&&side<0){
            a+=(-.245f-a)*strike;
            wy+=(1.16f-wy)*strike;wz+=(1.18f-wz)*strike;
            ey+=(1.035f-ey)*strike;ez+=(.746f-ez)*strike;
            // Match the stretched sleeve cuff to its actual forearm direction.
            lower=nightcast::angle(wz-ez,ey-wy);
        }
        if(hanging||climb){
            a=side*((heavy||king)?.44f:.40f);
            float clear=0;
            wy=hanging?1.62f:1.366f+grip(cycle,side,clear);
            wz=hanging?.27f:wall-.108f-.143f*clear;
            if(siege&&side<0){
                // Three separate silhouettes: a high overhead bounce,
                // a rising moon sweep, and a quick downward palm slap.
                wy=mallet?1.23f+.391f*prep+.098f*recoil:
                   quick?1.34f-.435f*prep+.18f*recoil:1.32f+.235f*prep-.18f*recoil;
                wz=(mallet?.075f:quick?.15f:.252f)-.198f*(1-slam)-.255f*prep-.088f*recoil;
                toyY=wy;toyZ=wz;
                // An explicit elbow pole avoids flipping at a folded wrist.
                ey=.5f*(wy+b)-.196f+.071f*prep;
                ez=.5f*(wz+lean)-.144f-.066f*slam;
                lower=nightcast::angle(wz-ez,ey-wy);
            }else{
            float dy=wy-b,dz=wz-lean;
            float span=sqrtf(dy*dy+dz*dz);
            float bend=sqrtf(.326f*.326f-.25f*span*span)/span;
            ey=(wy+b)*.5f-dz*bend;ez=(wz+lean)*.5f+dy*bend;
            lower=nightcast::angle(wz-ez,wy-ey);
            lower=3.14159265f-lower;
            }
        }
        limb(coat,a,b,lean,ey,ez,.173f);
        p(1,heavy?0x687496:trim,a,b,lean,heavy||king?.475f:.286f,heavy||king?.363f:.236f,heavy||king?.46f:.267f);
        p(1,coat,a,ey,ez,.202f,.202f,.202f);
        limb(hero?brass:skin,a,ey,ez,wy,wz,.153f);
        p(2,trim,a,.68f*wy+.32f*ey,.68f*wz+.32f*ez,.206f,.089f,.206f,-lower);
        float fist=1+(slug&&side<0?.54f*strike:0)+(king&&!inner?.25f:0);
        p(1,hero?gold:skin,a,wy,wz,.212f*fist,.207f*fist,.215f*fist,-lower);
        const float clench=slug&&side<0?strike:roar*.46f;
        const float flare=flip?.92f:flinch?dodge:seated?.48f:0.f;
        if(featured){
            // Counterpose the thumb under the rail or across the knuckles.
            float thu=hanging?-.049f:climb?-.03f:.014f+.067f*clench;
            float tip=hanging?-.058f:climb?.012f:.046f+.064f*clench;
            p(1,hero?ivory:skin,a-side*(.091f+.032f*flare),wy+thu,wz+tip,
              .092f,.108f,.126f,hanging?.83f:-.37f,side*(.36f+.79f*clench));
        }else p(1,hero?ivory:skin,a-side*.091f,wy+.014f,wz+.046f,.089f,.116f,.113f);
        for(int i=-1;i<=1;i++){
            float l=.096f+(hero?.008f:.054f)*(1-i*i*.45f);
            if(hanging){
                // Curl fingertips back toward the rail instead of extending through it.
                float tighten=.012f*flutter*(1-i*i*.5f);
                p(1,skin,a+i*.062f,wy+.065f-.011f*i*i,wz+.038f+tighten,.072f,.148f,.086f,-.63f+.084f*i);
                continue;
            }
            if(climb){
                // Pads slide only during the disengaged half of the climb.
                if(siege&&side<0){
                    bool paw=!quick&&!mallet;
                    p(1,paw?glow:skin,a+i*(paw?.081f+.029f*prep:.052f),
                      wy+(paw?.092f:.043f)-.023f*i*i,wz+(paw?.052f:.071f),
                      .079f,paw?.176f:.104f,paw?.112f:.086f,0,-i*(paw?.31f:.12f));
                    continue;
                }
                float off=side*pulse;
                p(1,skin,a+i*(.069f+.006f*off),wy+.083f-.019f*i*i,wz+.056f,.069f,.156f,.092f,-.12f,-i*.213f);
                continue;
            }
            if(featured){
                const float bend=lower+clench*.41f+.13f*flutter*(i+.35f);
                l=l*(1-.32f*clench)+.042f*clench;
                const float spread=.059f+.035f*flare+.022f*clench;
                p(1,hero?gold:skin,a+i*spread,wy-l*cs(bend),wz+l*sn(bend),
                  .072f+.025f*clench,hero?.089f:.16f-.061f*clench,.087f+.021f*clench,
                  -bend,-i*.39f*flare);
                continue;
            }
            p(1,hero?gold:skin,a+i*.059f,wy-l*cs(lower),wz+l*sn(lower),.069f,hero?.089f:.16f,.086f,-lower);
        }
        if(dance&&side<0){
            // Over-sized carnival props with a brass star and icy, rounded edges.
            float r=-.35f-.44f*swing+.2f*snap;
            auto prop=[&](int sh,int col,float u,float v,float w,float h,float d){
                p(sh,col,a+u*cs(r)-v*sn(r),wy+v*cs(r)+u*sn(r),wz+.034f,w,h,d,0,r);
            };
            prop(2,0x542338,0,.165f,.076f,.84f,.076f);
            prop(1,gold,0,-.25f,.108f,.102f,.108f);
            prop(0,0x8497b6,-.095f,.51f,.36f,.19f,.081f);
            prop(1,0xbceaff,-.27f,.50f,.17f,.39f,.084f);
            prop(4,gold,0,.509f,.122f,.12f,.135f);
        }
        if(heavy||king){
            p(2,trim,a,b-.039f,lean,.484f,.067f,.462f);
            p(3,king?ivory:0x52637c,a+side*.10f,b+.202f,lean,.157f,.243f,.157f,0,-side*.38f);
        }
    }
    if(king){
        for(int j=-1;j<=1;j+=2){
            p(3,gold,j*.365f,chest+.20f,lean-.156f,.267f,.58f,.256f,-.6f,-j*.92f);
            p(1,red,j*.351f,chest+.198f,lean+.195f,.121f,.121f,.079f);
        }
    }
    if(inner&&(quick||mallet)){
        // A plush moon or a striped carnival squeaker. Both buckle onto
        // the coat during the climb, leaving both hands free for grips.
        float ax=siege?(quick?-.40f:-.44f):-.036f,ay=toyY,az=toyZ;
        float tx=ax-.25f,ty=ay+(quick?.11f:.13f),tz=az+(siege?(quick?.12f:.105f):-.056f);
        p(2,0xf7a644,ax-.105f,ay+.055f,(az+tz)*.5f,.088f,.425f,.088f,0,1.105f);
        p(1,0x30c7cb,ax+.038f,ay-.018f,az,.129f,.127f,.126f);
        if(mallet){
            const float squash=1+.13f*slam-.061f*bob;
            p(1,0xff4870,tx,ty,tz,.45f*squash,.407f/squash,.36f);
            for(int i=-1;i<=1;i+=2){
                p(1,0x24cede,tx,ty+i*.191f/squash,tz,.422f*squash,.158f,.351f);
                p(1,0xffd251,tx,ty+i*.244f/squash,tz,.319f*squash,.109f,.282f);
            }
            p(0,0xfff3ae,tx,ty,tz-.166f,.131f,.131f,.033f,0,.7854f);
        }else{
            p(4,0xffdc58,tx,ty,tz,.212f,.312f,.18f);
            for(int i=-1;i<=1;i+=2){
                p(1,0xffbc32,tx+.066f,ty+i*.147f,tz,.157f,.257f,.146f,0,-i*.762f);
                p(4,0xffef9a,tx+.179f,ty+i*.221f,tz,.169f,.082f,.087f,0,i*.267f);
            }
            p(1,dark,tx-.032f,ty+.04f,tz-.085f,.043f,.073f,.035f);
        }
    }
    // Everything from jaw to headgear follows the same roll pivot.
    float co=cs(tilt),si=sn(tilt);
    auto head=[&](int sh,int col,float a,float b,float d,float w,float h,float l,float pitch=0,float roll=0){
        p(sh,col,hx+(a*co-b*si)*.76f,hy+(a*si+b*co)*.91f-.042f,hz+d*.84f,w*.76f,h*.91f,l*.84f,pitch,roll+tilt);
    };
    head(1,skin,0,0,0,.721f,.653f,.682f);
    float blink=nightcast::sat((cs(phase*.41f+2.f)-.988f)*82.f);
    float surprise=(siege?.77f*recoil:hanging?.72f:flip?1.f:flinch?dodge:0);
    float dazed=seated?crouch:flinch?dodge:0;
    float gaze=progress*18.85f;
    float eyeX=.045f*cs(gaze)*dazed,eyeY=.041f*sn(gaze)*dazed+.022f*surprise;
    float grin=(dance?action:0)+.082f*surprise+.035f*dazed;
    float pinch=0;
    if(featured){
        // A gaze lead precedes each reach. Briefly squeeze both eyes on
        // recoil, then open them wider during the recovery.
        const float squeeze=flinch?fade(progress/.087f)*fade((.285f-progress)/.198f):0;
        pinch=sat(squeeze+.94f*slam+.52f*prep+.6f*wind+.4f*lunge+.26f*roar);
        blink=sat(blink*(1-surprise)+pinch*.79f);
        eyeX+=(climb?.022f*sn(phase+.68f):hanging?.027f*follow:slug?-.023f*wind:0);
        eyeY+=climb?.032f:hanging?.016f:flip?.013f*flutter:0;
        grin+=.034f*roar*flutter+.021f*surprise*follow;
    }
    for(int side=-1;side<=1;side+=2){
        float a=side*.145f;
        head(1,dark,a,.001f,.293f,.194f,.152f,.112f);
        head(4,glow,a,0,.338f,.105f,.085f-.077f*blink,.051f);
        head(1,hero?0x142135:0x26223c,a+eyeX,-.002f+eyeY,.361f,.058f-.023f*surprise,.061f-.055f*blink,.021f);
        head(4,0xffffff,a-.026f+eyeX,.031f*(1-blink)+eyeY,.373f,.032f,.032f-.029f*blink,.013f);
        head(0,hero?brass:0x354538,a,.086f+.044f*surprise+.019f*side*follow,.331f,
             .18f,.038f+.014f*pinch,.045f,0,side*(.24f+.28f*strike-.55f*surprise)+.18f*follow);
        if(featured){
            float lid=.031f+.061f*blink;
            head(1,skin,a,.093f-.048f*blink,.344f,.196f,lid,.056f,0,side*(.12f*pinch-.14f*surprise));
        }
        head(1,hero?gold:skin,side*.335f,0,0,.125f,.174f,.16f);
        head(1,hero?0xff8354:0x526866,side*.196f,-.094f,.267f,.078f,.041f,.033f);
    }
    head(1,skin,0,-.066f,.333f,.081f,.072f,.061f);
    head(1,dark,0,-.148f,.285f,king||quick?.281f:ice?.146f:.225f,(heavy?.10f:med?.052f:.067f)+.071f*strike+.034f*hit+.152f*roar+grin,.058f,0,quick?.188f:king?-.109f:0);
    if(featured){
        const float open=sat(surprise+.76f*roar+.51f*strike+.28f*dazed);
        head(1,king?0xd85785:0xed7277,.016f*follow,-.158f-.049f*open,.312f,
             .079f+.043f*open,.014f+.038f*open,.018f,0,.12f*follow);
    }
    if(!king){
        for(int side=-1;side<=1;side+=2){
            head(1,hero?0xed8368:0x526866,side*.353f,-.002f,.063f,.063f,.092f,.042f);
            head(1,hero?0xffdfa3:0x526866,side*.227f,-.064f,.25f,.034f,.021f,.034f);
        }
    }
    if(hero&&!damage){
        head(1,ivory,0,-.132f,.316f,.148f,.026f,.011f);
        head(1,0x293758,0,.147f,-.045f,.797f,.592f,.764f);
        head(2,gold,0,.14f,0,.81f,.061f,.793f);
        head(0,gold,0,.24f,.34f,.155f,.161f,.065f,0,.7854f);
        head(4,glow,0,.24f,.385f,.101f,.112f,.072f);
        head(1,red,0,.436f,-.105f,.175f,.254f,.545f,.263f);
        head(1,0xff5a47,0,.395f,-.34f,.155f,.169f,.409f,-.42f+.13f*step);
        for(int side=-1;side<=1;side+=2){
            head(1,brass,side*.374f,.034f,-.012f,.118f,.229f,.226f);
            head(1,glow,side*.427f,.034f,-.012f,.046f,.117f,.117f);
            for(int j=0;j<3;j++)
                head(1,ivory,side*(.405f+.048f*j),.107f+.031f*j,-.124f-.049f*j,.073f,.092f,.36f,.52f+.22f*j);
        }
    }else{
        if(king||quick){
            for(int j=-1;j<=1;j+=2)
                head(3,ivory,j*.083f,-.16f+(quick?.015f:-.009f)*j,.314f,.055f,.099f,.051f,3.141593f);
        }else if(heavy){
            for(int j=-1;j<=1;j++)head(0,j?ivory:gold,j*.059f,-.129f,.314f,.05f,.048f,.037f);
        }else if(!ice){
            head(0,ivory,-.057f,-.131f,.31f,.056f,.068f,.039f);
            head(0,ivory,.028f,-.136f,.31f,.041f,.049f,.039f);
        }
        if(damage>0){
            // Exposed spring and bell in place of a lost hat.
            head(2,brass,0,.309f,0,.167f,.072f,.167f);
            float wobble=.212f*sn(phase)+.46f*flutter;
            float endX=featured?.173f*sn(wobble):.165f*wobble,endY=featured?.173f*cs(wobble):.171f;
            head(2,dark,endX*.5f,.312f+endY*.5f,0,.045f,.173f,.045f,0,-wobble);
            head(1,gold,endX,.312f+endY,0,.109f,.109f,.109f);
        }else if(heavy){
            head(7,0x515777,0,.254f,0,.836f,.304f,.808f);
            head(2,trim,0,.13f,0,.86f,.066f,.834f);
            head(0,0xe2a85e,0,.244f,.359f,.126f,.204f,.064f);
            for(int j=-2;j<=2;j++)head(1,gold,j*.141f,.14f,.414f-.044f*j*j,.046f,.046f,.046f);
            for(int i=-1;i<=1;i+=2){
                head(2,trim,i*.374f,.04f,0,.274f,.132f,.274f,0,1.571f);
                head(2,0x354360,i*.441f,.04f,0,.214f,.057f,.214f,0,1.571f);
                head(1,gold,i*.469f,.04f,0,.053f,.107f,.107f);
            }
        }else if(ice){
            head(1,0x44b7e3,0,.154f,-.078f,.8f,.44f,.737f);
            for(int j=-2;j<=2;j++){
                head(3,j%2?0x3fe4ff:trim,j*.177f,.366f,-.118f,.215f,.767f-.096f*j*j,.242f,-.47f,-j*.416f);
                head(6,glow,j*.159f,.187f,.255f-.047f*j*j,.111f,.172f,.104f);
            }
        }else if(med){
            head(7,ivory,0,.252f,0,.78f,.331f,.76f);
            head(2,0x1cbb83,0,.131f,0,.82f,.052f,.798f);
            for(int i=0;i<2;i++){
                head(0,0x08876a,0,.272f,.351f,.071f,.23f,.069f,0,i*1.571f);
                head(0,0x08876a,0,.427f,0,i?.391f:.13f,.034f,i?.13f:.391f);
            }
            p(8,glow,hx,hy+.559f+.03f*breath,hz,1.07f,1,1.07f);
            p(0,ivory,0,chest,lean-.278f+.134f*fold,.484f,.463f,.223f-.108f*fold);
            for(int j=0;j<2;j++)p(0,coat,0,chest,lean-.391f+.188f*fold,j?.267f:.093f,j?.093f:.267f,.036f);
        }else if(king){
            head(2,brass,0,.207f,0,.852f,.16f,.845f);
            for(int j=0;j<8;j++){
                float a=.785398f*j;
                head(3,gold,.35f*sn(a),.364f,.35f*cs(a),.248f,j%2?.302f:.451f,.244f);
                head(1,glow,.356f*sn(a),j%2?.513f:.592f,.356f*cs(a),.08f,.08f,.08f);
            }
            for(int side=-1;side<=1;side+=2)
                head(3,ivory,side*.424f,.153f,-.12f,.243f,.567f,.237f,-.52f,-side*.931f);
        }else if(quick){
            for(int i=0;i<5;i++)head(3,i%2?0xff9c16:0xff471c,0,.346f-.023f*i,.163f-.137f*i,.18f,.38f+.043f*i,.161f,-.32f-.202f*i);
            head(2,red,0,.134f,0,.766f,.069f,.749f);
            for(int i=-1;i<=1;i+=2)head(0,red,i*.069f,.085f,-.516f,.078f,.071f,.575f,.2f+swing*.13f,i*.331f);
        }else{
            for(int n=-1;n<=1;n++)head(3,0x334954,n*.114f,.34f,-.042f,.183f,n?.218f:.324f,.247f,-.415f,-n*.37f);
            head(0,0x485361,-.172f,.167f,.267f,.168f,.022f,.039f,0,-.424f);
        }
    }
    if(!med&&!hero&&!king){
        // Visible on approaching crowds. Rivets flank a bright back clasp.
        p(0,trim,0,chest+.023f,lean-.209f,.163f,.163f,.042f,lean,.7854f);
        p(4,glow,0,chest+.023f,lean-.242f,.097f,.097f,.035f);
        for(int side=-1;side<=1;side+=2)
            p(1,trim,side*.16f,chest+.078f,lean-.134f,.065f,.065f,.076f);
    }
    if(seated||flinch){
        for(int j=0;j<3;j++){
            float a=progress*10.7f+2.094395f*j,r=flinch?.001f+.111f*dodge:.112f;
            p(0,0xffdc50,hx+.431f*sn(a),hy+.698f+.032f*sn(a*2),hz+.431f*cs(a),r,r,r,0,.7854f);
        }
    }
    if(roaring){
        for(int j=0;j<2;j++){
            float d=.12f+(1.07f+j*.37f)*progress;
            p(8,j?0xffb340:0xff446a,hx,hy-.14f,hz+.321f+.52f*progress,d,1,d,1.571f);
        }
    }
    if(hero||king){
        float back=lean-.176f,top=chest+.26f;
        for(int n=0;n<4;n++){
            float t=.245f+.927f*crouch*(1-fold)+.092f*n+.23f*walk+.099f*sn(phase-n*.62f)+.21f*strike+.038f*n*follow;
            float dy=.224f*cs(t),dz=.224f*sn(t);
            p(0,king?0x971541:n==3?0xac1736:red,n*.024f*swing,top-dy*.5f,back-dz*.5f,.565f+n*.069f,.256f,.075f,t);
            top-=dy; back-=dz;
        }
        p(0,gold,.072f*swing,top,back,.78f,.043f,.083f,.55f);
    }
}

} // namespace nightcast

inline void actor(int kind,float x,float z,float yaw,float phase,float walk,float hit,float action,float y){
    nightcast::render(kind,x,z,yaw,phase,walk,hit,action,y,0,0,0);
}
inline void stunt(int kind,float x,float z,float yaw,float phase,float walk,float hit,float action,float y,int pose,int damage,float progress){
    float shadow=nightcast::scale(kind)/(1+.19f*nightcast::sat(y*.5f));
    part(5,0x100822,x,.082f,z,1.42f*shadow,.01f,1.04f*shadow,0,yaw,0);
    nightcast::render(kind,x,z,yaw,phase,walk,hit,action,y,pose,damage,progress);
}


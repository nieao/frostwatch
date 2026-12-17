#pragma once
inline void trainPoint(float seconds,int car,float &x,float &y,float &z,float &yaw){
 const float a=seconds*.78f-car*.17f;
 x=9.15f*sn(a);z=9.15f*cs(a);yaw=a+1.5707963268f;
 y=3.65f+.85f*sn(2*a+.45f)+.37f*cs(3*a);
}


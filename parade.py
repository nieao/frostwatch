import numpy as np, scipy.signal as sig, subprocess as sp
from win32com.client.dynamic import Dispatch
def voice(text):
 t=Dispatch("SAPI.SpObjectToken")
 t.SetId(r"HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Speech_OneCore\Voices\Tokens\MSTTS_V110_zhCN_KangkangM")
 v=Dispatch("SAPI.SpVoice");v.Voice=t;s=Dispatch("SAPI.SpMemoryStream");v.AudioOutputStream=s
 v.Speak(text,8)
 y=np.frombuffer(s.GetData(),"<i2")/32768.
 idx=np.where(abs(y)>.002)[0]
 return y[max(0,idx[0]-440):idx[-1]+1103]
S=44100
rng=np.random.default_rng(87)
pi=np.pi
mix=np.zeros((S*12,2))
def osc(t):return np.sin(2*pi*t)
def tick(d):return np.arange(int(S*d))/S
def noise(t):return rng.normal(0,1,len(t))
def filt(x,f,m="lowpass"):return sig.sosfilt(sig.butter(2,f,fs=S,output='sos',btype=m),x)
def norm(x):return x/max(.000001,max(abs(x)))
def env(t,a=.005,b=.045):return np.minimum(1,t/a)*np.minimum(1,(t[-1]-t)/b)
def put(start,y,pan=0,vol=1):
 i=int(S*start);n=min(len(y),len(mix)-i)
 mix[i:i+n]+=y[:n,None]*vol*np.sqrt([1-pan,1+pan])
def brass(b,p,d=.35,v=1,pan=0):
 t=tick(d*.5);e=env(t,.025,.062)
 hz=440*2**((p-69)/12);det=rng.uniform(-.004,.004)
 f=np.cumsum((1+det-.05*np.exp(-t*57)+.004*osc(5.4*t)-.022*(1-e))*hz/S)
 x=osc(f+.135*osc(f)*e+.028*osc(f*2)*e)
 x+=.20*sig.sawtooth(2*pi*f,.89)+.17*osc(f*4)+.14*osc(f*5)+.075*osc(f*7)+.15*osc(f*2)+.045*osc(f*3)+.02*filt(noise(t),2800)
 x+=filt(x,[880,1650],'bandpass')*.46
 put(b/2+rng.uniform(0,.007),x*e*(.69+.31*np.exp(-t*11)),pan,v*.14)
def horn(b,n,d,v=1):
 for m,pan,vel in [(0,-.21,1),(0,.33,.73),(-12,.05,.56)]:brass(b,n+m,d,v*vel,pan)
def bass(b,n):
 t=tick(.438);f=440*2**((n-69)/12)*t+.028*(1-np.exp(-t*48))
 x=(osc(f)+.45*osc(2*f)+.22*osc(3*f)+.14*osc(4*f))*.27*np.exp(-t*4.8)
 put(b/2,(x+.08*filt(noise(t),1700)*np.exp(-t*49))*env(t,.004,.045))
def kit(sec,kind,v=1):
 t=tick(.47);z=noise(t)
 if kind=='k':x=(osc(51*t+1.63*(1-np.exp(-t*42)))+.22*z*np.exp(-t*190))*np.exp(-t*16);amp=.44
 if kind=='s':x=(.55*filt(z,7300)+.38*osc(187*t)+.22*osc(257*t))*np.exp(-t*21);amp=.27
 if kind=='h':x=filt(z,8200,'highpass')*np.exp(-t*13);amp=.07
 if kind=='tap':x=(osc(910*t)+osc(1420*t)+.45*osc(2450*t)+z)*np.exp(-t*92)+osc(230*t)*np.exp(-t*29);amp=.18
 if kind=='crash':x=(filt(z,4600,'highpass')+.21*osc(4930*t+.52*osc(t*1203)))*np.exp(-t*6);amp=.22
 put(sec,x*env(t,.001,.04),rng.uniform(-.42,.42) if kind in ('tap','h') else 0,amp*v)
def build():
 for i,n in enumerate([38,41,45,48,43,46,45,39,38,45,41,37,34,38,40,44,33,37,38]):
  bass(i,n);kit(i*.5,'k',1 if i%2==0 else .4);kit(i*.5,'h')
  if i%2:kit(i*.5,'s');kit(i*.5+.33,'h',.68)
  if i in [0,2,5,6,8,9,11,12,14,16,17,18]:
   kit(i*.5+.018,'tap');kit(i*.5+.073,'tap',.54)
  if i in [3,7,13,15,17]:kit(i*.5+.33,'tap')
 for b,n,d in [(0,62,.58),(.66,65,.3),(1,68,.28),(1.66,69,.31),(2,72,.66),(3.32,69,.26),(3.66,65,.3),(4,67,.87),(5,62,.3),(5.66,58,.32),(6,61,.5),(7,57,.38),(7.66,60,.3),(8,62,.5),(8.66,69,.3),(9,72,.32),(9.66,74,.3),(10,77,.83),(11.32,76,.28),(11.66,72,.3),(12,70,.65),(13,65,.3),(13.66,62,.28),(14,68,.52),(15,67,.33),(15.66,65,.31),(16,64,.44),(16.66,61,.29),(17,57,.59),(18,62,.67)]:horn(b,n,d)
 for i in range(19):
  notes=([50,53,57,60],[46,50,53,55],[50,53,57,60],[46,50,53,56],[45,49,52,55],[38,50,53,57])[min(i//4,4) if i<18 else 5]
  if i%2 or i in (0,6,10,14,16,18):
   for j,n in enumerate(notes):brass(i+(.65 if i in [1,5,9,13] else 0),n,.47 if i<18 else .77,.69,(-1)**j*.58)
 for b in [0,8,18]:kit(b*.5,'crash',.69)
 for j in range(6):kit(8.5+j/12,'s',.2+.12*j)
 mix[int(9.49*S):]=0
 y=voice('还有，谁！')
 # Time-varying pitch and two rough octave harmonics
 t=tick(1.69)
 warp=np.cumsum(1+.075*osc(1.35*t)-.035*t+.025*osc(8*t));warp/=warp[-1]
 x=np.interp(warp*(len(y)-1),np.arange(len(y)),y)
 x=norm(filt(x,68,'highpass'))
 sub=sig.hilbert(x)
 growl=np.sin(np.unwrap(np.angle(sub))*.5)*abs(sub)
 rasp=x*(1+.29*osc(39*t)+.083*noise(t))
 roar=np.tanh(2.4*(rasp+.37*growl))
 roar=filt(roar,6500)*env(t,.003,.03)
 put(9.75,roar,0,.54)
 for sec,pan in [(.062,-.7),(.103,.67),(.176,-.32),(.238,.2)]:put(9.75+sec,filt(roar,2300),pan,.057)
 kit(11.55,'crash',1.28);kit(11.55,'k',1.1);kit(11.62,'s',.7)
 for n in [38,45,53,62,69]:brass(23.1,n,.79,.9)
 dry=mix.copy()
 for j in range(2):
  t=tick(.47);verb=filt(noise(t),3700)*np.exp(-t*10);verb[t<.019]=0
  mix[:,j]+=sig.fftconvolve(dry[:,j],verb/np.linalg.norm(verb))[:len(mix)]*.163
 mix[-2100:]*=np.linspace(1,0,2100)[:,None]
 out=np.tanh(mix*1.49)*.69
 sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(S),'-ac','2','-i','pipe:','-b:a','160k','parade.mp3'],input=out.astype('f').tobytes(),check=True)
if __name__=='__main__':build()



from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
import sys,math
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--use-angle=d3d11','--enable-experimental-web-platform-features'])
 p=b.new_page(has_touch=True,is_mobile=True,viewport=dict(width=390,height=844))
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(sys.argv[1] if len(sys.argv)>1 else Path('Frost.html').resolve().as_uri())
 def tap(s):p.locator(s).tap(timeout=30000)
 def shot(n):
  p.wait_for_timeout(200);p.screenshot(path=n+'.jpg',quality=90);im=Image.open(n+'.jpg');im.thumbnail((780,490));im.save(n+'-sm.jpg')
 def within(w,h):
  for e in p.locator('button:visible').all():
   a=e.bounding_box();assert a and a['x']>=-1 and a['y']>=-1 and a['x']+a['width']<=w+1 and a['y']+a['height']<=h+1,(e.inner_text(),a,w,h)
 def hit():
  assert p.evaluate('''!document.querySelector('#pads')&&[...document.querySelectorAll('#rites38 button')].filter(b=>{let r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}).length===6''')
 def place(x,z,y=.085):
  a=p.evaluate('inspectGame()')
  _,pitch,d,_,_=a['camera'];sn=math.sin(pitch);cs=math.cos(pitch)
  f=.5*h/math.tan(math.radians(24.5))/(d-z*cs-y*sn)
  wide=h<=440 and w/h>=1.7
  X=w*(.446 if wide else .5)+x*f;Y=h*(.5 if wide else .478 if w/h<.8 else .464)+(z*sn-y*cs)*f
  p.touchscreen.tap(X,Y)
  assert p.evaluate('!!inspectGame().draft && !inspectGame().draft.guardOnly'),(x,z,w,h,X,Y)
 p.locator('#map1').wait_for();p.set_viewport_size(dict(width=884,height=730));p.wait_for_timeout(600);c=p.context.new_cdp_session(p)
 for ori in ['vertical','horizontal']:
  off=428 if ori=='vertical' else 351
  c.send('Emulation.setDeviceMetricsOverride',dict(width=884,height=730,deviceScaleFactor=1,mobile=True,screenWidth=884,screenHeight=730,displayFeature=dict(orientation=ori,offset=off,maskLength=28),devicePosture=dict(type='folded')))
  p.wait_for_timeout(500)
  print(ori,p.evaluate("[innerWidth,innerHeight,document.querySelector('main').offsetWidth,document.querySelector('main').offsetHeight]"),flush=True)
  w,h=(428,730) if ori=='vertical' else (884,351)
  p.locator('#map1').wait_for();within(w,h);tap('#god7');tap('#pages7 button:last-child');p.wait_for_timeout(680);assert p.evaluate('document.querySelector("main").offsetWidth')==w;tap('#accept7');tap('#map1');p.wait_for_timeout(220);within(w,h);hit()
  place(0,7);within(w,h);tap('[data-cmd="23"]');tap('#pause');tap('#leave')
  print(ori,'ok',flush=True)
 print('errors',errors);assert not errors
 b.close()


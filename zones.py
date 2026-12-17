from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--use-angle=d3d11'])
 p=b.new_page(viewport=dict(width=1440,height=900),has_touch=True)
 err=[]
 def error(e):
  if len(err)<3:print(str(e)[:1500],flush=True)
  err.append(str(e))
 p.on('pageerror',error)
 p.on('console',lambda m:error(m.text) if m.type=='error' or 'GL_INVALID' in m.text else None)
 p.goto((sys.argv[1] if len(sys.argv)>1 else Path('Frost.html').resolve().as_uri())+'#seed=16',timeout=180000)
 p.wait_for_selector('#map1',timeout=38000)
 def shot(n):
  p.wait_for_timeout(600);p.screenshot(path=n+'.jpg',quality=92)
 def tap(s):p.locator(s).tap(timeout=26000)
 def state():return p.evaluate('inspectGame()')
 tap('#horde38');tap('#send');tap('#overture button')
 p.wait_for_function('inspectGame().td[146]>=5',timeout=46000)
 tap('#rite1');assert state()['pact']['casts']==0
 for w,h in [(360,800),(390,844),(844,390),(840,720),(1024,800),(1440,900)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(235)
  p.screenshot(path='zones'+str(w)+'.jpg',quality=93)
  a=p.evaluate('''[...document.querySelectorAll('.zone7:not([hidden])')].map(b=>{const r=b.getBoundingClientRect();return [b.innerText,b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]})''')
  print(w,a,flush=True);assert len(a)>=2 and all(v[1] for v in a)
 def zone(s,n):
  p.locator(s).first.wait_for(state='visible',timeout=2000)
  box=p.locator(s).first.bounding_box()
  p.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
  p.wait_for_function('inspectGame().pact.casts==='+str(n),timeout=1800)
 zone('.zone7.hot:visible',1);tap('#rite6');zone('#frostTarget',2)
 for i in [5,4,3,2]:
  if state()['motes']>0:break
  p.wait_for_timeout(640);tap('#rite'+str(i))
  if p.locator('#frostTarget').is_visible():zone('#frostTarget',8-i)
  else:tap('#rite'+str(i))
 p.wait_for_function('inspectGame().motes>0',timeout=25000)
 print('boss',state()['motes'],flush=True);shot('king7')
 print('PASS red blue and boss',state()['pact']['casts'],err);assert not err;b.close()

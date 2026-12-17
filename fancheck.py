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
 tap('#god7')
 for w,h in [(360,800),(390,844),(844,390),(840,720),(1024,800),(1440,900)]:
  p.set_viewport_size(dict(width=w,height=h));shot('fan'+str(w))
  print(w,p.locator('#accept7').bounding_box(),flush=True)
  assert p.evaluate('''[...document.querySelectorAll('#pages7 button,#god7,#patron [aria-current=true]')].every(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})''')
  tap('#pages7 button:last-child')
 tap('#god7');assert state()['pact']['hero']==0
 for i in range(1,13):
  tap('#god7');p.keyboard.press('ArrowRight');tap('#accept7');assert state()['pact']['hero']==i%12
 tap('#god7');p.wait_for_timeout(500);p.mouse.move(730,430);p.mouse.down();p.mouse.move(500,430,steps=6);p.mouse.up();p.wait_for_timeout(500);tap('#accept7');assert state()['pact']['hero']==1
 c=p.context.new_cdp_session(p)
 for w,h in [(390,844),(840,720),(844,390)]:
  p.set_viewport_size(dict(width=w,height=h));tap('#god7');p.wait_for_timeout(430)
  assert p.locator('#patron.loaded').count()==1
  for sign,idx in [(-1,2),(-1,3),(1,2),(1,1)]:
   for j in range(4):
    c.send('Input.dispatchTouchEvent',dict(type='touchStart' if not j else 'touchMove',touchPoints=[dict(x=w*.5+sign*33*j,y=h*.46)]))
   c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
   p.wait_for_timeout(375)
   assert p.locator('#patron [aria-current=true]').get_attribute('value')==str(idx)
   assert state()['pact']['hero']==1
   assert p.locator('#patron [aria-current=true] i').count()==3
  tap('#accept7');print('touch',w,'OK',flush=True)
 print('PASS fan',err);assert not err;b.close()

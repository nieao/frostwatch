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
 p.wait_for_function('inspectGame().td[320]>3')
 c=p.context.new_cdp_session(p)
 def current():return p.locator('#junk8 [aria-current=true]')
 def gesture(dx,dy):
  r=current().bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
  for j in range(6):
   c.send('Input.dispatchTouchEvent',dict(type='touchStart' if not j else 'touchMove',touchPoints=[dict(x=x+dx*j/5,y=y+dy*j/5)]))
  c.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
  p.wait_for_timeout(480)
 for w,h in [(390,844),(844,390),(360,800),(840,720),(1024,800),(1440,900)]:
  p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(210)
  p.screenshot(path='bag'+str(w)+'.jpg')
  print(w,current().inner_text(),flush=True)
  assert p.evaluate('''[...document.querySelectorAll('#junk8 [aria-current=true],#rites38 button,#orbitbar button,#tdPanel button:not([hidden])')].every(b=>{const r=b.getBoundingClientRect();return !r.width||b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})''')
  assert p.locator('#junk8').bounding_box()['y']>p.locator('#rite3').bounding_box()['y']+p.locator('#rite3').bounding_box()['height']
  if w==390:
   before=current().get_attribute('id');gesture(-103,0)
   assert not state()['junk'] and current().get_attribute('id')!=before
 tap('#rite4');p.locator('#frostTarget').wait_for();p.locator('#frostTarget').tap(force=True);current().wait_for();current().tap();shot('junk');assert state()['junk']
 cd=state()['td'][268];print('cd',cd,state()['camera'],flush=True)
 p.locator('#throw8').tap(force=True);p.wait_for_timeout(640);p.screenshot(path='impact.jpg')
 print('after',state()['td'][268],p.locator('#tdmsg').text_content(),flush=True)
 assert not state()['junk'] and state()['td'][268]<cd-1.23
 p.wait_for_timeout(2700);p.locator('#junk8').wait_for()
 gesture(0,-406);p.wait_for_timeout(290)
 print('drag',p.locator('#tdmsg').text_content(),state()['junk'],current().inner_text(),err,flush=True)
 assert not state()['junk'] and not err and '秒' in current().inner_text()
 print('PASS');b.close()

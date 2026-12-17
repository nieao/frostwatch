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
 tap('#map1');tap('#send')
 for i,t in enumerate([.42,2.42,6.45,8.2,10.8]):
  p.wait_for_function('inspectGame().dance[1]>='+str(t),timeout=20000)
  print(t,state()['dance'],state()['td'][4],state()['overflow'],flush=True)
  assert not state()['td'][4] and state()['overflow']==0
  p.screenshot(path='step'+str(i)+'.jpg')
 p.wait_for_function('inspectGame().td[4]===1')
 print('pass',err);assert not err;b.close()

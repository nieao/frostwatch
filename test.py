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
 shot('menu');tap('#god7');tap('#pages7 button:first-child');tap('#accept7');assert state()['pact']['hero']==11
 tap('#customQ');p.locator('#renderQ').select_option('speed');p.wait_for_timeout(450)
 assert state()['perf']['mode']=='speed'
 p.locator('#renderQ').select_option('auto');tap('#prefs button')
 tap('#tune7');tap('#frostMission');assert '坚壁' in p.locator('#frostMission').inner_text()
 tap('#waterCam');shot('lake');tap('#waterCam');tap('#tune7')
 print(state()['map'],state()['calls'],flush=True)
 tap('#map1');shot('battle')
 print('score',state()['score'],flush=True)
 assert state()['score']['current']=='ready'

 
 tap('#company41');tap('#roster41>div:first-of-type button');tap('#roster41 header button')
 tap('#send');tap('#overture button');p.wait_for_timeout(1450);p.keyboard.press('6');p.wait_for_timeout(210);assert p.locator('#aim38').is_visible();p.keyboard.press('Escape');shot('wave')
 print(state()['td'][:8],state()['quality'],flush=True)
 assert state()['score']['current']=='battle'
 tap('#pause');shot('paused');assert state()['score']['paused']
 tap('#play');p.wait_for_timeout(430);assert state()['score']['current']=='battle'
 tap('#sound');p.wait_for_timeout(350);assert state()['score']['volume']<.01
 tap('#sound');tap('#pause');tap('#leave')
 for w,h in [(390,844),(844,390),(360,800),(840,720),(1024,800)]:
  p.set_viewport_size(dict(width=w,height=h));shot('menu'+str(w))
  tap('#tune7');tap('#mapHome');tap('#mapHome');tap('#tune7');tap('#map1');shot('play'+str(w))
  assert state()['map']==1 and state()['defense'] and state()['overflow']==0
  tap('#send');tap('#overture button');p.wait_for_timeout(240);assert p.evaluate("""[...document.querySelectorAll('#rites38 button')].filter(b=>{let r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}).length===6"""),w;tap('#pause');tap('#leave')
  print(w,h,flush=True)
 assert not err,len(err)
 print('PASS',flush=True);b.close()


from pathlib import Path
s=Path('dancecheck.py').read_text('utf8').replace(" tap('#map1');tap('#send')"," p.set_viewport_size(dict(width=390,height=844));tap('#map1');p.wait_for_timeout(650);tap('#send')").replace('step','mobile')
exec(s)

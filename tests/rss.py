import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from recopilar import parse,update,dest
x=b'<rss><channel><item><title>Brecha &lt;script&gt;</title><link>https://brechas.es/test?q=1</link><pubDate>Sat, 19 Dec 2026 00:00:00 GMT</pubDate></item></channel></rss>'
assert parse('brechas.es',x)[0]['url']=='https://brechas.es/test'
assert not parse('brechas.es',x.replace(b'brechas.es',b'brechas.es.invalid'))
p=json.loads(dest.read_text())
assert len(set(i['url'] for i in p['avisos']))==len(p['avisos'])<=500
assert update({'avisos':[]},lambda n:parse(n,x+x[:0]))['avisos']==parse('brechas.es',x)
assert update(p,lambda n:[])['avisos']==p['avisos']
print('OK · RSS, origen, persistencia y deduplicación')
from recopilar import grupo
assert grupo('Fake job interview led to 1Password breach','2027-01-03')==grupo('1Password links breach to fake job interview','2027-01-03')
assert grupo('x','2027-01-03')!=grupo('x','2027-01-04')
def unavailable(n): raise ConnectionError()
import io,contextlib
try:
 with contextlib.redirect_stdout(io.StringIO()): update(p,unavailable)
except RuntimeError: pass
else: raise AssertionError('No se detectó la caída total')

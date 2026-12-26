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
from xml.etree import ElementTree as ET
from email.utils import parsedate_to_datetime
db=json.loads((dest.parent/'casos.json').read_text())
db['incidentes']=[c for c in db['incidentes'] if not c.get('automatico')]
for canal,total in [('alertas',len({a.get('grupo') or a['url'] for a in p['avisos']})),('casos',len(db['incidentes']))]:
 items=ET.parse(dest.parent/(canal+'.xml')).findall('channel/item')
 assert len(items)==len({i.findtext('guid') for i in items})==total
 assert all(i.findtext('link').startswith('https://') and parsedate_to_datetime(i.findtext('pubDate')) for i in items)
 if canal=='casos': assert {i.findtext('link').split('#caso/')[-1] for i in items}=={c['id'] for c in db['incidentes']}
print('OK · canales de salida, enlaces y fechas')

from recopilar import agrupar
items=[{'titulo':title,'fecha':day,'url':'https://example.org/'+day} for title,day in [
 ('Example airline confirms data breach affecting employees','2026-12-01'),
 ('Example airline confirms breach affecting employees','2026-12-04'),
 ('Example airline confirms breach affecting employees','2026-12-09'),
 ('Example airline restores services','2026-12-01')]]
agrupar(items)
assert items[0]['grupo']==items[1]['grupo'] and len({i['grupo'] for i in items})==3
print('OK · agrupación entre fechas y publicaciones independientes')

from red_segura import destino_publico
def resolver(ips):
 return lambda *a,**kw:[(None,None,None,None,(ip,443)) for ip in ips]
assert destino_publico('https://example.test/noticia',resolver(['93.184.216.34']))
for u in ('http://example.test','https://example.test:444','https://user@example.test'):
 assert not destino_publico(u,resolver(['93.184.216.34']))
for ip in ('127.0.0.1','10.0.0.1','169.254.169.254','::1','192.168.1.1'):
 assert not destino_publico('https://example.test',resolver([ip]))
assert not destino_publico('https://example.test',resolver(['93.184.216.34','10.0.0.1']))
assert not parse('brechas.es',x.replace(b'19 Dec 2026',b'19 Dec 2099'))
print('OK · Destinos públicos HTTPS y rechazo de fechas futuras')

"""Comprobación rotativa de referencias editoriales. No se consultan URLs de los RSS."""
import datetime,concurrent.futures,urllib.request,json,hashlib
from urllib.parse import urlparse
now=datetime.datetime.now(datetime.timezone.utc)
refs={r['url']:r['id'] for r in json.load(open('dist/casos.json'))['evidencias']}
def revisar(url):
 assert urlparse(url).scheme=='https'
 try:
  with urllib.request.urlopen(urllib.request.Request(url,method='HEAD',headers={'User-Agent':'Vigia link check'}),timeout=7) as r: return r.status
 except Exception as e:return getattr(e,'code',0)
slots=[url for url in refs if int(hashlib.sha256(url.encode()).hexdigest()[:8],16)%84==now.weekday()*12+now.hour//2]
with concurrent.futures.ThreadPoolExecutor(3) as pool:
 for u,status in zip(slots,pool.map(revisar,slots)):
  if status not in range(200,400):print('::warning::Comprobar enlace',refs[u],status,'(un bloqueo de HEAD no implica enlace roto)')

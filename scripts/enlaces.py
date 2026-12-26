"""Comprobar fuentes editoriales en rotación. Mantener el original y buscar otras referencias de la misma ficha."""
import datetime, concurrent.futures, urllib.request, json
from pathlib import Path
from urllib.parse import urlparse
from red_segura import abrir_publico
now=datetime.datetime.now(datetime.timezone.utc)
stamp=now.isoformat(timespec='seconds')
file=Path('historial/enlaces.json')
db=json.load(open('dist/casos.json'))
items=[e for e in db['evidencias'] if not next(c for c in db['incidentes'] if c['id']==e['incidente']).get('automatico') and e['clase']!='Guía general']
prev=json.loads(file.read_text()) if file.exists() else {}
def verificar(u):
 if urlparse(u).scheme!='https':return 0
 for method in ('HEAD','GET'):
  try:
   with abrir_publico(urllib.request.Request(u,method=method,headers={'User-Agent':'Vigia link check/2'}),timeout=5) as r:
    if urlparse(r.url).scheme!='https':return 0
    if method=='GET':r.read(128)
    return r.status
  except Exception as exc:code=getattr(exc,'code',0)
 return code
def comprobar(urls):
 with concurrent.futures.ThreadPoolExecutor(5) as pool:
  for u,status in zip(urls,pool.map(verificar,urls)):
   anterior=prev.get(u,{})
   n=anterior.get('veces',0)+1 if status in (404,410) else 0
   prev[u]={'fecha':stamp,'codigo':status,'veces':n}
   if n:print('::warning::Referencia no disponible',status,next(e['id'] for e in items if e['url']==u))
def fallo(u):return prev.get(u,{}).get('veces',0)>0
urls=sorted(set(e['url'] for e in items),key=lambda u:(prev.get(u,{}).get('fecha',''),u))
pendientes=[u for u in urls if fallo(u) and prev[u]['veces']==1]
seleccion=set(pendientes[:6]+urls[:18])
comprobar(list(seleccion))
casos={e['incidente'] for e in items if fallo(e['url'])}
otras={e['url'] for e in items if e['incidente'] in casos and e['url'] not in seleccion and e['url'] not in prev}
comprobar(sorted(otras)[:10])
file.parent.mkdir(exist_ok=True)
file.write_text(json.dumps({u:prev[u] for u in sorted(prev) if u in urls},ensure_ascii=False,indent=1)+'\n')

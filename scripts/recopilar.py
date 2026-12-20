"""Importar referencias de fuentes públicas, sin acceder a datos filtrados."""
import time,unicodedata
import concurrent.futures,datetime as dt,email.utils,html,json,re,sys,os
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.parse import urlsplit,urlunsplit
import xml.etree.ElementTree as ET
dest=Path(__file__).resolve().parents[1]/'dist'/'novedades.json'
feeds={
 'brechas.es':'https://brechas.es/rss.xml',
 'INCIBE-CERT':'https://www.incibe.es/incibe-cert/publicaciones/bitacora-ciberseguridad/feed',
 'INCIBE Ciudadanía':'https://www.incibe.es/ciudadania/avisos/feed',
 'The Record':'https://therecord.media/feed',
 'BleepingComputer':'https://www.bleepingcomputer.com/feed/',
 'SecurityWeek':'https://www.securityweek.com/feed/'
}
pat=re.compile(r'filtraci|robo de datos|ciberataque|brecha|accesos?.{0,12}no autoriz|intrusi[oó]n|ransomware|denegaci[oó]n de servicio|ddos|breach|data theft|cyber.?attack|data leak|data exposure|data stolen|stole.{0,20}data|hacked|cybersecurity incident',re.I)
def parse(name,raw):
 if not raw or len(raw)>3000000 or b'<!DOCTYPE' in raw.upper():raise ValueError('XML no admitido')
 items=ET.fromstring(raw).findall('.//item')
 if not items:raise ValueError('RSS vacío')
 found=[]
 for x in items[:150]:
  try:
   u=urlsplit((x.findtext('link') or '').strip())
   if u.scheme!='https' or u.netloc!=urlsplit(feeds[name]).netloc or not u.path.startswith('/') or '\\' in u.path:continue
   title=' '.join(html.unescape(x.findtext('title') or '').split())[:190]
   if not title or (name!='brechas.es' and not pat.search(title)):continue
   date=email.utils.parsedate_to_datetime(x.findtext('pubDate') or '').astimezone(dt.timezone.utc).isoformat()
   found.append(dict(fuente=name,url=urlunsplit(('https',u.netloc,u.path,'','')),titulo=title,fecha=date))
  except (TypeError,ValueError,OverflowError):continue
 return found
def get(name):
 req=Request(feeds[name],headers={'User-Agent':'Vigia/1.0 RSS reader'})
 for intento in range(3):
  try:
   with urlopen(req,timeout=15) as res:return parse(name,res.read(3000001))
  except Exception as exc:
   if intento==2 or getattr(exc,'code',0) in (401,403,404,429):raise
   time.sleep(2**intento)
def update(previous,read=get):
 data={i['url']:i for i in previous.get('avisos',[])}
 ok=[];failed=[]
 with concurrent.futures.ThreadPoolExecutor(4) as pool:
  tasks={n:pool.submit(read,n) for n in feeds}
  for n,t in tasks.items():
   try:items=t.result()
   except Exception as err:
    failed.append(n);print('::warning::Canal no disponible',n,type(err).__name__);continue
   ok.append(n);print(n,len(items))
   for i in items:data[i['url']]=i
 if not ok:raise RuntimeError('No se pudo leer ningún canal')
 return dict(leidos=ok,fallos=failed,avisos=sorted(data.values(),key=lambda i:(i['fecha'],i['url']),reverse=True)[:500])
def grupo(title,fecha):
 tokens=set(re.findall(r'\w+',title.casefold()))
 key=' '.join(re.findall(r'\w+',title.casefold()))
 for topic in ('polish energy giants','fake job interview 1password','deloitte breach 390'):
  if set(topic.split())<=tokens:key=topic;break
 return key+'-'+fecha[:10]
if __name__=='__main__':
 prev=json.loads(dest.read_text()) if dest.exists() else {}
 result=update(prev)
 now=dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
 result['sincronizado']=now
 result['ultimaLectura']={k:now if k in result['leidos'] else prev.get('ultimaLectura',{}).get(k) for k in feeds}
 for item in result['avisos']:
  title=item['titulo'].lower()
  item['categoria']=next((label for label,patron in [('Ransomware','ransomware|secuestro'),('DDoS','ddos|denegación de servicio'),('Datos','breach|datos|data |information|filtración'),('Acceso','intrusi|access|acceso|hacked')] if re.search(patron,title)),'Otros')
  item['grupo']=grupo(title,item['fecha'])
  item['pendiente']=bool(re.search('sin confirmar|sin confirmación|presunt|alleged|reportedly',title))

 dest.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
 print('Referencias únicas',len(result['avisos']))

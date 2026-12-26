"""Importar referencias de fuentes públicas, sin acceder a datos filtrados."""
import time,unicodedata
import concurrent.futures,datetime as dt,email.utils,html,json,re,sys,os
from pathlib import Path
from urllib.request import Request
from red_segura import abrir_publico
from urllib.parse import urlsplit,urlunsplit
import xml.etree.ElementTree as ET
dest=Path(__file__).resolve().parents[1]/'dist'/'novedades.json'
feeds={
 'Xataka':'https://www.xataka.com/index.xml',
 'RedesZone':'https://www.redeszone.net/feed/',
 'Infosecurity Magazine':'https://www.infosecurity-magazine.com/rss/news/',
 'Security.NL':'https://www.security.nl/rss/headlines.xml',
 'CCB Bélgica':'https://www.cert.be/en/rss',
 'Have I Been Pwned':'https://haveibeenpwned.com/api/v3/breaches',
 'brechas.es':'https://brechas.es/rss.xml',
 'INCIBE-CERT':'https://www.incibe.es/incibe-cert/publicaciones/bitacora-ciberseguridad/feed',
 'INCIBE Ciudadanía':'https://www.incibe.es/ciudadania/avisos/feed',
 'The Record':'https://therecord.media/feed',
 'BleepingComputer':'https://www.bleepingcomputer.com/feed/',
 'SecurityWeek':'https://www.securityweek.com/feed/'
}
pat=re.compile(r'filtraci|datalek|cyberaanval|gehackt|gestolen gegevens|fuite de donn.es|cyberattaque|robo de datos|ciberataque|brecha|accesos?.{0,12}no autoriz|intrusi[oó]n|ransomware|denegaci[oó]n de servicio|ddos|breach|data theft|cyber.?attack|data leak|data exposure|data stolen|stole.{0,20}data|hacked|cybersecurity incident',re.I)
def registro(raw):
 # Solo metadatos de brechas públicas, sin consultar cuentas ni datos filtrados.
 items=json.loads(raw)
 if not isinstance(items,list) or not items:raise ValueError('Catálogo vacío')
 found=[]
 now=dt.datetime.now(dt.timezone.utc)
 for i in items:
  if not i.get('IsVerified') or any(i.get(k) for k in ('IsFabricated','IsSpamList','IsStealerLog','IsMalware','IsSensitive','IsRetired')): continue
  if not re.fullmatch('[a-zA-Z0-9_-]+',i['Name']) or not i.get('Domain'):continue
  fecha=dt.datetime.fromisoformat(i['AddedDate'].replace('Z','+00:00'))
  if not 0<=(now-fecha).days<=45:continue
  found.append(dict(fuente='Have I Been Pwned',url='https://haveibeenpwned.com/Breach/'+i['Name'],
   titulo='Brecha incorporada a Have I Been Pwned · '+i['Title'][:95],fecha=fecha.isoformat(),
   dominio=i['Domain'].lower(),nombre=i['Title'],incidente=i['BreachDate']))
 return found
def parse(name,raw):
 if not raw or len(raw)>3000000 or b'<!DOCTYPE' in raw.upper():raise ValueError('XML no admitido')
 items=ET.fromstring(raw).findall('.//item')
 if not items:raise ValueError('RSS vacío')
 found=[]
 for x in items[:150]:
  try:
   u=urlsplit((x.findtext('link') or '').strip())
   if u.scheme!='https' or u.netloc not in ({'ccb.belgium.be','www.cert.be'} if name=='CCB Bélgica' else {urlsplit(feeds[name]).netloc}) or not u.path.startswith('/') or '\\' in u.path:continue
   title=' '.join(html.unescape(x.findtext('title') or '').split())[:190]
   if not title or (name!='brechas.es' and not pat.search(title)):continue
   date=email.utils.parsedate_to_datetime(x.findtext('pubDate') or '').astimezone(dt.timezone.utc)
   if date>dt.datetime.now(dt.timezone.utc)+dt.timedelta(days=1):continue
   date=date.isoformat()
   found.append(dict(fuente=name,url=urlunsplit(('https',u.netloc,u.path,'','')),titulo=title,fecha=date))
  except (TypeError,ValueError,OverflowError):continue
 return found
def get(name):
 req=Request(feeds[name],headers={'User-Agent':'Vigia/1.0 RSS reader'})
 for intento in range(3):
  try:
   with abrir_publico(req,timeout=12) as res:
    if name=='Have I Been Pwned':return registro(res.read(8000000))
    return parse(name,res.read(3000001))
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
def tokens(t):
 s=unicodedata.normalize('NFKD',t.lower()).encode('ascii','ignore').decode()
 s=re.sub(r'\b(data breach|data theft|brecha de seguridad|filtracion de datos|datalek|datos robados)\b','breach',s)
 s=re.sub(r'\b(cyberattack|ciberataque|cyberaanval|cyber attack)\b','attack',s)
 return set(re.findall(r'[a-z0-9]{3,}',s))-set('the los las and con for tras has del por from after sobre new una via their sus its said'.split())
def agrupar(items):
 # Se ancla el plazo al primer artículo, evitando cadenas de coincidencias.
 grupos=[]
 for x in sorted(items,key=lambda i:(i['fecha'],i['url'])):
  if x.get('fuente')=='Have I Been Pwned':
   x['grupo']='hibp-'+x['url'].split('/')[-1]
   continue
  t=tokens(x['titulo'])
  dia=dt.date.fromisoformat(x['fecha'][:10])
  topic=grupo(x['titulo'],x['fecha'])[:-11]
  for fecha,palabras,slug,key in reversed(grupos):
   if (dia-fecha).days>5:continue
   comunes=palabras&t
   if not comunes-set('breach attack security data ransomware hacked cyber theft company datos clientes'.split()):continue
   if (slug==topic and len(t)>=3) or (len(comunes)>=4 and len(comunes)/len(palabras|t)>=.72):
    x['grupo']=key
    break
  else:
   x['grupo']=grupo(x['titulo'],x['fecha'])
   grupos.append((dia,t,topic,x['grupo']))
if __name__=='__main__':
 prev=json.loads(dest.read_text()) if dest.exists() else {}
 try:
  result=update(prev)
 except RuntimeError:
  # Conservar la última edición válida incluso si todos los orígenes fallan.
  if not prev.get('sincronizado') or not isinstance(prev.get('avisos'),list):raise
  prev['leidos']=[];prev['fallos']=list(feeds)
  dest.write_text(json.dumps(prev,ensure_ascii=False,indent=2)+'\n')
  print('::warning::Sin fuentes disponibles; se conserva la última edición válida')
  sys.exit(0)
 now=dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
 result['sincronizado']=now
 result['ultimaLectura']={k:now if k in result['leidos'] else prev.get('ultimaLectura',{}).get(k) for k in feeds}
 for item in result['avisos']:
  title=item['titulo'].lower()
  item['categoria']=next((label for label,patron in [('Ransomware','ransomware|secuestro'),('DDoS','ddos|denegación de servicio'),('Datos','breach|datos|data |information|filtración'),('Acceso','intrusi|access|acceso|hacked')] if re.search(patron,title)),'Otros')
  if item['fuente']=='Have I Been Pwned':item['categoria']='Datos'
  item['pendiente']=bool(re.search('sin confirmar|sin confirmación|presunt|alleged|reportedly',title))

 agrupar(result['avisos'])
 dest.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
 print('Referencias únicas',len(result['avisos']))

"""Anotar el resultado de cada ciclo y guardar las referencias únicas por mes."""
import json
from pathlib import Path
p=Path('historial')
p.mkdir(exist_ok=True)
n=json.load(open('dist/novedades.json'))
fecha=n['sincronizado']
with (p/(fecha[:7]+'.jsonl')).open('a') as f:
 f.write(json.dumps(dict(fecha=fecha,canales=n['leidos'],errores=n['fallos'],referencias=len(n['avisos'])),ensure_ascii=False)+'\n')
for mes in {i['fecha'][:7] for i in n['avisos']}:
 path=p/('referencias-'+mes+'.json')
 items=json.loads(path.read_text()) if path.exists() else {}
 items.update({i['url']:{k:i[k] for k in ('fuente','titulo','fecha')} for i in n['avisos'] if i['fecha'].startswith(mes)})
 path.write_text(json.dumps(items,ensure_ascii=False,indent=1,sort_keys=True)+'\n')

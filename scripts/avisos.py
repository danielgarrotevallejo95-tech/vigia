"""Genera una selección mínima de metadatos de los dos registros para la vista privada.
Uso: python scripts/avisos.py /ruta/a/vigia.sqlite
"""
import datetime
import json
import re
import sqlite3
import sys
from pathlib import Path
from collections import defaultdict

def nombre(s):
    if not s:
        return 'Sin nombre en el registro'
    s = ' '.join(s.strip().strip(',').split())
    if re.search(r'@|\d{3}[-. ]\d{3}[-. ]\d{4}|\b\d{8,}\b', s):
        return "Consultar entidad en origen"
    return s

def obtener(db):
    fechas=defaultdict(list)
    for k,f in db.execute('select id_aviso,fecha_mencionada from us_ca_fechas order by id_aviso,orden'):
        datetime.date.fromisoformat(f)
        fechas[k].append(f)
    ca=[]
    wa=[]
    for k,n,a,num,control in db.execute('select id_aviso,notificante,fecha_aviso,n_fechas,control from us_ca_avisos order by fecha_aviso desc,id_aviso'):
        datetime.date.fromisoformat(a)
        assert len(fechas[k]) == num
        ca.append([k,nombre(n),a,fechas[k],control])
    for k,n,a,ini,fin,sector,causa,tipo,res,ctl in db.execute('select id_aviso,entidad,fecha_aviso,inicio,fin,sector,causa,tipo,residentes_wa,control from us_wa_avisos order by fecha_aviso desc,id_aviso'):
        datetime.date.fromisoformat(a)
        wa.append([k,nombre(n),a,ini,fin,sector,causa,tipo,res,ctl])
    pares=db.execute('select id_ca,id_wa from ca_wa_posibles order by id_ca,id_wa').fetchall()
    ids=set(v[0] for v in ca+wa)
    assert len(ids)==len(ca)+len(wa)
    assert all(x in ids and y in ids for x,y in pares)
    assert len(set(pares))==len(pares)
    return dict(ca=ca,wa=wa,pares=pares)

if __name__=='__main__':
    db=sqlite3.connect(Path(sys.argv[1]).resolve().as_uri()+'?mode=ro',uri=True)
    data=obtener(db)
    db.close()
    print({k:len(v) for k,v in data.items()})
    dest=Path(__file__).resolve().parents[1]/'dist'/'avisos.json'
    dest.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf-8')

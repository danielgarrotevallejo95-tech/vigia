"""Construye las geometrías de Vigía a partir de Natural Earth 1:50m.
Descargar ne_50m_admin_0_countries.geojson de
https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
y pasar la ruta como primer argumento. Solo se usa al renovar la cartografía.
"""
import json, sys, tempfile, subprocess
from collections import defaultdict
from pathlib import Path
codes = dict(zip("MLT NCL TWN IND NZL BGR FIN NOR CHE SGP BEL POL DEU CZE SVK LTU ESP PRT FRA ITA NLD IRL GBR USA CAN BRA JPN KOR ZAF AUS CHL URY".split(),
                 "MT NC TW IN NZ BG FI NO CH SG BE PL DE CZ SK LT ES PT FR IT NL IE GB US CA BR JP KR ZA AU CL UY".split()))
regions = dict(zip(["North America","South America","Europe","Africa","Asia","Oceania"],
                   ["América del Norte","América del Sur","Europa","África","Asia","Oceanía"]))
def project(p):
    x,y=p[:2]
    return round(100*(x*(1-.18*(abs(y)/85)**2)+164)),round(100*(85-y)*1.13)
def ring_path(ring):
    coords=[project(p) for p in ring[:-1]]
    if len(coords)<3:return ''
    x,y=coords[0]
    line=[f'M{x} {y}l']
    for nx,ny in coords[1:]:
        line.append(f'{nx-x} {ny-y} ')
        x,y=nx,ny
    return ''.join(line).rstrip()+'z'
out=defaultdict(str)
with tempfile.TemporaryDirectory() as temp:
    f=Path(temp)/'atlas.geojson'
    subprocess.run(['ogr2ogr','-f','GeoJSON','-select','ADM0_A3,CONTINENT,NAME,SUBREGION','-simplify','.09','-lco','COORDINATE_PRECISION=3',str(f),sys.argv[1]],check=True)
    for feature in json.loads(f.read_text())['features']:
        p=feature['properties']; name=p['ADM0_A3']; region=regions.get(p['CONTINENT'])
        if not region:continue
        g=feature['geometry']
        for poly in ([g['coordinates']] if g['type']=='Polygon' else g['coordinates']):
            x,y=poly[0][0][:2]; area=region
            if name=='FRA' and x < -45:area='América del Sur'
            if name=='FRA' and x > 40:area='África'
            if name=='USA' and y < 24:area='Oceanía'
            if name=='NLD' and x < -45:area='América del Norte'
            if name=='RUS':area='Eurasia'
            out[area,codes.get(name,'')]+=''.join(ring_path(r) for r in poly)
dest=Path(__file__).resolve().parents[1]/'dist'/'atlas.json'
dest.write_text(json.dumps([[r,k,s] for (r,k),s in sorted(out.items()) if s],ensure_ascii=False,separators=(',',':')))
print(dest.name,dest.stat().st_size)

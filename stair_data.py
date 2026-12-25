"""Rebuild using the public OSM extract and CT ECO elevation samples. Only needed to refresh the survey."""
import json, math, sys, xml.etree.ElementTree as ET
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlencode
cache=Path(sys.argv[1]) if len(sys.argv)>1 else Path('stair-cache')
cache.mkdir(exist_ok=True)
def fetch(name,url):
 f=cache/name
 if not f.exists(): f.write_bytes(urlopen(url,timeout=90).read())
 return f
a=ET.parse(fetch('allsteps.xml','https://api.openstreetmap.org/api/0.6/map?bbox=-72.9371,41.3009,-72.9169,41.3244'))
n={e.get('id'):[round((float(e.get('lon'))+72.929483)*83600,2),round((41.309406-float(e.get('lat')))*111195,2)] for e in a.findall('node')}
rows=[]
for e in a.findall('way'):
 t={i.get('k'):i.get('v') for i in e.findall('tag')}
 if t.get('highway')=='steps':rows.append((int(e.get('id')),[n[i.get('ref')]for i in e.findall('nd')],t))
records=[]
for i in range(0,len(rows),12):
 batch=rows[i:i+12]
 pts=[[round(-72.929483+x/83600,7),round(41.309406-z/111195,7)]for _,p,t in batch for x,z in [p[0],p[-1]]]
 url='https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023/ImageServer/getSamples?'+urlencode(dict(geometry=json.dumps(dict(points=pts,spatialReference=dict(wkid=4326)),separators=(',',':')),geometryType='esriGeometryMultipoint',returnFirstValueOnly='true',interpolation='RSP_BilinearInterpolation',f='json'))
 h={s['locationId']:round(float(s['value'])*.30480061,3)for s in json.loads(fetch('heights'+str(i),url).read_text())['samples']}
 for j,(id,p,t) in enumerate(batch):
  # Convert to the game map's local equirectangular scale.
  p=[[round(x*83620/83600,2),round(z*110540/111195,2)] for x,z in p]
  records.append([id,p,h[j*2],h[j*2+1],t])
Path('stair-data.js').write_text('// OpenStreetMap contributors, ODbL 1.0. CT ECO 2023 DEM endpoint samples in metres. See stair_data.py.\nconst stairSurvey=[\n'+',\n'.join(json.dumps(r,separators=(',',':'))for r in records)+'\n];\n')
# Sample Science Hill on a 10 m grid so successive flights share a hillside.
grid=[[round(-72.929483+x/83620,7),round(41.309406-z/110540,7)] for z in range(-1050,-649,10)for x in range(430,790,10)]
elev=[]
for i in range(0,len(grid),100):
 url='https://cteco.uconn.edu/ctraster/rest/services/elevation/Statewide2023/ImageServer/getSamples?'+urlencode(dict(geometry=json.dumps(dict(points=grid[i:i+100],spatialReference=dict(wkid=4326)),separators=(',',':')),geometryType='esriGeometryMultipoint',returnFirstValueOnly='true',interpolation='RSP_BilinearInterpolation',f='json'))
 samples=json.loads(fetch('hillgrid'+str(i//2),url).read_text())['samples']
 levels={s['locationId']:round(float(s['value'])*30.480061)for s in samples}
 elev.extend(levels[j]for j in range(len(grid[i:i+100])))
with open('stair-data.js','a')as out:out.write('const hillDEM='+json.dumps(elev)+';\n')

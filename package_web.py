"""Package the standalone simulator for static hosting."""
import json, zipfile
from pathlib import Path
root=Path(__file__).resolve().parent
html=(root/'Yale-Vista.html').read_text()
pack=json.loads(json.loads(html.split('<script>const campusPack=JSON.parse(',1)[1].split(');\n',1)[0]))
assert all(pack[k]==json.loads((root/(k+'.json')).read_text()) for k in ['yale','roof-colours','terrain'])
site=html.replace('<title>Yale Simulator · Offline</title>', '<title>Yale Simulator</title>',1)
assert site!=html
# Vercel Web Analytics for hosted builds only. Keep page views separate
# from simulation events, map searches and local player state.
# The first address of the site still serves the page itself while every other path forwards,
# so the public room and private codes cannot be reached from there. Move such visitors on.
analytics = """<script>
if(location.hostname==='yale-campus-explorer.vercel.app')location.replace('https://yale-simulator.vercel.app'+location.pathname+location.search+location.hash);
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
</script>
<script defer src="/_vercel/insights/script.js"></script>"""
assert '/_vercel/insights/' not in html
site=site.replace('</head>',analytics+'\n</head>',1)
assert site.count(analytics)==1
with zipfile.ZipFile(root/'Yale-Vista-Web.zip','w',zipfile.ZIP_DEFLATED) as z:
    z.writestr('index.html',site.encode())
    for n in ['analytics.cjs','vercel.json','package.json','api/room.js','api/commons.js']:z.write(root/n,n)
with zipfile.ZipFile(root/'Yale-Vista-Web.zip') as z:
    assert z.testzip() is None and z.namelist()==['index.html','analytics.cjs','vercel.json','package.json','api/room.js','api/commons.js'] and z.read('index.html').decode()==site
print('All layers and web archive verified')

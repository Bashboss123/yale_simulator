"""Name the current build as the Yale Simulator release."""
from pathlib import Path
import shutil,zipfile
root=Path(__file__).resolve().parent
name='Yale-Simulator'
for ext in ['.html','-Web.zip']:shutil.copyfile(root/('Yale-Vista'+ext),root/(name+ext))
# Source files only. Earlier releases, generated pages and media stay out.
keep={'CAMPUS-TOOLKIT-LICENSE.txt','README.md','Yale-Stairways.csv','Yale-Vista.html','building-coverage.csv','layout.html','bundle.sh','campus_build.py','package_web.py','package_simulator.py','make_materials.py','stair_data.py','package.json','vercel.json','yale.json','terrain.json','roof-colours.json'}
files=[p for p in root.iterdir() if p.is_file() and (p.name in keep or p.suffix in ('.js','.cjs'))]+sorted((root/'api').glob('*.js'))
found={p.name for p in files}
modules=set((root/'bundle.sh').read_text().split('cat materials.js ')[1].split(' >>')[0].split())
assert keep<=found and modules<=found,(keep|modules)-found
with zipfile.ZipFile(root/(name+'-Source.zip'),'w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted(files):z.write(p,p.relative_to(root))
with zipfile.ZipFile(root/(name+'-Source.zip')) as z:assert z.testzip() is None
# The hosted page sits at the repository root, where Vercel builds from.
with zipfile.ZipFile(root/(name+'-Web.zip')) as z:(root/'index.html').write_bytes(z.read('index.html'))
print('Wrote',name,'html, web and source files')

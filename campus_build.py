"""Create a portable Yale Campus Explorer using public map data. Standard library only."""
from pathlib import Path
import json
import sys
import urllib.request
import webbrowser

ROOT = Path(__file__).resolve().parent
BASE = 'https://yale-30-day-map-challenge.vercel.app/campus/'

def layer(name):
    filename = name + '.json'
    local = ROOT / filename
    if local.is_file():
        return json.loads(local.read_bytes())
    req = urllib.request.Request(BASE + filename, headers={'User-Agent': 'YaleCampusExplorer/2.0 (local map import)'})
    with urllib.request.urlopen(req, timeout=45) as response:
        return json.loads(response.read(25_000_000))

def build():
    pack = {'yale':layer('yale')}
    campus = pack['yale']
    if not campus.get('buildings') or not campus.get('roads') or not campus.get('origin'):
        raise ValueError('Invalid campus data')
    print(len(campus['buildings']), 'building records,', len(campus['roads']), 'paths and roads,', len(campus['trees'])//3, 'trees')
    for name in ('roof-colours','terrain'):
        try:
            pack[name] = layer(name)
        except (OSError, ValueError) as error:
            print('Optional layer unavailable', name, error)
    # JSON is data only. Escape HTML delimiters before embedding it in a script.
    data = json.dumps(pack, ensure_ascii=True, allow_nan=False, separators=(',',':')).replace('<',r'\u003c')
    template = (ROOT / 'dist' / 'index.html').read_text(encoding='utf-8')
    page = template.replace('<script>', '<script>const campusPack=JSON.parse('+json.dumps(data)+');\n', 1)
    target = ROOT / 'Yale-Vista.html'
    target.write_text(page, encoding='utf-8')
    return target

if __name__=='__main__':
    try:
        target = build()
    except (OSError, ValueError, KeyError) as error:
        sys.exit('Map import failed. The original simulator is unchanged. '+str(error))
    print('Created',target)
    if '--open' in sys.argv:
        webbrowser.open(target.as_uri())

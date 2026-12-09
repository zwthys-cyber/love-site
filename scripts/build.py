#!/usr/bin/env python3
"""Build a standalone page with no external resource dependencies."""
from pathlib import Path
import base64
root=Path(__file__).resolve().parents[1]
html=(root/'src/index.html').read_text()
css=(root/'src/style.css').read_text()+'\n'+(root/'src/fantasy.css').read_text()
js='\n'.join((root/'src'/name).read_text() for name in ['scene.js','tree.js','weather.js','app.js'])
assert html.count('{{STYLES}}')==1 and html.count('{{SCRIPT}}')==1
assert '</script' not in js.lower()
html=html.replace('{{STYLES}}',css).replace('{{SCRIPT}}',js)
for placeholder,name,mime in [('AVATAR_URI','avatar.jpg','image/jpeg'),('CHIIKAWA_URI','chiikawa.svg','image/svg+xml'),('FANTASY_TREE_URI','fantasy-tree-v1.png','image/png')]:
    token='{{'+placeholder+'}}'
    assert token in html, 'Missing asset placeholder: '+placeholder
    data=base64.b64encode((root/'src/assets'/name).read_bytes()).decode('ascii')
    html=html.replace(token,'data:'+mime+';base64,'+data)
assert '{{' not in html, 'Unresolved build placeholder'
(root/'dist').mkdir(exist_ok=True)
(root/'dist/index.html').write_text(html)
print('Built:',root/'dist/index.html')

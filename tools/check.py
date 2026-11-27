"""Check generated page navigation, asset completeness and native Elementor structure."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json,subprocess
R=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self,path):
        super().__init__();self.path=path;self.ids=set();self.urls=[];self.h1=0
        self.feed(path.read_text())
    def handle_starttag(self,tag,attrs):
        d=dict(attrs)
        if 'id' in d:
            assert d['id'] not in self.ids, (self.path,d['id'],'duplicate id')
            self.ids.add(d['id'])
        if tag=='h1':self.h1+=1
        for a in ('href','src'):
            if a in d:self.urls.append(d[a])
pages={p.resolve():Page(p) for p in (R/'preview').glob('*.html') if p.name!='NDQ_Vista_Completa.html'}
for p,page in pages.items():
    assert page.h1==1,(p,'must have one H1')
    for url in page.urls:
        u=urlsplit(url)
        if u.scheme or u.netloc:continue
        target=(p.parent/unquote(u.path)).resolve() if u.path else p
        assert target.is_file(),(p,url,'missing target')
        if u.fragment and target in pages:
            assert u.fragment in pages[target].ids,(p,url,'missing anchor')
def walk(nodes):
    for n in nodes:
        assert n['elType'] in ('widget','container')
        if n['elType']=='widget':assert n['widgetType'] in ('heading','text-editor','image','button','google_maps')
        yield n
        yield from walk(n['elements'])
for p in (R/'elementor').rglob('*.json'):
    data=json.loads(p.read_text());nodes=list(walk(data['content']))
    ids=[n['id'] for n in nodes];assert len(ids)==len(set(ids)),(p,'duplicate Elementor ids')
    for n in nodes:
        if n.get('widgetType')=='image':assert (R/n['settings']['image']['url']).is_file()
    assert 'html' not in [n.get('widgetType') for n in nodes]
    print(p.relative_to(R),len(nodes),'native elements OK')
contact=(R/'preview/contacto-sedes.html').read_text()
assert 'Lumbisí' in contact and 'El Batán' in contact
for old in ['Quito Tennis','Los Bancos','Pedro Vicente Maldonado']:
    assert all(old not in p.read_text() for p in pages),old
before={p:p.read_bytes() for p in (R/'preview').glob('*.html') if p.name!='NDQ_Vista_Completa.html'}
subprocess.check_call(['python3','tools/build.py'],cwd=R)
assert all(p.read_bytes()==data for p,data in before.items()),'build not deterministic'
print('PASS: all local links, anchors, images, native widgets, confirmed branches and reproducible build.')

standalone=Page(R/"preview/NDQ_Vista_Completa.html")
assert standalone.h1==1
assert all(not url.startswith(("../", "assets/")) for url in standalone.urls)
assert sum(url.startswith("data:image/") for url in standalone.urls)>=4
assert 'url(\'images/' not in standalone.path.read_text(), 'CSS background must be embedded in standalone'
print("PASS: standalone preview includes embedded images, CSS and scripts without local dependencies.")

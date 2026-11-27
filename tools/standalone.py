"""Bundle every local page, style, script and image into a movable HTML file."""
from pathlib import Path
import base64,json,mimetypes,re
R=Path(__file__).resolve().parents[1]
docs={}
for slug,file in [('inicio','index'),('servicios','servicios'),('nosotros','nosotros'),('contacto-sedes','contacto-sedes')]:
    s=(R/'preview'/f'{file}.html').read_text()
    body=re.search(r'<body[^>]*>(.*)</body>',s,re.S).group(1)
    def embed(m):
        path=(R/'preview'/m[1]).resolve()
        mime=mimetypes.guess_type(str(path))[0] or 'application/octet-stream'
        return 'src="data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()+'"'
    body=re.sub(r'src="(\.\./assets/images/[^"]+)"',embed,body)
    body=re.sub(r'href="(index|servicios|nosotros|contacto-sedes)\.html(?:#([^"]+))?"',lambda m:'href="#/'+('inicio' if m[1]=='index' else m[1])+('/'+m[2] if m[2] else '')+'"',body)
    docs[slug]=body
css=(R/'wordpress/ndq/assets/ndq.css').read_text()
def embed_css(m):
    path=R/'wordpress/ndq/assets'/m[1]
    mime=mimetypes.guess_type(str(path))[0] or 'application/octet-stream'
    return 'url("data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()+'")'
css=re.sub(r"url\(['\"]?(images/[^)'\"]+)['\"]?\)",embed_css,css)
js=(R/'wordpress/ndq/assets/ndq.js').read_text()
data=json.dumps(docs,ensure_ascii=False).replace('</','<\\/')
router='''
(()=>{
 const pages=window.NDQ_PREVIEW_PAGES;
 function show(){
   if(location.hash&&!location.hash.startsWith('#/'))return;
   const [page='inicio',section='']=location.hash.slice(2).split('/');
   if(!Object.prototype.hasOwnProperty.call(pages,page)){location.hash='#/inicio';return;}
   document.body.innerHTML=pages[page];
   document.body.dataset.page=page;document.body.dataset.section=section;
   document.title=({inicio:'Inicio',servicios:'Servicios',nosotros:'Nosotros','contacto-sedes':'Contacto y sedes'}[page])+' · NDQ';
   window.NDQ?.init();window.scrollTo(0,0);
   if(section)requestAnimationFrame(()=>document.getElementById(section)?.scrollIntoView());
 }
 window.NDQNavigateTab=section=>history.replaceState(null,'','#/servicios/'+section.replace('#',''));
 window.addEventListener('hashchange',show);
 document.addEventListener('click',e=>{
   const a=e.target.closest('a');if(!a)return;
   const href=a.getAttribute('href');
   if(href?.startsWith('#/')){e.preventDefault();if(location.hash===href)show();else location.hash=href;}
 });
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show);else show();
})();
'''
out='<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NDQ · Vista previa completa</title><style>'+css+'</style></head><body class="ndq-site" data-page="inicio">'+docs['inicio']+'<script>window.NDQ_PREVIEW_PAGES='+data+';</script><script>'+js+'</script><script>'+router+'</script></body></html>'
target=R/'preview/NDQ_Vista_Completa.html';target.write_text(out)
print('Standalone preview:',target.name,len(out.encode()),'bytes; four pages and all photos embedded.')

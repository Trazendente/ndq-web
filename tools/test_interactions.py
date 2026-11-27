"""Exercise actual interaction handlers against a small DOM adapter. No visual claims."""
from pathlib import Path
from html.parser import HTMLParser
import ctypes,json,shutil,subprocess
R=Path(__file__).resolve().parents[1]
class Parse(HTMLParser):
    def __init__(self,source):
        super().__init__();self.root={'tag':'root','attrs':{},'children':[],'text':''};self.stack=[self.root];self.feed(source)
    def handle_starttag(self,tag,attrs):
        node={'tag':tag,'attrs':dict(attrs),'children':[],'text':''};self.stack[-1]['children'].append(node)
        if tag not in ('meta','link','img','br','hr','input'):self.stack.append(node)
    def handle_endtag(self,tag):
        for i in range(len(self.stack)-1,0,-1):
            if self.stack[i]['tag']==tag:self.stack=self.stack[:i];break
    def handle_data(self,text):self.stack[-1]['text']+=text
    def body(self):
        def find(n):
            if n['tag']=='body':return n
            for c in n['children']:
                value=find(c)
                if value:return value
        return find(self.root)
def execute(code):
    node=shutil.which('node')
    if node:
        result=subprocess.run([node],input=code,text=True,capture_output=True)
        if result.returncode:raise RuntimeError(result.stderr)
        return
    lib=ctypes.CDLL('/System/Library/Frameworks/JavaScriptCore.framework/JavaScriptCore')
    lib.JSGlobalContextCreate.argtypes=[ctypes.c_void_p];lib.JSGlobalContextCreate.restype=ctypes.c_void_p
    lib.JSStringCreateWithUTF8CString.argtypes=[ctypes.c_char_p];lib.JSStringCreateWithUTF8CString.restype=ctypes.c_void_p
    lib.JSEvaluateScript.argtypes=[ctypes.c_void_p,ctypes.c_void_p,ctypes.c_void_p,ctypes.c_void_p,ctypes.c_int,ctypes.POINTER(ctypes.c_void_p)];lib.JSEvaluateScript.restype=ctypes.c_void_p
    lib.JSValueToStringCopy.argtypes=[ctypes.c_void_p,ctypes.c_void_p,ctypes.c_void_p];lib.JSValueToStringCopy.restype=ctypes.c_void_p
    lib.JSStringGetMaximumUTF8CStringSize.argtypes=[ctypes.c_void_p];lib.JSStringGetMaximumUTF8CStringSize.restype=ctypes.c_size_t
    lib.JSStringGetUTF8CString.argtypes=[ctypes.c_void_p,ctypes.c_char_p,ctypes.c_size_t]
    lib.JSStringRelease.argtypes=[ctypes.c_void_p];lib.JSGlobalContextRelease.argtypes=[ctypes.c_void_p]
    ctx=lib.JSGlobalContextCreate(None);script=lib.JSStringCreateWithUTF8CString(code.encode());error=ctypes.c_void_p()
    try:
        lib.JSEvaluateScript(ctx,script,None,None,1,ctypes.byref(error))
        if error.value:
            s=lib.JSValueToStringCopy(ctx,error,None);size=lib.JSStringGetMaximumUTF8CStringSize(s);buffer=ctypes.create_string_buffer(size);lib.JSStringGetUTF8CString(s,buffer,size);lib.JSStringRelease(s)
            raise AssertionError(buffer.value.decode())
    finally:lib.JSStringRelease(script);lib.JSGlobalContextRelease(ctx)
shared='''
const menu=one('.menu-toggle');menu.click();assert(one('.nav-links').classList.contains('menu-open'),'menu opens');key(menu,'Escape');assert(!one('.nav-links').classList.contains('menu-open'),'Escape closes menu');assert(document.activeElement===menu,'menu restores focus');
NDQ.init();assert(document.querySelectorAll('.menu-toggle').length===1,'init must not duplicate menu');
'''
tests={
'index':'''const first=one('.puzzle-card'),second=document.querySelectorAll('.puzzle-card')[1];one('.puzzle-card .disclosure-trigger a').click();assert(first.classList.contains('is-open'),'service opens');assert(first.querySelector('.puzzle-front').inert,'front cannot receive focus');assert(!first.querySelector('.puzzle-back').inert,'details are interactive');second.querySelector('.disclosure-trigger a').click();assert(!first.classList.contains('is-open')&&second.classList.contains('is-open'),'service selection is exclusive');key(second.querySelector('.disclosure-close a'),'Escape');assert(!second.classList.contains('is-open'),'Escape closes service');let track=one('.partner-track');assert(track.children.length===10,'one duplicate group');NDQ.init();assert(track.children.length===10,'reinit does not duplicate partners');one('.partners-toggle a').click();assert(one('.partners').classList.contains('paused'),'partners pause');one('.partners-toggle a').click();assert(!one('.partners').classList.contains('paused'),'partners resume');media.matches=true;media.changed();assert(one('.partners-toggle a').getAttribute('aria-disabled')==='true','reduced motion disables animation control');''',
'nosotros':'''const values=document.querySelectorAll('.value-card');values[0].querySelector('.disclosure-trigger a').click();values[1].querySelector('.disclosure-trigger a').click();assert(!values[0].classList.contains('is-open')&&values[1].classList.contains('is-open'),'values are exclusive');const cards=document.querySelectorAll('.profile');assert(cards.length===9,'nine team cards');cards.forEach(card=>{card.querySelector('.disclosure-trigger a').click();assert(card.classList.contains('is-open'),'bio opens');assert(parseInt(card.style.height)<800,'long bio stays within scrolling face');card.querySelector('.disclosure-close a').click();assert(!card.classList.contains('is-open'),'Volver restores front');assert(card.querySelector('.puzzle-back').inert,'closed bio cannot receive focus');});''',
'servicios':'''assert(one('[id=evaluaciones]').hidden,'deep link hides evaluations');assert(!one('[id=intervenciones]').hidden,'deep link selects interventions');const tabs=document.querySelectorAll('.tabs a');key(tabs[1],'ArrowRight');assert(!one('[id=experiencia]').hidden,'arrow changes tab');assert(document.activeElement===tabs[2],'arrow moves focus');key(tabs[2],'Home');assert(!one('[id=evaluaciones]').hidden,'Home selects first tab');key(tabs[0],'End');assert(!one('[id=experiencia]').hidden,'End selects last tab');window.NDQNavigateTab=hash=>{window.lastRoute=hash;};one('.tab-panel .tab-trigger a').click();assert(lastRoute==='#intervenciones','bundled preview receives tab route');'''}
for page,test in tests.items():
    body=Parse((R/'preview'/f'{page}.html').read_text()).body()
    header='var FIXTURE_PATH='+json.dumps('/preview/'+page+'.html')+';var FIXTURE_HASH='+json.dumps('#intervenciones' if page=='servicios' else '')+';var FIXTURE_BODY='+json.dumps(body,ensure_ascii=False)+';\n'
    execute(header+(R/'tools/dom-fixture.js').read_text()+'\n'+(R/'wordpress/ndq/assets/ndq.js').read_text()+'\n'+shared+test)
    print('PASS:',page,'interaction state, keyboard and repeat initialization')
print('These tests exercise handlers and DOM state; browser layout and WordPress rendering still need visual verification.')

"""Capturas de inspección. python3 fotos.py visor.html vistas.json carpeta [prefijo]"""
import sys,json,base64,pathlib
from playwright.sync_api import sync_playwright
html,vistas,dest=sys.argv[1:4];pre=sys.argv[4] if len(sys.argv)>4 else ''
pathlib.Path(dest).mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    p=b.new_page(viewport={'width':1300,'height':800});p.set_default_timeout(400000)
    p.on('pageerror',lambda e:print('ERROR',e));p.on('console',lambda m:m.type=='error' and print('consola',m.text[:300]))
    p.goto(pathlib.Path(html).resolve().as_uri());p.wait_for_function('window.listo===true')
    for v in json.load(open(vistas)):
        d=p.evaluate("o=>{const n=foto(o);return [n,document.querySelector('canvas').toDataURL('image/jpeg',.9)]}",v)
        pathlib.Path(dest,pre+v['id']+'.jpg').write_bytes(base64.b64decode(d[1].split(',')[1]));print(v['id'],d[0],flush=True)
    b.close()

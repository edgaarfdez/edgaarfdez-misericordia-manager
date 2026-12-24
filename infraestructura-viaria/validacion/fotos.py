"""python3 fotos.py visor.html vistas.json carpeta   ·   python3 fotos.py visor.html --apoyos salida.json   ·   --cotas entrada.json salida.json"""
import sys,json,base64,pathlib
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    p=b.new_page(viewport=dict(width=1300,height=800));p.set_default_timeout(500000)
    p.on('pageerror',lambda e:print('ERROR',e));p.on('console',lambda m:m.type=='error' and print('consola',m.text[:300]))
    p.goto(pathlib.Path(sys.argv[1]).resolve().as_uri());p.wait_for_function('window.listo===true')
    if sys.argv[2]=='--apoyos':json.dump(p.evaluate('apoyos()'),open(sys.argv[3],'w'))
    elif sys.argv[2]=='--visibilidad':json.dump(p.evaluate('visibilidad()'),open(sys.argv[3],'w'),ensure_ascii=False)
    elif sys.argv[2]=='--pintura':json.dump(p.evaluate('pintura()'),open(sys.argv[3],'w'))
    elif sys.argv[2]=='--cotas':json.dump(p.evaluate('q=>cotas(q)',json.load(open(sys.argv[3]))),open(sys.argv[4],'w'))
    else:
        d=pathlib.Path(sys.argv[3]);d.mkdir(parents=True,exist_ok=True)
        for v in json.load(open(sys.argv[2])):
            i,j=p.evaluate("o=>{const n=foto(o);return [{t:n.triangles,c:n.calls},document.querySelector('canvas').toDataURL('image/jpeg',.9)]}",v);(d/(v['id']+'.jpg')).write_bytes(base64.b64decode(j.split(',')[1]));print(v['id'],i,flush=True)
    b.close()

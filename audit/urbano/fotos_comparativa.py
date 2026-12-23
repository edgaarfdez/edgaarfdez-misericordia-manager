# uso: cap.py visor.html camaras.json carpeta [filtro]
import sys,json,base64,time
from playwright.sync_api import sync_playwright
html,cams,out=sys.argv[1:4]
C=json.load(open(cams))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':1300,'height':900});g.on('pageerror',lambda e:print('ERR',e))
    g.goto('file://'+html);g.wait_for_function('window.listo',timeout=280000)
    for c in C:
        t=time.time();n=g.evaluate('o=>foto(o)',c)
        d=g.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.88)")
        open(f"{out}/{c['n']}.jpg",'wb').write(base64.b64decode(d.split(',')[1]));print(c['n'],n,round(time.time()-t,1))
    b.close()

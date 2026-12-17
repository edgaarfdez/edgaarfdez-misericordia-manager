from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
import json,base64,io,os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle'])
 errors=[]
 for w,h in [(1150,760),(390,844)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=w==390)
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(Path('entrega/Visor-Patrimonio.html').resolve().as_uri())
  p.wait_for_function('!!window.study')
  for n,label in zip('EC',['Ecce-Homo','Clemencia']):
   p.locator('#'+n).click()
   for k in range(p.locator('#view option').count()):
    p.locator('#view').select_option(str(k))
    assert p.evaluate('study.r.info.render.calls')>0
   p.locator('#view').select_option('0')
   p.locator('#plus').click();assert p.evaluate('study.cam.zoom')>1
   p.locator('#minus').click();assert p.evaluate('study.cam.zoom')<=1
   for mode in ['Relieve','Malla','Color']:
    p.get_by_text(mode,exact=True).click()
    assert p.evaluate('study.r.info.render.calls')>0
   p.locator('[data-a="180"]').click();assert p.evaluate('study.cam.position.z')<0
   p.locator('[data-a="0"]').click()
   print(w,n,p.evaluate('[study.r.info.render.triangles,study.r.info.render.calls,study.r.info.memory.textures]'),flush=True)
   if w==390:continue
   p.screenshot(path=n+'visor.png')
   D=json.load(open(n+'test.json'))
   views=D['cam']
   sheet=Image.new('RGB',(1260,205+492*len(views)),'#14211f')
   dr=ImageDraw.Draw(sheet)
   def title(x,y,t,k=22,c='#ede7d6'):
    dr.text((x,y),t,c,font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',k))
   title(30,18,'VIVEIRO   /   ESTUDIO FACIAL   •   01      +      PROYECCIÓN ORTOGRÁFICA AJUSTADA',18,'#d7b986')
   title(26,52,label+'   ·   Superficie parcial',41)
   title(30,110,'La primera foto aporta el color. Los huecos y las discrepancias en las otras vistas son parte del resultado.',20)
   for i,t in enumerate(['Referencia','GLB con color observado','GLB sin textura']):title(30+i*410,155,t)
   for j,v in enumerate(views):
    idx=v['id'];y=193+j*492
    if j==len(views)-1:title(25,y+451,'Control',17,'#d7b986')
    im=Image.open(f'{n}/{idx}.png').convert('RGB').resize((400,480))
    sheet.paste(im,(20,y));dr.rectangle((20,y,315,y+28),fill='#14211f')
    title(25,y+3,('CONTROL · ' if j==len(views)-1 else '')+sorted(Path('../inputs/juego misericordia').glob('IMG*'))[idx].name,16)
    for m in [0,1]:
     url=p.evaluate("""([v,m])=>{const {style,cam,r,scene}=study;style(m);const q=cam.clone();q.position.set(0,0,3);q.rotation.set(0,0,0);r.setPixelRatio(1);r.setSize(400,480,false);
     const [a,b]=v.R,[u,w]=v.t;
     const depth=study.cam.up.clone().set(a[0],-a[1],a[2]).cross(study.cam.up.clone().set(-b[0],b[1],-b[2])).normalize();q.projectionMatrix.set(2*a[0],-2*a[1],2*a[2],(u-200)/200+6*a[2],-b[0]/.6,b[1]/.6,-b[2]/.6,(240-w)/240-5*b[2],-.1*depth.x,-.1*depth.y,-.1*depth.z,-.3*depth.z,0,0,0,1);
     r.render(scene,q);return r.domElement.toDataURL()}""",[v,m])
     im=Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGBA')
     assert im.getbbox()
     sheet.paste(im,(430+410*m,y),im)
   sheet.save('entrega/Comparativa-'+label+'.jpg',quality=95)
   sheet.resize((630,int(sheet.height/2))).crop((0,0,630,590)).save(n+'prev.jpg',quality=92)
   p.reload();p.wait_for_function('!!window.study')
  p.close()
 assert not errors,errors
 print('Sin errores JS')

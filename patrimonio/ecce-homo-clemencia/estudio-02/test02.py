from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageFont
import json,base64,io,os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle'])
 errors=[]
 for w,h in [(390,844),(1150,760)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=w==390)
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(Path('entrega/Visor-Patrimonio-02.html').resolve().as_uri())
  p.wait_for_function('!!window.study')
  p.screenshot(path=f'vis{w}.png')
  for n,t in [('C',18792),('A',30320),('E',148519)]:
   p.locator('#'+n).click()
   p.locator('[data-a="0"]').click()
   assert p.evaluate('study.r.info.render.triangles')==t
   p.locator('#plus').click();assert p.evaluate('study.cam.zoom')>1
   p.locator('#minus').click();assert p.evaluate('study.cam.zoom')<=1
   p.locator('[data-a="180"]').click();assert p.evaluate('study.cam.position.z')<0
   p.locator('#view').select_option('1')
   assert p.evaluate('study.cam.position.z')>0
   print(w,n,t,flush=True)
  for group in ['materials','lights']:
   for j in range(4):
    p.locator('#'+group+' button').nth(j).click()
    assert p.evaluate('study.r.info.render.calls')>0
  if w==390:p.close()
 assert not errors,errors
 print('Sin errores JS',flush=True)
 views=p.evaluate('data.views.E')
 sheets=[]
 for title,sub,cols in [('El rostro del Ecce-Homo','La abertura de boca y fosas indica profundidad sin resolver. El color conserva parte de la iluminación de la foto.',['Fotografía','01  /  Color original','02  /  Color corregido','02  /  Gris neutro','02  /  Color con luz']),('Prueba de geometría','Sin mapas de color, normales ni relieve en las cuatro columnas de la derecha. La luz alta se repite en 01 y 02.',['Fotografía','01  /  Alta','02  /  Alta','02  /  Frontal','02  /  Lateral'])]:
  sheet=Image.new('RGB',(2090,230+522*len(views)),'#122022');dr=ImageDraw.Draw(sheet)
  def text(x,y,t,k,c='#efece3'):
   dr.text((x,y),t,c,font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',k))
  text(25,20,'MISERICORDIA    /    VIVEIRO       +       PATRIMONIO   02       •       DIRECCIONES DE CÁMARA ESTIMADAS',21,'#dec692')
  text(24,56,title,52);text(25,127,sub,24)
  for i,t in enumerate(cols):text(25+410*i,180,t,25)
  sheets.append(sheet)
 for j,v in enumerate(views):
  idx=v['id'];y=220+j*522
  im=Image.open(f'E/{idx}.png').convert('RGB').resize((400,480))
  for sheet in sheets:
   sheet.paste(im,(25,y));dr=ImageDraw.Draw(sheet)
   text(25,y+483,('CONTROL    ' if idx in (14,17) else 'NUEVA VISTA    ' if idx==20 else '')+v['photo'],19,'#dec692')
  for n,m,l,slots in [('A',0,3,[(0,1)]),('E',0,3,[(0,2)]),('E',1,3,[(0,3),(1,2)]),('E',3,3,[(0,4)]),('A',1,3,[(1,1)]),('E',1,0,[(1,3)]),('E',1,1,[(1,4)])]:
   url=p.evaluate("""([v,n,m,l])=>{const {cam,r,scene,model}=study;
   r.setPixelRatio(1);r.setSize(400,480,false);
   for(const [id,d] of Object.entries(model))d.mesh.visible=id===n;
   model[n].mesh.material=model[n].styles[m];
   const q=cam.clone();q.position.set(0,0,3);q.rotation.set(0,0,0);q.up.set(0,1,0)
   const [a,b]=v.R,[u,w]=v.t;
   const depth=study.cam.up.clone().set(a[0],-a[1],a[2]).cross(study.cam.up.clone().set(-b[0],b[1],-b[2])).normalize();q.projectionMatrix.set(2*a[0],-2*a[1],2*a[2],(u-200)/200+6*a[2],-b[0]/.6,b[1]/.6,-b[2]/.6,(240-w)/240-5*b[2],-.1*depth.x,-.1*depth.y,-.1*depth.z,-.3*depth.z,0,0,0,1);
   const lamp=scene.children.find(o=>o.isDirectionalLight);
   const right=depth.clone().set(a[0],-a[1],a[2]).normalize(),up=depth.clone().set(-b[0],b[1],-b[2]).normalize()
   lamp.position.copy(depth).multiplyScalar(l===0?1:.4);if(l===1)lamp.position.sub(right);if(l===3)lamp.position.add(up);
   r.render(scene,q);return r.domElement.toDataURL()}""",[v,n,m,l])
   out=Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGBA')
   assert out.getbbox()
   for k,i in slots:sheets[k].paste(out,(25+410*i,y),out)
  print(v['photo'],flush=True)
  if j==0:
   for i,s in enumerate(sheets):s.crop((0,0,2090,730)).resize((1254,438)).save(f'preview{i}.png')
 for s,f in zip(sheets,['Ecce-Homo-02','Geometria-Sin-Texturas']):
  s.save('entrega/Comparativa-'+f+'.jpg',quality=95,subsampling=0)
  s.resize((720,1700)).save(f+'.jpg',quality=91)
 assert not errors,errors

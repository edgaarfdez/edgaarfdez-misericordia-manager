"""Comparación secuencial de los dos originales y de la integración con una única configuración."""
from pathlib import Path
import os,json,sys,subprocess,base64,io
from PIL import Image,ImageDraw,ImageFont
import vistas28 as V, views27,views28
root=Path.cwd()
dest=root/'out'
dest.mkdir(exist_ok=True)
series=['Astra','Claude','Integrada']
names={'general_aerea':'Vista aérea','general_iso':'Vista isométrica','misericordia':'Recinto de la Misericordia','puente':'Ponte da Misericordia','paso_juego':'Paso inferior','noriega':'Noriega Varela','carlosv':'Porta de Carlos V','praza_maior':'Praza Maior y Pastor Díaz','santa_maria':'Santa María do Campo','san_francisco':'San Francisco','concepcionistas':'Concepcionistas','escalinata':'Escalinata de San Francisco','casco_lateral':'Perfil del casco histórico','puente_lateral':'Perfil del puente'}
views=[v for v in V.VISTAS if v[0] in names]
for k,n,x,z,v in [('lourdes','Gruta de Lourdes',-99,729,45),('pastor','Pastor Díaz',-67,559,46),('marina','Marina y Lodeiro',193,506,185)]:
 names[k]=n;views.append((k,'juego',[x,z,2.4,.74,v]))
for row in views27.views+views28.views:
 if row[0].endswith('iso'):
  names[row[0]]=row[0][:2]+' y límites contiguos'
  views.append((row[0],'juego',list(row[1:])))
def font(n,b=False):
 return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',n)
def preview(im,k):
 im=im.copy();im.thumbnail((1050,1260))
 b=io.BytesIO();im.save(b,'JPEG',quality=64)
 s=base64.b64encode(b.getvalue()).decode()
 for j in range(0,len(s),6000):print('PREVIEW'+k+' '+s[j:j+6000])
def capture():
 # La misma instrumentación, resolución, calidad, GPU por software y tiempos de espera.
 V.RENDER+=''';window.measure.push(renderer.info.memory.geometries,renderer.info.memory.textures,renderer.info.programs.length,renderer.shadowMap.enabled,Array.from(city.active.values()).filter(o=>o.userData.fine).length,new Set((()=>{let a=[];scene.traverseVisible(o=>{if(o.isMesh)a.push(o.material)});return a})()).size)'''
 for name,base in ([('Integrada',root)] if '--solo-integrada' in sys.argv else zip(series,[root/'bases/a',root/'bases/c',root])):
  os.chdir(base)
  d=dest/name;d.mkdir(exist_ok=True)
  subprocess.run(['node','build.mjs'],check=True)
  subprocess.run(['npm','test'],stdout=(d/'node.txt').open('w'),check=False)
  log=V.capture(views,d,V.extras())
  assert not log['errores'],log['errores']
  assert all(log[v[0]][1]>0 for v in views)
  print('Vista, llamadas, triángulos, geometrías, texturas, programas, sombras, lotes finos, materiales')
  if '--solo-integrada' in sys.argv:
   (d/'metricas.json').unlink(missing_ok=True)
   continue
  p=subprocess.run([sys.executable,str(root/'audit/pruebas28.py'),'--raiz',str(base),'--salida',str(d/'metricas.json')])
  print(name,'código de pruebas 28:',p.returncode)
  if (d/'metricas.json').exists():print(name,json.load(open(d/'metricas.json'))['_rendimiento'])
 os.chdir(root)
def sheet():
 W=880;H=560;step=H+67
 im=Image.new('RGB',(3*W+104,155+step*len(views)+28),'#111921');dr=ImageDraw.Draw(im)
 dr.text((34,20),'VIVEIRO   /   Integración del terreno y la arquitectura',font=font(46,True),fill='white')
 for col,n in enumerate(['Astra   ·   0.28.0','Claude   ·   0.28.0','Integración   ·   0.29.0']):
  dr.text((34+col*(W+18),94),n,font=font(32,True),fill='#e8ca85')
 for j,(k,*_) in enumerate(views):
  y=150+j*step
  dr.text((34,y),str(j+1).zfill(2)+'     '+names[k],font=font(28),fill='white')
  for col,n in enumerate(series):
   shot=Image.open(dest/n/(k+'.png')).convert('RGB')
   im.paste(shot.resize((W,H),Image.Resampling.LANCZOS),(34+col*(W+18),y+46))
 im.save(dest/'Comparativa-Integracion-0290.jpg',quality=92,subsampling=0)
 Image.open(dest/'Integrada/general_aerea.png').convert('RGB').save(dest/'Viveiro-Aerea-0290.jpg',quality=96,subsampling=0)
 for j in range(0,len(views),5):preview(im.crop((0,150+j*step,im.width,min(im.height,150+(j+5)*step))),str(j))
if __name__=='__main__':
 capture();sheet()

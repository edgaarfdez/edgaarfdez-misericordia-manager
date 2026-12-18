"""Empaquetar código activo, documentación de pruebas y material 0290. No incluye versiones históricas ejecutables."""
import sys,zipfile,subprocess,shutil,json,hashlib,os,io,base64,math,csv
from pathlib import Path
from PIL import Image,ImageStat
root=Path.cwd()
dst=Path('entrega-0290');dst.mkdir(exist_ok=True)
qa=Path('validado/qa');m=Path('validado/maestro');v=Path('validado/vistas');b=Path('validado/bench');h=Path('validado/originales')
def debit(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def save(f,s):(dst/f).write_text(s,encoding='utf-8')
def run(*a,**kw):subprocess.run(a,check=True,**kw)
def copy(p):shutil.copyfile(p,dst/p.name)
def mini(im,k):
 im=im.copy();im.thumbnail((1040,1060))
 buf=io.BytesIO();im.save(buf,'JPEG',quality=60)
 t=base64.b64encode(buf.getvalue()).decode()
 for j in range(0,len(t),5000):print('PREVIEW'+k+' '+t[j:j+5000])
html='Misericordia-0.29.0.html'
shutil.copyfile('Misericordia.html',dst/html)
assert debit(dst/html)==debit(qa/'Misericordia.html')
copy(m/'Misericordia-Viveiro-0290.blend')
detail=Path('validado/detalle')
from PIL import ImageDraw,ImageFont
aerial=Image.open(detail/'Aerea.png').convert('RGB')
aerial.save(dst/'Viveiro-Aerea-0290.jpg',quality=96,subsampling=0)
sheet=Image.open(v/'Comparativa-Integracion-0290.jpg').convert('RGB')
page=Image.new('RGB',(sheet.width,sheet.height+3220),'#111921');page.paste(sheet)
d=ImageDraw.Draw(page)
def font(n):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
d.text((34,sheet.height+36),'0.29.0     /     Detalles e interiores',font=font(51),fill='#e8ca85')
for i,(k,title) in enumerate([('Lourdes','Lourdes'),('Noriega','Quiosco de Noriega Varela'),('Paso','Interior del paso inferior'),('Puente','Puente y arcos'),('Capilla','Capilla sin cubierta'),('SantaMaria','Santa María sin cubierta'),('Claustros','Claustros de San Francisco'),('Aerea','Perímetro del juego')]):
    x=34+i%2*1340;y=sheet.height+154+i//2*760
    d.text((x,y),title,font=font(34),fill='white')
    im=Image.open(detail/(k+'.png')).convert('RGB');im.thumbnail((1270,680),Image.Resampling.LANCZOS)
    page.paste(im,(x+(1270-im.width)//2,y+54))
page.save(dst/'Comparativa-Integracion-0290.jpg',quality=93,subsampling=0)
run(sys.executable,'audit/perfiles29.py',str(m),str(dst))
for img in sorted(dst.glob('*.jpg')):
 im=Image.open(img);im.load();print(img.name,im.size)
 if img.name.startswith('Perfiles'):mini(im,'P')
for name in ['Astra','Claude','Integrada']:
 log=json.load(open(v/name/'log.json'));assert not log['errores']
 n=0
 for p in (v/name).glob('*.png'):
    shot=Image.open(p).convert('RGB');assert max(ImageStat.Stat(shot).stddev)>5,p
    n+=1
 assert n==23,(n,name)
print('69 capturas completas')
copy(Path('MATRIZ-CONSERVACION-0290.md'))
for p in (dst/'Misericordia-0.29.0.html',dst/'Misericordia-Viveiro-0290.blend'):assert p.stat().st_size>1000000
met=json.load(open(b/'rendimiento.json'))
assert len(met)==3
assert met['Integrada']['recorrido']['err']<.00001
assert met['Integrada']['recorrido']['fuera']==0
print('Coste estable por vista',[(k,round(100*(met['Integrada'][k]['mediana']/met['Claude'][k]['mediana']-1),2)) for k in ['general','puente','capilla','casco','marina']])
report=['MISERICORDIA MANAGER   /   0.29.0     ·     CANDIDATA','Rama integracion/v0.29.0-astra-claude-altimetria',
 'Astra 6ccb98a8572dbb821c12144c6e56ee38973ee147','Claude 4655b6672105e49496cf795f9d697394dc08b6ca',
 'Fusión 1b38b052c6f88f24215422ad7cb7c80eaa3f2b33','HTML final SHA256 '+debit(dst/html),
 '','Los HTML instrumentados se usan solo en las mediciones. La apertura se comprueba sobre el HTML normal.',
 'Chrome sin interfaz, SwiftShader, 1100 × 700, calidad media. Una carga por versión. No se midió una GPU física.',
 'Mediana de cinco dibujos después de dos de calentamiento. Lectura de un píxel para sincronizar. Las muestras rAF de la batería anterior incluyen reposo y no representan tiempo de dibujo.',
 'Versión / vista / ms / llamadas / triángulos / geometrías / materiales / texturas / programas / sombras / lotes finos / heap JS MiB']
for k,z in met.items():
 report.append(k+'  ·  carga instrumentada '+str(z['carga_s'])+' s  ·  '+str(z['bytes'])+' bytes')
 report.append('Recorrido, separación vertical del centro en m y muestras fuera del perímetro '+json.dumps(z['recorrido']))
 for label in ('capilla','puente','casco','general','marina'):
    q=z[label]
    report.append(' / '.join(map(str,[k,label]+[q[n] for n in ('mediana','llamadas','triangulos','geometrias','materiales','texturas','programas','sombras','fino')]+[round(q['memoriaJS']/1048576,1)])))
 report.append(z['capilla']['dispositivo'])
report.extend(['','EJECUCIÓN EN LA RAMA DE INTEGRACIÓN', (qa/'out/estado.txt').read_text(),(qa/'out/pruebas.txt').read_text(),
 'ALTIMETRÍA Y MAESTRO', (m/'escena.txt').read_text(), (m/'maestro.txt').read_text(), (m/'blender_correspondencia.json').read_text(),
 'PRUEBAS HISTÓRICAS EN SUS BASES', (h/'originales.txt').read_text()])
report.extend(['','Comparación cruzada de los tres ejecutables con la batería de Claude'])
for nombre in ('Astra','Claude','Integrada'):
    q=json.load(open(qa/'out/juego.json' if nombre=='Integrada' else v/nombre/'metricas.json'))
    report.append(nombre+' · Incidencias '+json.dumps({k:item for k,item in q.items() if isinstance(item,dict) and item.get('ok') is False},ensure_ascii=False))
    nt=(v/nombre/'node.txt').read_text()
    report.append(nombre+' · '+str([x for x in nt.splitlines() if x.startswith(('# pass','# fail'))]))
    assert '# fail 0' in nt, nombre
report.append('Las tres series se capturaron con el vehículo y la guía de recorrido ocultos. El ensayo de movimiento comprueba aparte la cota del vehículo.')
report.append('Astra en solitario aún no contiene los jardines y la huerta de Claude. El resultado cruzado esperado se distingue del de la candidata.')
save('Pruebas-0.29.0.txt','\n'.join(report))
files=[Path(p) for p in subprocess.check_output(['git','ls-files','-z']).decode().split('\0') if p]
ext={'.js','.mjs','.py','.json','.geojson','.bin','.css','.txt','.csv','.md'}
sources=[p for p in files if (p.parent==Path('.') or p.parts[0] in ('audit','geo','altimetria','sectores')) and (p.suffix in ext or p.name in ('template.html','.gitattributes','.gitignore'))]
for lite in (True,False):
 file=dst/('Misericordia-0290-CODIGO-LIGERO.zip' if lite else 'Misericordia-0290-CODIGO-FUENTE.zip')
 with zipfile.ZipFile(file,'w',zipfile.ZIP_DEFLATED,compresslevel=7) as f:
    for p in sources:f.write(p)
    f.write(dst/'Pruebas-0.29.0.txt','Pruebas-0.29.0.txt')
    f.write('node_modules/fflate/LICENSE','FFLATE-LICENSE.txt')
    if not lite:
        for folder in (qa/'out',m,b,v,h,detail):
            for p in sorted(folder.rglob('*')):
                if p.is_file() and p.suffix in ('.csv','.json','.txt','.png'):f.write(p,Path('evidencia')/p.relative_to('validado'))
        for p in sorted(dst.glob('*.jpg')):f.write(p,p.name)
        f.write(dst/html,html)
        for p in files:
            if p.parts[0] in ['audit','geo'] and p.suffix in ['.png','.jpg'] and p.parts[1] in ('pre21','post21'):f.write(p)
 with zipfile.ZipFile(file) as f:
    assert not f.testzip()
    assert all(not n.startswith('blender-') for n in f.namelist())
    if lite:f.extractall('prueba-ligera')
    else:
        assert hashlib.sha256(f.read(html)).hexdigest()==debit(dst/html)
        assert all(f.read(str(p))==p.read_bytes() for p in sources)
run('npm','ci',cwd='prueba-ligera')
run('npm','run','build',cwd='prueba-ligera')
run('npm','test',cwd='prueba-ligera')
assert debit(dst/html)==debit('prueba-ligera/Misericordia.html')
save('SHA256-0290.txt',''.join(debit(p)+'  '+p.name+'\n' for p in sorted(dst.iterdir()) if p.name!='SHA256-0290.txt'))
for p in sorted(dst.iterdir()):
 assert p.stat().st_size>0 and p.stat().st_size<100*1024*1024
 print(p.name,p.stat().st_size)
assert len(list(dst.iterdir()))==10

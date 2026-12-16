from pathlib import Path
import json,csv,base64
from PIL import Image,ImageDraw,ImageFont
s=Path('../Atlas-Viveiro-0.8.0.html').read_text().replace('0.8.0','0.10.0')
a=s.index('<script>const data=')+len('<script>const data=')
data,n=json.JSONDecoder().raw_decode(s[a:])
r=list(csv.reader(open('registro.csv')))[1:]
geo=json.load(open('atlas.geojson'))
for d in data:
 k=d['id']
 if k in ['C1','B1','C2']:
  d.update(estado='Conservada',fidelidad='Modelado 0.9.0',correcciones=['Sin cambios en 0.10.0'])
 if k in ['C7','D7','E7']:
  rows=[x for x in r if x[0]==k]
  assert set(x[1] for x in rows)==set(d['edificios'])
  d.update(estado='En revisión',calles=[x.replace('Escalinata se','Escalinata de') for x in d['calles']],fidelidad='0.10.0 · %d cuerpos nuevos y %d registros con foto asociada'%(sum(int(x[5]) for x in rows),sum(x[3]=='True' for x in rows)),problemas='Alzados interpretados',correcciones=[{'D7':'Escalinata, jardín, convento y viviendas','C7':'Bloques escalonados, miradores y villa','E7':'Casco histórico, galerías, bajos y cubiertas'}[k]],pendientes=['Cotas LiDAR, fachadas sin foto, patios y comprobación actual a pie de calle'])
 for f in geo['features']:
  if f['properties']['id']==k:f['properties'].update(d)
json.dump(geo,open('atlas.geojson','w'),ensure_ascii=False)
s=s[:a]+json.dumps(data,ensure_ascii=False)+s[a+n:]
s=s.replace("if(a.id==='C1')","if(['D7','C7','E7'].includes(a.id))el.style.boxShadow='inset 0 0 0 4px #b58b33';if(a.id==='D7')")
s=s.replace('</script>','</script><h2>0.10.0 · Cervantes, Galcerán y Alfolies</h2><p>El borde dorado señala las tres zonas intervenidas. Las siguientes fichas históricas proceden del atlas 0.8.0.</p>')
Path('../Atlas-0.10.0.html').write_text(s)
img=Image.new('RGB',(1800,3900),'#191716');dr=ImageDraw.Draw(img)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',29)
for j,name in enumerate(['C7','D7','E7','Canosa','Cervantes','Alfolies']):
 for i,sub in enumerate(['before','after']):
  x=24+i*887;y=650*j
  dr.text((x,y+20),name+'    /    '+['0.9.0','0.10.0'][i],fill=['#ddd5c9','#efc682'][i],font=font)
  img.paste(Image.open('../'+sub+'/'+name+'.png').resize((864,554),Image.Resampling.LANCZOS),(x,y+72))
img.save('../Comparativa-0.10.0.jpg',quality=93)

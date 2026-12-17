from pathlib import Path
import json
s=Path('Atlas-Astra-0210.html').read_text().replace('0.21.0 Astra','0.22.0 Astra',2).replace('34/64 (53,13 %)','37/64 (57,8125 %)').replace('34 de 64 intervenidas · 53,13 %','37 de 64 intervenidas · 57,8125 %')
i=s.index('const data=')+len('const data=')
data,n=json.JSONDecoder().raw_decode(s[i:])
geo=json.load(open('atlas.geojson'))
changes={'B7':'Residencia Betania, patio, galería, CAISS y Ramón Canosa','B8':'Benito Galcerán, Camiño Matadoiro y Rego das Flores','C8':'Antonio Bas, terrazas, desniveles y accesos'}
assert sum(d['estado']=='Pendiente' for d in data)==30
for d,f in zip(data,geo['features']):
 k=d['id'];assert k==f['properties']['id']
 if k in changes:
  assert d['estado']=='Pendiente'
  d.update(color='astra22',estado='Intervenida · Astra 0.22.0',correcciones=[changes[k]],referencias=['PNOA-MA IGN, OSM, Catastro INSPIRE y OVC'],fidelidad='Huellas contrastadas y alturas interpretadas',problemas='Sin levantamiento de cotas. Fotografías de distintas fechas',pendientes=['Perfeccionar traseras, alturas y accesos privados',{'B7':'Interior de manzana y patios','B8':'Estado de cierres y edificios deteriorados','C8':'Confirmar alturas de los áticos'}[k]])
  f['properties'].update(d)
pending=[d['id'] for d in data if d['estado']=='Pendiente']
assert len(pending)==27
print('Pendientes',', '.join(pending))
Path('atlas.geojson').write_text(json.dumps(geo,ensure_ascii=False))
s=s[:i]+json.dumps(data,ensure_ascii=False)+s[i+n:]
s=s.replace("if(a.id==='H8')","if(a.id==='B7')").replace('</style>','button.astra22{background:#34578aee;color:white}</style>').replace('<div id="legend">','<div id="legend"><span>B7, B8 y C8 · Astra</span>')
Path('Atlas-Astra-0220.html').write_text(s)

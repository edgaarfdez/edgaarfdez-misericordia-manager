from pathlib import Path
import json
s=Path('Atlas-0.26.0.html').read_text().replace('0.26.0 · Integración','0.27.0',2).replace('37/64 (57,8125 %)','40/64 (62,5 %)').replace('37 de 64 intervenidas · 57,8125 %','40 de 64 intervenidas · 62,5 %')
i=s.index('const data=')+len('const data=')
data,n=json.JSONDecoder().raw_decode(s[i:])
geo=json.load(open('atlas.geojson'))
changes={'D8':'Rego das Flores y Jesús Noya, patios y cierres','E8':'Antonio Bas, Campo de Urraca y Juan Donapetry','A8':'Benito Galcerán, Lodeiro y Camiño Matadoiro'}
assert sum(d['estado']=='Pendiente' for d in data)==27
for d,f in zip(data,geo['features']):
 k=d['id'];assert k==f['properties']['id']
 if k in changes:
  assert d['estado']=='Pendiente'
  d.update(color='este27',estado='Intervenida · 0.27.0',correcciones=[changes[k]],referencias=['PNOA-MA IGN, OSM, Catastro INSPIRE y OVC'],fidelidad='Huellas contrastadas y alturas interpretadas',problemas='Sin levantamiento de cotas. Fotografías de distintas fechas',pendientes=['Perfeccionar traseras, alturas y accesos privados','Revisar alturas y medianeras'])
  f['properties'].update(d)
pending=[d['id'] for d in data if d['estado']=='Pendiente']
assert len(pending)==24
print('Pendientes',', '.join(pending))
Path('atlas.geojson').write_text(json.dumps(geo,ensure_ascii=False))
s=s[:i]+json.dumps(data,ensure_ascii=False)+s[i+n:]
s=s.replace("if(a.id==='H8')","if(a.id==='B7')").replace('</style>','button.este27{background:#34578aee;color:white}</style>').replace('<div id="legend">','<div id="legend"><span>D8, E8 y A8 · 0.27</span>')
Path('Atlas-0.27.0.html').write_text(s)

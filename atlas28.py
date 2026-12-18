from pathlib import Path
import json
s=Path('Atlas-0.27.0.html').read_text().replace('0.27.0','0.28.0',2).replace('40/64 (62,5 %)','43/64 (67,1875 %)').replace('40 de 64 intervenidas · 62,5 %','43 de 64 intervenidas · 67,1875 %')
i=s.index('const data=')+len('const data=')
data,n=json.JSONDecoder().raw_decode(s[i:])
geo=json.load(open('atlas.geojson'))
changes={'A6':'Casino, varadero y marina','A7':'Ramón Canosa y equipamientos de Lodeiro','B6':'Gadis, pistas y arbolado'}
assert sum(d['estado']=='Pendiente' for d in data)==24
for d,f in zip(data,geo['features']):
 k=d['id'];assert k==f['properties']['id']
 if k in changes:
  assert d['estado']=='Pendiente'
  d.update(color='lodeiro28',estado='Intervenida · 0.28.0',correcciones=[changes[k]],referencias=['PNOA-MA IGN, OSM, Catastro INSPIRE y OVC'],fidelidad='Huellas contrastadas y alturas interpretadas',problemas='Sin levantamiento de cotas. Fotografías de distintas fechas',pendientes=['Perfeccionar traseras, alturas y accesos privados','Revisar alturas y medianeras'])
  f['properties'].update(d)
pending=[d['id'] for d in data if d['estado']=='Pendiente']
assert len(pending)==21
print('Pendientes',', '.join(pending))
Path('atlas.geojson').write_text(json.dumps(geo,ensure_ascii=False))
s=s[:i]+json.dumps(data,ensure_ascii=False)+s[i+n:]
s=s.replace("if(a.id==='H8')","if(a.id==='B7')").replace('</style>','button.lodeiro28{background:#34578aee;color:white}</style>').replace('<div id="legend">','<div id="legend"><span>A6, A7 y B6 · 0.28</span>')
Path('Atlas-0.28.0.html').write_text(s)

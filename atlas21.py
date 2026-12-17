from pathlib import Path
import json
s=Path('Atlas-0.20.0.html').read_text().replace('0.20.0','0.21.0 Astra',2).replace('32/64 (50 %)','34/64 (53,13 %)').replace('32 de 64 intervenidas · 50 % territorial','34 de 64 intervenidas · 53,13 % de celdas')
i=s.index('const data=')+len('const data=')
data,n=json.JSONDecoder().raw_decode(s[i:])
geo=json.load(open('atlas.geojson'))
changes={'H7':'Caseta de piedra y huertas','H8':'Vivienda escalonada y sendas de Chamorro'}
for d,f in zip(data,geo['features']):
 k=d['id'];assert k==f['properties']['id']
 if k in changes:
  d.update(color='astra21',estado='Intervenida · Astra 0.21.0',correcciones=[changes[k]],referencias=['PNOA-MA IGN, OSM, Catastro INSPIRE y OVC'],fidelidad='Huellas verificadas y fachadas interpretadas',problemas='Sin levantamiento de cotas',pendientes=['Revisar traseras, alturas y accesos privados','Verificar parcela 3452234PJ1335S' if k=='H7' else 'Verificar escalera'])
  f['properties'].update(d)
pending=[d['id'] for d in data if d['estado']=='Pendiente']
assert len(pending)==30
print('Pendientes',', '.join(pending))
Path('atlas.geojson').write_text(json.dumps(geo,ensure_ascii=False))
s=s[:i]+json.dumps(data,ensure_ascii=False)+s[i+n:]
s=s.replace("if(a.id==='G6')","if(a.id==='H8')").replace('</style>','button.astra21{background:#31846aee;color:white}</style>').replace('<div id="legend">','<div id="legend"><span>H7 y H8 · Astra</span>')
Path('Atlas-0.20.0.html').with_name('Atlas-Astra-0210.html').write_text(s)

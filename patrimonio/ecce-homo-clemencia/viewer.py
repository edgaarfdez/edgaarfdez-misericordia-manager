from pathlib import Path
import base64,json,subprocess
subprocess.run(['node_modules/.bin/esbuild','visor.js','--bundle','--minify','--outfile=app.js'],check=True)
d={n:base64.b64encode(Path('entrega/'+k+'-Estudio.glb').read_bytes()).decode() for n,k in zip('EC',['Ecce-Homo','Clemencia'])}
views={}
for n in 'EC':
 views[n]=json.load(open(n+'test.json'))['cam']
 for v in views[n]:
  v['photo']=sorted(Path('../inputs/juego misericordia').glob('IMG*'))[v['id']].name
d['views']=views
Path('entrega/Visor-Patrimonio.html').write_text(Path('visor.html').read_text().replace('DATAHERE',json.dumps(d)).replace('APPHERE',Path('app.js').read_text().replace('</script','<\\/script'))+'\n<!--\n'+Path('node_modules/three/LICENSE').read_text()+'-->')

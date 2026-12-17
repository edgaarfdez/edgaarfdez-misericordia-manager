from pathlib import Path
import base64,json,subprocess
subprocess.run(['node_modules/.bin/esbuild','visor.js','--bundle','--minify','--outfile=app.js'],check=True)
d={n:base64.b64encode(Path(file).read_bytes()).decode() for n,file in zip('EAC',['entrega/Ecce-Homo-Estudio-02.glb','../../patr/entrega/Ecce-Homo-Estudio.glb','../../patr/entrega/Clemencia-Estudio.glb'])}
views={}
for n in 'EC':
 views[n]=json.load(open(('' if n=='E' else '../../patr/')+n+'test.json'))['cam']
 for v in views[n]:
  v['photo']='image(5).png' if v['id']==20 else sorted(Path('../../inputs/juego misericordia').glob('IMG*'))[v['id']].name
views['A']=views['E']
d['views']=views
Path('entrega/Visor-Patrimonio-02.html').write_text(Path('visor.html').read_text().replace('DATAHERE',json.dumps(d)).replace('APPHERE',Path('app.js').read_text().replace('</script','<\\/script'))+'\n<!--\n'+Path('node_modules/three/LICENSE').read_text()+'-->')

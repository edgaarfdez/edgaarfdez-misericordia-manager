"""Extraer la geometría de máxima resolución y el terreno desde el juego, sin alterar el HTML de entrega."""
import os,base64,json,csv,math,sys
from pathlib import Path
import vistas28 as V
from playwright.sync_api import sync_playwright
out=Path('out');out.mkdir(exist_ok=True)
urban=Path('urban.js')
original=urban.read_text()
try:
    marker='    update,cutaway,santaInterior,'
    assert original.count(marker)==1
    urban.write_text(original.replace(marker,marker+"""
    inspeccion29:()=>({mdt(){
      const b=batch();b.flat(data.edge,()=>0,0x899967)
      const m=b.mesh(),p=m.geometry.attributes.position
      for(let i=0;i<p.count;i++)p.setY(i,suelo(p.getX(i),p.getZ(i)))
      return m
    },fixed,tiles,coast,zona,wharf,zoomBridge,one(row){
      const [id,p,x,z,h]=row,m=zona28.models[id]||zona27.models[id]
      if(!m)return [['Viveiro_'+id,district([row],true)]]
      const ancla=rigidoEdificio(p,z,h),fn=zona28.models[id]?lodeiro:este
      return ['fachada','cubierta'].map(part=>{
        const b=batch({ancla});fn(b,id,H,true,part)
        return [(zona28.models[id]?'Lodeiro28_':'Este27_')+m.cell+'_'+id+'_'+part,b.mesh()]
      })
    }}),
"""))
    V.build()
finally:
    urban.write_text(original)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle'])
    p=b.new_page(viewport={'width':1000,'height':650}, reduced_motion='reduce')
    p.on('pageerror',lambda e:print('ERROR',str(e)[:350]))
    p.goto(Path('v28.html').resolve().as_uri(),timeout=120000)
    for k in ['new','skip']:p.locator('[data-id="'+k+'"]').first.click(timeout=120000)
    p.wait_for_function('()=>window.fly',timeout=120000)
    for a in [[0,0,-.6,.7,35],[-64,400,1.08,.6,65],[-60,690,2.6,.9,120]]:
        p.evaluate('a=>fly(a)',a);p.wait_for_timeout(2000)
    pts=list(csv.DictReader(open('altimetria/puntos_control.csv')))
    medir=Path('audit/altimetria/validar.py').read_text().split("MEDIR = r'''")[1].split("'''")[0]
    ctrl=p.evaluate(medir,[[float(q['x']),float(q['z'])] for q in pts])
    bare=p.evaluate('pts=>pts.map(([x,z])=>__altimetria.suelo(x,z))',[[float(q['x']),float(q['z'])] for q in pts])
    for q,(y,k,ys),natural in zip(pts,ctrl,bare):
        q['suelo_mdt']=natural+4.37
        q['transitable']=ys+4.37
        q['capa0290']=k;q['cota0290']=round(y+4.37,4) if y is not None else None
    with open(out/'controles.csv','w') as f:
        w=csv.DictWriter(f,fieldnames=pts[0].keys());w.writeheader();w.writerows(pts)
    for ref in ('alt_mdt50cm','alt_mdt02','alt_juego'):
        dif=[q['cota0290']-float(q[ref]) for q in pts if q[ref] and q['cota0290'] is not None]
        print('Diferencias',ref,len(dif),'EAM',sum(map(abs,dif))/len(dif),'RMSE',math.sqrt(sum(v*v for v in dif)/len(dif)),'máx',max(map(abs,dif)))
    route=json.load(open('sectores/itinerario.json'))['points']
    assert route[0]==route[-1]
    profiles={'Procesión':route,**{k:v['traza'] for k,v in json.load(open('altimetria/perfiles.json')).items()}}
    sampled={}
    for k,path in profiles.items():
        sampled[k]=p.evaluate("""pts=>{
          let d=0,s=[]
          for(let i=1;i<pts.length;i++){
            const [x,z]=pts[i-1],[u,v]=pts[i],l=Math.hypot(u-x,v-z),n=Math.max(1,Math.ceil(l/.25))
            for(let j=i===1?0:1;j<=n;j++){
              const a=x+(u-x)*j/n,b=z+(v-z)*j/n
              s.push([d+l*j/n,__suelo(a,b)+4.37,a,b])
            }
            d+=l
          }
          return s
        }""",path)
        s=sampled[k]
        print('Perfil',k,len(s),'longitud',round(s[-1][0],2),'máx Δy en 25 cm',round(max(abs(t[1]-u[1]) for t,u in zip(s,s[1:])),3))
    json.dump(sampled,open(out/'perfiles.json','w'),allow_nan=False)
    centros=list(csv.DictReader(open('Edificios-0280.csv',encoding='utf-8-sig'),delimiter=';'))
    alturas=p.evaluate('pts=>pts.map(([x,z])=>__altimetria.suelo(x,z))',[[float(row['X']),float(row['Z'])] for row in centros])
    json.dump({r['ID']:h for r,h in zip(centros,alturas)},open('centros.json','w'),allow_nan=False)
    rows=p.evaluate(Path('audit/escena29.js').read_text())
    print('Mallas y vértices',len(rows),sum(r['count'] for r in rows))
    with open('vertices.f32','wb') as f:
        for i,row in enumerate(rows):
            n=p.evaluate('i=>window.pack29(i)',i)
            assert n==24*row['count']
            if row['group']=='Edificios':row['despeje']=p.evaluate('test29')
            for start in range(0,n,393216):
                f.write(base64.b64decode(p.evaluate("""i=>{let s="";for(let j=i;j<Math.min(mmBytes.length,i+393216);j+=32768)s+=String.fromCharCode(...mmBytes.subarray(j,Math.min(mmBytes.length,j+32768)));return btoa(s)}""",start)))
            if i%500==0:print('Mallas exportadas',i)
    alertas=[]
    for k in sorted(set(r['id'] for r in rows if 'despeje' in r)):
        h=[r['despeje'] for r in rows if r['id']==k and 'despeje' in r]
        l=min(s[0] for s in h);u=max(s[1] for s in h)
        if l>.05 or u<.1:alertas.append([k,round(l,2),round(u,2)])
    print('Revisión de contacto por lote individual. Alertas de separación >5 cm o altura libre <10 cm',len(alertas),alertas[:40])
    json.dump(rows,open('mallas.json','w'))
    b.close()

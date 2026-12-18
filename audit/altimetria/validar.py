"""Operación Viveiro Altimetría · validación cuantitativa del terreno del juego.

Uso (desde la raíz):  python3 audit/altimetria/validar.py
Salida: altimetria/puntos_control.csv, altimetria/validacion.json, altimetria/perfiles.json,
        altimetria/recorrido_pendientes.json

Altitud del juego = cota de la superficie de suelo realmente dibujada (la más alta de las mallas de suelo
etiquetadas: base, paseos, atrios, jardines, rampas) medida en el navegador sobre la geometría construida, más Y0.
Referencias:
  · MDT50cm 2024 (fuente de construcción) leído a 0,5 m con interpolación bilineal en la posición exacta;
    mide la fidelidad de la implementación (remuestreo a 1 m + red de 3 m + capas del suelo).
  · MDT02 2015-2016 (vuelo y clasificación distintos): validación independiente. Incluye cambios reales
    entre 2016 y 2024 y la diferencia de clasificación; no se ajusta nada con estos puntos.
"""
import json, csv, math, os, sys, random
from pathlib import Path
import numpy as np, rasterio
from pyproj import Transformer
from shapely.geometry import Point, Polygon, LineString
from shapely.ops import unary_union

RAIZ = Path(__file__).resolve().parents[2]; os.chdir(RAIZ)
sys.path.insert(0, str(RAIZ / 'audit'))
import vistas28 as V
from playwright.sync_api import sync_playwright

Y0 = 4.37
F = RAIZ / 'geo/altimetria/fuentes'
city = json.load(open('city.json'))
atlas = json.load(open('atlas.geojson'))['features']
a2u = lambda x, z: (.362 * x + .93218 * z + 612721.259, .93218 * x - .362 * z + 4835578.943)
u2a = lambda E, N: (.362 * (E - 612721.259) + .93218 * (N - 4835578.943), .93218 * (E - 612721.259) - .362 * (N - 4835578.943))
geo = Transformer.from_crs(25829, 4326, always_xy=True)
celdas = [(f['properties']['id'], Polygon(f['geometry']['coordinates'][0])) for f in atlas]

def muestreo(path):
    d = rasterio.open(path); a = d.read(1).astype(float); a[a < -1000] = np.nan; inv = ~d.transform
    def f(E, N):
        c, r = inv * (E, N); c -= .5; r -= .5; c0, r0 = int(math.floor(c)), int(math.floor(r)); fc, fr = c - c0, r - r0
        q = a[r0:r0 + 2, c0:c0 + 2]
        if q.shape != (2, 2) or np.isnan(q).any(): return None
        return float((q[0, 0] * (1 - fc) + q[0, 1] * fc) * (1 - fr) + (q[1, 0] * (1 - fc) + q[1, 1] * fc) * fr)
    return f
mdt50 = muestreo(F / 'MDT50CM-ETRS89-H29-0008-7-1-COB3-V1_recorte.tif')
mdt02 = muestreo(F / 'MDT02-ETRS89-HU29-0008-2-COB2_recorte.tif')
fuente = np.load(RAIZ / 'geo/altimetria/fuente_mascara.npy')   # 1 MDT50cm, 4 MDT02 por artefacto NPC01
def fuente_en(E, N):
    c, r = int(E - 612600), int(4835835 - N)
    return {1: 'MDT50cm', 2: 'MDT02', 3: 'relleno', 4: 'MDT02 (artefacto NPC01)'}.get(int(fuente[r, c]), '?') if 0 <= r < fuente.shape[0] and 0 <= c < fuente.shape[1] else '?'

# --- Clasificación de la superficie según la cartografía del juego -------------------------------
mar = unary_union([Polygon(city['sea'])]) if isinstance(city['sea'][0][0], (int, float)) else unary_union([Polygon(p) for p in city['sea'] if len(p) > 2])
edif = unary_union([Polygon(p) for _, p, *r in city['buildings'] if p and len(p) > 2]).buffer(0)
vias = []
for row in city['roads']:
    _, tipo, w, p, *_ = row
    if len(p) > 1: vias.append((tipo, LineString(p).buffer(max(1.5, (w or 4) / 2))))
plazas = Polygon(city['plaza']).buffer(0) if city.get('plaza') else Polygon()
def superficie(x, z):
    P = Point(x, z)
    if mar.contains(P): return 'agua'
    if edif.contains(P): return 'bajo edificio'
    for tipo, g in vias:
        if g.contains(P): return 'escalinata' if tipo == 'steps' else ('peatonal' if tipo in ('footway', 'pedestrian', 'path') else 'calzada')
    if plazas.contains(P): return 'plaza'
    if mar.distance(P) < 8: return 'muelle u orilla'
    return 'terreno abierto'
def celda(E, N):
    lon, lat = geo.transform(E, N); P = Point(lon, lat)
    for k, poly in celdas:
        if poly.contains(P): return k
    return '-'

# --- Puntos de control ------------------------------------------------------------------------------
random.seed(280)
pts = []
E0, E1, N0, N1 = 612628, 613526, 4834987, 4835806
for i in range(20):                     # malla regular estratificada (con desplazamiento aleatorio dentro de cada celda)
    for j in range(20):
        E = E0 + (E1 - E0) * (i + random.uniform(.2, .8)) / 20; N = N0 + (N1 - N0) * (j + random.uniform(.2, .8)) / 20
        x, z = u2a(E, N); pts.append(('M%03d' % len(pts), x, z, 'malla'))
zonas = {'Misericordia': (0, 0, 45), 'Puente': (-64, 420, 70), 'Carlos V': (-70.8, 519.4, 22), 'Praza Maior': (-51, 575, 35),
         'Santa María': (-88, 694, 30), 'San Francisco': (85, 640, 40), 'Concepcionistas': (-100, 740, 30), 'Valado': (-68, 795, 25),
         'Noriega Varela': (-165, 495, 40), 'Colegio': (30, 150, 50), 'Pastor Díaz (rúa)': (-70, 630, 40)}
for nombre, (cx, cz, r) in zonas.items():
    for k in range(14):
        a = random.uniform(0, 2 * math.pi); d = r * math.sqrt(random.random())
        pts.append(('Z%03d' % len(pts), cx + d * math.cos(a), cz + d * math.sin(a), nombre))
# Solo puntos dentro del perímetro aprobado
edge = Polygon(city['edge'])
pts = [p for p in pts if edge.contains(Point(p[1], p[2]))]

# --- Medida en el juego -------------------------------------------------------------------------------
MEDIR = r'''(pts)=>{
  const T=__T,suelo=[];__scene.updateMatrixWorld(true)
  __scene.traverse(o=>{if(o.isMesh&&['base','paseo12','ribeira','atrio','Paso_inferior_Ponte'].includes(o.userData.suelo)&&o.geometry?.attributes?.position)suelo.push(o)})
  const C=6,bins=new Map(),key=(i,j)=>i*100003+j
  for(const o of suelo){const p=o.geometry.attributes.position,a=p.array,mw=o.matrixWorld,ident=mw.equals(new T.Matrix4())
    const v=new T.Vector3()
    for(let t=0;t<p.count;t+=3){const tri=[]
      for(let k=0;k<3;k++){v.fromBufferAttribute(p,t+k);if(!ident)v.applyMatrix4(mw);tri.push(v.x,v.y,v.z)}
      if(tri[1]<-4.3&&tri[4]<-4.3&&tri[7]<-4.3)continue
      const nx=(tri[4]-tri[1])*(tri[8]-tri[2])-(tri[5]-tri[2])*(tri[7]-tri[1]),ny=(tri[5]-tri[2])*(tri[6]-tri[0])-(tri[3]-tri[0])*(tri[8]-tri[2]),nz=(tri[3]-tri[0])*(tri[7]-tri[1])-(tri[4]-tri[1])*(tri[6]-tri[0])
      if(Math.abs(ny)/Math.hypot(nx,ny,nz)<.3)continue
      const x0=Math.min(tri[0],tri[3],tri[6]),x1=Math.max(tri[0],tri[3],tri[6]),z0=Math.min(tri[2],tri[5],tri[8]),z1=Math.max(tri[2],tri[5],tri[8])
      for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++)for(let j=Math.floor(z0/C);j<=Math.floor(z1/C);j++){const k=key(i,j);if(!bins.has(k))bins.set(k,[]);bins.get(k).push([tri,o.userData.suelo])}}}
  return pts.map(([x,z])=>{let best=null,capa=null
    for(const [t,n] of bins.get(key(Math.floor(x/C),Math.floor(z/C)))||[]){
      const d=(t[5]-t[8])*(t[0]-t[6])+(t[6]-t[3])*(t[2]-t[8]);if(Math.abs(d)<1e-12)continue
      const l1=((t[5]-t[8])*(x-t[6])+(t[6]-t[3])*(z-t[8]))/d,l2=((t[8]-t[2])*(x-t[6])+(t[0]-t[6])*(z-t[8]))/d,l3=1-l1-l2
      if(l1<-1e-6||l2<-1e-6||l3<-1e-6)continue
      const y=l1*t[1]+l2*t[4]+l3*t[7];if(best===null||y>best){best=y;capa=n}}
    return [best,capa,__suelo(x,z)]})
}'''

def perfil(page, a, b, paso=2.0):
    return page.evaluate('([a,b,p])=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/p)),o=[];for(let i=0;i<=n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;o.push([+(t*L).toFixed(2),+(__suelo(x,z)+4.37).toFixed(3)])}return o}', [a, b, paso])

def resumen_perfil(serie, ref):
    d = [v for _, v in serie]; L = serie[-1][0]
    pend = [(serie[i + 1][1] - serie[i][1]) / max(1e-6, serie[i + 1][0] - serie[i][0]) for i in range(len(serie) - 1)]
    pr = [(ref[i + 1][1] - ref[i][1]) / max(1e-6, ref[i + 1][0] - ref[i][0]) for i in range(len(ref) - 1)] if ref else None
    cambios = sum(1 for i in range(1, len(pend)) if (pend[i] > .005) != (pend[i - 1] > .005) or (pend[i] < -.005) != (pend[i - 1] < -.005))
    return dict(longitud_m=round(L, 1), alt_inicio=round(d[0], 2), alt_fin=round(d[-1], 2), desnivel=round(d[-1] - d[0], 2),
                sube=round(sum(max(0, b - a) for a, b in zip(d, d[1:])), 2), baja=round(sum(max(0, a - b) for a, b in zip(d, d[1:])), 2),
                pendiente_media_pct=round(100 * (d[-1] - d[0]) / L, 2) if L else 0, pendiente_max_pct=round(100 * max(map(abs, pend)), 1),
                cambios_rasante=cambios,
                ref_mdt50=dict(alt_inicio=round(ref[0][1], 2), alt_fin=round(ref[-1][1], 2), pendiente_max_pct=round(100 * max(map(abs, pr)), 1),
                               emc_m=round(math.sqrt(sum((a[1] - b[1]) ** 2 for a, b in zip(serie, ref)) / len(ref)), 3)) if ref else None)

def cadena(nombre):
    """Eje de una vía OSM (city.json): une sus tramos por los extremos y devuelve la cadena más larga."""
    ways = [list(map(tuple, r[3])) for r in city['roads'] if len(r) > 4 and r[4] == nombre and len(r[3]) > 1]
    cads = []
    for w in ways:
        for c in cads:
            if math.dist(c[-1], w[0]) < 1: c += w[1:]; break
            if math.dist(c[-1], w[-1]) < 1: c += w[::-1][1:]; break
            if math.dist(c[0], w[-1]) < 1: c[:0] = w[:-1]; break
            if math.dist(c[0], w[0]) < 1: c[:0] = w[::-1][:-1]; break
        else: cads.append(list(w))
    L = lambda c: sum(math.dist(a, b) for a, b in zip(c, c[1:]))
    return max(cads, key=L) if cads else []
CALLES = {n: cadena(n) for n in ['Rúa Pastor Díaz', 'Rúa María Sarmiento', 'Avenida de Cervantes', 'Ponte da Misericordia', 'Praza Maior',
                                  'Avenida Nicolás Cora Montenegro', 'Rúa Alfolies', 'Calexón do Muro', 'Rúa da Misericordia', 'Avenida de Galicia',
                                  'Travesía da Marina', 'Rúa Irmáns Vilar Ponte', 'Avenida Martín Ledesma']}
CALLES = {k: v for k, v in CALLES.items() if len(v) > 1}
CALLES['Tablero del puente (eje, Misericordia → Carlos V)'] = [(-64.4, 330), (-64.4, 410), (-64.4, 488), (-66, 505), (-70.8, 519.4)]

def main():
    V.build()
    filas = []
    try:
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('CHROME', '/usr/bin/google-chrome'), args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle'])
            p = b.new_page(viewport={'width': 1000, 'height': 700})
            p.add_init_script("""localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}));addEventListener('DOMContentLoaded',()=>{const c=k=>document.querySelector('[data-id="'+k+'"]').click();c('new');c('skip');document.querySelector('#play').style.display='none'})""")
            p.goto(Path('v28.html').resolve().as_uri()); p.wait_for_function('()=>window.fly', timeout=120000)
            for vista in ([-52, 418, 1.44, 1.0, 640], [-160, 700, 2, .9, 300], [60, 650, 2, .9, 300], [0, 0, -0.6, .8, 200]):
                p.evaluate('a=>fly(a)', vista); p.wait_for_timeout(2500)
            medidas = p.evaluate(MEDIR, [[x, z] for _, x, z, _ in pts])
            perfiles = {}
            for nombre, tramo in CALLES.items():
                serie = []; acc = 0
                for a, c in zip(tramo, tramo[1:]):
                    s = perfil(p, a, c); serie += [[acc + d, v] for d, v in (s if not serie else s[1:])]; acc += s[-1][0]
                ref = []
                for d, _ in serie:   # misma traza sobre el MDT50cm original
                    pass
                perfiles[nombre] = serie
            itin = json.load(open('sectores/itinerario.json'))['points']
            ruta = []; acc = 0
            for a, c in zip(itin, itin[1:]):
                s = perfil(p, a, c, 2.0); ruta += [[acc + d, v] for d, v in (s if not ruta else s[1:])]; acc += s[-1][0]
            b.close()
    finally:
        for f in ['v28.html', 'world.v28.js', 'start.v28.js', 'v28.mjs']: Path(f).unlink(missing_ok=True)

    for (pid, x, z, grupo), (yj, capa, ys) in zip(pts, medidas):
        E, N = a2u(x, z); lon, lat = geo.transform(E, N); sup = superficie(x, z)
        if sup == 'agua': continue
        r50, r02 = mdt50(E, N), mdt02(E, N)
        alt = None if yj is None else yj + Y0
        filas.append(dict(id=pid, grupo=grupo, x=round(x, 2), z=round(z, 2), E=round(E, 2), N=round(N, 2), lon=round(lon, 7), lat=round(lat, 7),
                          cuadricula=celda(E, N), superficie=sup, capa_juego=capa, fuente_construccion=fuente_en(E, N),
                          alt_mdt50cm=None if r50 is None else round(r50, 3), alt_mdt02=None if r02 is None else round(r02, 3),
                          alt_juego=None if alt is None else round(alt, 3), alt_red=round(ys + Y0, 3),
                          dif_mdt50cm=None if alt is None or r50 is None else round(alt - r50, 3),
                          dif_mdt02=None if alt is None or r02 is None else round(alt - r02, 3)))
    Path('altimetria').mkdir(exist_ok=True)
    with open('altimetria/puntos_control.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(filas[0].keys())); w.writeheader(); w.writerows(filas)

    def stats(vals):
        v = np.array([q for q in vals if q is not None], float)
        if not len(v): return None
        a = np.abs(v)
        return dict(n=int(len(v)), error_medio=round(float(v.mean()), 3), error_absoluto_medio=round(float(a.mean()), 3), rmse=round(float(np.sqrt((v ** 2).mean())), 3),
                    p95_abs=round(float(np.percentile(a, 95)), 3), max_abs=round(float(a.max()), 3), mas_de_1m=int((a > 1).sum()))
    def grupos(clave, campo):
        out = {}
        for k in sorted(set(r[clave] for r in filas)):
            out[k] = stats([r[campo] for r in filas if r[clave] == k])
        return out
    # Terreno natural representativo: puntos de terreno abierto cuya celda procede del MDT50cm
    natural = [r for r in filas if r['superficie'] in ('terreno abierto',) and r['fuente_construccion'] == 'MDT50cm']
    res = dict(
        puntos=len(filas), sin_medida=sum(1 for r in filas if r['alt_juego'] is None),
        frente_mdt50cm_construccion=stats([r['dif_mdt50cm'] for r in filas]),
        frente_mdt50cm_sin_celdas_sustituidas=stats([r['dif_mdt50cm'] for r in filas if r['fuente_construccion'] == 'MDT50cm']),
        frente_mdt02_independiente=stats([r['dif_mdt02'] for r in filas]),
        terreno_natural_mdt50cm=stats([r['dif_mdt50cm'] for r in natural]),
        errores_mayores_1m_terreno_natural=[{k: r[k] for k in ('id', 'x', 'z', 'cuadricula', 'superficie', 'dif_mdt50cm', 'capa_juego')} for r in natural if r['dif_mdt50cm'] is not None and abs(r['dif_mdt50cm']) > 1],
        por_superficie_mdt50cm=grupos('superficie', 'dif_mdt50cm'), por_superficie_mdt02=grupos('superficie', 'dif_mdt02'),
        por_cuadricula_mdt50cm=grupos('cuadricula', 'dif_mdt50cm'), por_zona_mdt50cm=grupos('grupo', 'dif_mdt50cm'))
    Path('altimetria/validacion.json').write_text(json.dumps(res, indent=1, ensure_ascii=False))

    # Perfiles: juego frente a MDT50cm a lo largo de la misma traza
    salida = {}
    for nombre, serie in perfiles.items():
        tramo = CALLES[nombre]; ref = []; acc = 0
        pts_t = []
        for a, c in zip(tramo, tramo[1:]):
            L = math.hypot(c[0] - a[0], c[1] - a[1]); n = max(1, math.ceil(L / 2))
            for i in range(0 if not pts_t else 1, n + 1):
                t = i / n; pts_t.append((acc + t * L, a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t))
            acc += L
        ref = [[d, mdt50(*a2u(x, z))] for d, x, z in pts_t]
        ok = [i for i, (_, v) in enumerate(ref) if v is not None]
        salida[nombre] = dict(resumen_perfil(serie, [ref[i] for i in ok] if len(ok) == len(ref) else None), traza=tramo, serie=serie)
    Path('altimetria/perfiles.json').write_text(json.dumps(salida, indent=1, ensure_ascii=False))
    # Recorrido procesional del juego: 7 tramos de igual longitud (partición provisional, ver LEEME-0280.md)
    L = ruta[-1][0]; tramos = []
    for k in range(7):
        s = [q for q in ruta if L * k / 7 - 1e-6 <= q[0] <= L * (k + 1) / 7 + 1e-6]
        s0 = s[0][0]; s = [[d - s0, v] for d, v in s]
        tramos.append(dict(tramo=k + 1, desde_m=round(s0, 1), **resumen_perfil(s, None), serie=[[round(d, 1), round(v, 3)] for d, v in s]))
    Path('altimetria/recorrido_pendientes.json').write_text(json.dumps(dict(
        fuente='sectores/itinerario.json (96 puntos, recorrido del juego)', nota='Partición provisional en 7 tramos de igual longitud: el trazado oficial de los siete tramos aún no está en el repositorio. Datos preparados para la fatiga de los portadores; ninguna mecánica nueva.',
        longitud_m=round(L, 1), tramos=tramos), indent=1, ensure_ascii=False))
    print(json.dumps({k: res[k] for k in ['puntos', 'sin_medida', 'frente_mdt50cm_construccion', 'frente_mdt50cm_sin_celdas_sustituidas', 'frente_mdt02_independiente', 'terreno_natural_mdt50cm']}, indent=1, ensure_ascii=False))
    print('errores > 1 m en terreno natural:', len(res['errores_mayores_1m_terreno_natural']))
    for k, v in salida.items(): print(k, {q: v[q] for q in ('longitud_m', 'desnivel', 'pendiente_media_pct', 'pendiente_max_pct', 'ref_mdt50')})
    for t in tramos: print('tramo', t['tramo'], t['longitud_m'], t['desnivel'], t['pendiente_media_pct'], t['pendiente_max_pct'])

if __name__ == '__main__':
    main()

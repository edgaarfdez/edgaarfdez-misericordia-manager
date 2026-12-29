"""Añade metraje de la simulación a los 64 polígonos, sin cambiar el catastro."""
from pathlib import Path
import json
import subprocess
from pyproj import Transformer
from shapely.geometry import LineString, shape
from shapely.ops import transform

atlas = json.loads(Path('Atlas-0390.geojson').read_text())
assert len(atlas['features']) == 64
utm = Transformer.from_crs(4326, 25829, always_xy=True)
script = """
import {rutas} from './viva/ruta.mjs'
import {aUTM} from './altimetria_nucleo.mjs'
let lineas={}
for (const [k,r] of Object.entries(rutas)){
 const longitud=Math.ceil(r.largo/.25)
 lineas[k]=Array.from({length:longitud+1},(_,i)=>{
  const {x,z}=r.en(i*r.largo/longitud)
  return aUTM(x,z)
 })
}
console.log(JSON.stringify(lineas))
"""
rutas = json.loads(subprocess.check_output(['node','--input-type=module','-e',script]))
for f in atlas['features']:
    poligono = transform(utm.transform, shape(f['geometry']))
    # Al intersectar la polilínea completa se perderían los metros de vuelta.
    f['properties']['semana_santa_viva_m'] = {
        nombre: round(sum(segmento.intersection(poligono).length for segmento in
                          (LineString(pts[i:i+2]) for i in range(len(pts)-1))
                          if poligono.intersects(segmento)), 1)
        for nombre, pts in rutas.items()
    }
atlas['semana_santa_viva'] = '0.39.2-alpha.1 · Metros aproximados recorridos en cada celda. Simulación, sin cambios en edificios ni coberturas.'
Path('Atlas-0392.geojson').write_text(json.dumps(atlas, ensure_ascii=False))
for k in rutas:
    valores = {f['properties']['id']: f['properties']['semana_santa_viva_m'][k] for f in atlas['features']}
    print(k, round(sum(valores.values()), 1), [i for i in valores if valores[i]])

"""Escribe docs/ a partir del catálogo, para que las cifras no se desvíen de los datos."""
import json
from pathlib import Path
from collections import Counter,defaultdict
from pyproj import Transformer
A=Path('infraestructura-viaria');c=json.load(open(A/'catalogo/infraestructura.json'));M=json.load(open(A/'catalogo/modelos.json'));V=json.load(open(A/'validacion/resultado.json'));P=json.load(open(A/'catalogo/propuesta_calzada.json'))
ll=Transformer.from_crs(25829,4326,always_xy=True).transform
def mapa(q):
    x,y=ll(*q['utm']);return f'[mapa](https://www.openstreetmap.org/?mlat={y:.6f}&mlon={x:.6f}#map=19/{y:.6f}/{x:.6f})'
n=lambda k,f=lambda q:True:sum(1 for q in c[k] if f(q))
cert=lambda k:' · '.join(f'{a} {b}' for a,b in sorted(Counter(q['certeza'] for q in c[k]).items()))
est=Counter(q['estado'] for q in c['cuadriculas']);dic=c['contraste_juego'];no=[q for q in dic if q['dictamen'].startswith('no aparece')];sus=[q for q in dic if q['dictamen'].startswith('sustituir')];sin=[q for q in dic if q['dictamen'].startswith('sin')]
falta=[q['celda'] for q in c['cuadriculas'] if q['estado'].startswith('pendiente')];par=[f"{q['celda']} ({round(q['ortofoto']*100)} %)" for q in c['cuadriculas'] if q['estado']=='parcial']
zonas=defaultdict(Counter)
for q in c['plazas']:zonas[q['zona']][q['certeza']]+=1
D=A/'docs'
(D/'INTEGRACION-ASTRA.md').write_text(f'''# Infraestructura viaria · integración para Astra

Todo está en `infraestructura-viaria/`. No se ha modificado ningún archivo del juego. Base: `astra/0380-viveiro-autonomo` ({c['meta']['base_git']}).

## Qué usar

| Archivo | Para qué |
|---|---|
| `catalogo/infraestructura.json` | Fuente principal: pasos, plazas, semáforos, detenciones, marcas, mobiliario y las 64 cuadrículas |
| `catalogo/infraestructura.geojson` | Lo mismo en WGS84, para revisarlo en QGIS |
| `catalogo/pintura_a_retirar.json` + `integracion/pintura.mjs` | Quita la pintura antigua que se sustituye. Función pura, no toca los originales |
| `catalogo/propuesta_calzada.json` | {len(P['zonas'])} zonas ({P['total_m2']} m²) que en la realidad son calzada o aparcamiento y hoy se dibujan como acera |
| `glb/marcas_*.glb` | Marcas viales, un archivo por cuadrícula |
| `glb/kit/*.glb` | {len(M)} modelos, cada uno con `_LOD1` y `_LOD2` |
| `integracion/infraestructura.js` | Cargador de referencia para three.js. Opcional |
| `maestros/mobiliario_viario.blend` | Modelos editables |

## Convenciones

- `juego: [x, y, z]` en metros, en los ejes de `city.json`. `y` es `suelo(x,z)`, sin el espesor del pavimento.
- `apoyo` (semáforos y mobiliario) es la cota medida sobre la malla dibujada. Úsala para colocar la pieza.
- `giro` es la rotación Y de three.js. El frente de cada modelo es +Z.
- `certeza`: **A** medido en la ortofoto; **B** existe, con parte de la geometría deducida; **C** indicio, no usar como dato real.
- `carril`: vía de OpenStreetMap, progresiva en metros y sentido respecto al trazado de la vía.

## Semáforos

Dos cruces y ocho cabezas. Cada cabeza se controla por separado con sus nodos `LUZ_ROJO`, `LUZ_AMBAR` y `LUZ_VERDE`.

```js
const I=await infraestructura({{catalogo,base:'infraestructura-viaria/'}});scene.add(I.raiz)
I.estado('SF01-V1','rojo')   // rojo · ambar · verde · apagado
```

Las fases reales **no están verificadas**. `trafico34.mjs` puede seguir con las suyas como simulación. La línea de detención del puente está unos 11 m antes del nodo de OpenStreetMap en un sentido y junto a él en el otro: usa `LD01` y `LD02`.

## Pasos de peatones

Cada paso trae `entrada` y `salida` con `borde`, `espera`, ancho, fondo de la zona de espera y la acera más próxima del juego. Para impedir cruces indebidos basta con permitir la calzada solo dentro del rectángulo `borde`–`borde` × `ancho`.

En `PP10`, `PP15` y `PP17` un extremo no encuentra acera del juego a menos de 1,5 m.

## Aparcamiento

Cada plaza trae centro, `giro` con el morro hacia dentro, medidas, `acceso_vehiculo`, `puerta_conductor`, `acera_proxima` y vía. La entrada de la Cruz Roja cruza `PP04` y la salida del muelle cruza `PP08`: es así en la realidad, y el vehículo debe ceder. Donde la malla actual pone acera sobre una plaza real, está en `propuesta_calzada.json`.

`plaza_astra` relaciona las plazas nuevas con E1–E75. Coinciden {len({q['plaza_astra']['id'] for q in c['plazas'] if q['plaza_astra']})} de las 75, con diferencias de hasta 3 m: si conservas los identificadores, mueve su posición a la nueva. Mientras no lo hagas, llama a `retirarPintura(viario, zonas, {{plazasMuelle:false}})`.

## Orden recomendado

1. Pasar `viario20.json` por `retirarPintura` y `este27.json` y `lodeiro28.json` por `retirarPinturaEste`.
2. En `entorno291.js`, dejar vacío `franjas` (los dos pasos se sustituyen por PP01 y PP02). Quitar `pintarPasos` de `luz37.js`: sus seis pasos del muelle no aparecen en la ortofoto. Si la red peatonal del muelle depende de ellos, decide antes su recorrido.
3. Retirar los cuatro soportes `traffic_signals` de `mobiliario26`: los sustituyen las ocho cabezas nuevas.
4. Cargar marcas y mobiliario.
5. Adaptar la red peatonal y las plazas. Repetir `sh infraestructura-viaria/validacion/medir.sh` si cambia el terreno o el viario.

Los pasos 1 y 2 están probados en la escena real (`visor.mjs --limpio`). El rendimiento en una tarjeta gráfica real no se ha medido.

## Regenerar

```sh
python3 infraestructura-viaria/fuente/generar.py        # catálogo, GeoJSON y marcas
python3 infraestructura-viaria/fuente/maestros.py       # .blend y modelos (necesita bpy)
sh infraestructura-viaria/validacion/medir.sh           # cotas sobre la escena real (necesita Chrome)
python3 infraestructura-viaria/validacion/validar.py
```

Las correcciones se hacen en `fuente/digitalizacion.py`.
''')
(D/'INFORME-AUDITORIA.md').write_text(f'''# Auditoría de la infraestructura viaria de Viveiro

24-12-2026.

## Cobertura

De las 64 cuadrículas: {est['auditada']} auditadas por completo, {est['parcial']} en parte, {est['pendiente: falta ortofoto']} pendientes por falta de ortofoto y {est['sin viario']} sin calles (ría o monte).

- Pendientes: {', '.join(falta)}. Incluyen la capilla y su entorno inmediato.
- Parciales: {', '.join(par)}.

El control de permisos de la sesión bloqueó la descarga antes de terminar. Faltan 11 de 30 hojas; cuatro zonas del noreste se cubren con recortes que ya estaban en el repositorio.

## Resultado

| Elemento | Cantidad | Certeza |
|---|---|---|
| Pasos de peatones | {n('pasos')} | {cert('pasos')} |
| Sendas peatonales pintadas | {n('sendas')} | {cert('sendas')} |
| Plazas de aparcamiento | {n('plazas')} | {cert('plazas')} |
| Líneas de detención y de ceda | {n('detencion')} | {cert('detencion')} |
| Flechas, triángulos y STOP pintados | {n('simbolos')} | {cert('simbolos')} |
| Zonas cebreadas | {n('cebreados')} | {cert('cebreados')} |
| Cruces con semáforo | {n('semaforos')} | existencia A; posición de los postes B y C |
| Farolas nuevas | {n('mobiliario',lambda q:q['id'].startswith('FA'))} | A |
| Contenedores y registros | {n('mobiliario',lambda q:q['id'][:2] in('CO','RG'))} | {' · '.join(f'{a} {b}' for a,b in sorted(Counter(q['certeza'] for q in c['mobiliario'] if q['id'][:2] in('CO','RG')).items()))} |
| Señales verticales propuestas, sin colocar | {n('senales_pendientes')} | C |

### Plazas por zona

| Zona | A | B | C |
|---|---|---|---|
'''+'\n'.join(f"| {k} | {v['A'] or ''} | {v['B'] or ''} | {v['C'] or ''} |" for k,v in zonas.items())+f'''

## Pasos que dibuja hoy el juego

Son {len(dic)}: {len(sus)} se sustituyen por el paso real, **{len(no)} no aparecen en la ortofoto**, {len(sin)} no se han podido comprobar y uno es en realidad una zona cebreada.

| Id | Cuadrícula | x, z | Origen | Dictamen |
|---|---|---|---|---|
'''+'\n'.join(f"| {q['id']} | {q['celda']} | {q['juego'][0]}, {q['juego'][1]} | {q['origen']} | {q['dictamen']}{' (desplazado %.1f m)'%q['distancia'] if q['distancia'] else ''} |" for q in dic)+f'''

## Problemas de geometría encontrados

- **Carriles de aparcamiento sin calzada.** {len(P['zonas'])} zonas ({P['total_m2']} m²) son calzada, aparcamiento o paso y el juego las dibuja como acera. Afecta sobre todo a Rego das Flores, Cervantes, García Dóriga, Praza de Lugo y Ramón Canosa. Propuesta en `catalogo/propuesta_calzada.json`.
- **Estación de autobuses.** El juego pone césped donde hay plazas, una plaza PMR y zonas amarillas. Las dos isletas elevadas de la glorieta son pintura en la realidad.
- **Muelle.** Los pasillos y las isletas del juego encajan con las filas reales. Faltaba la mayoría de las plazas.
- **Paso del puente.** Estaba 6 m más cerca del puente de lo que muestra la ortofoto. Se corrige con la pintura nueva, sin tocar el puente.

La ortofoto no lleva fecha de vuelo en la imagen: un cambio reciente en la calle no se vería.

## STOP

Se leen dos «STOP» pintados en la ortofoto. Uno está en Ramón Canosa (`ST02`, A7). El otro queda unos metros fuera del límite oeste del mapa. No se ha añadido ninguno más.

## Validación

| Prueba | Resultado | Detalle |
|---|---|---|
'''+'\n'.join(f"| {q['prueba']} | {q['resultado']} | {q['detalle'].replace('|','/')[:260]} |" for q in V)+'''

Revisión visual: toda la digitalización se superpuso a la ortofoto y se corrigió. Hay ocho láminas en `comparativas/` con la ortofoto, el juego actual y el juego con la capa. No se ha comprobado nada a pie de calle.

## Modelos

Señales, semáforos, farolas y mobiliario siguen formas normalizadas. **No reproducen la pieza concreta de Viveiro**: no hay fotografías de detalle con licencia comprobada. La altura de farolas y contenedores está por verificar.

## Fuentes

- Ortofoto PNOA máxima actualidad, © Instituto Geográfico Nacional, CC BY 4.0 scne.es. Consultada el 24-12-2026 a 0,15 m por píxel, más los recortes de las comparativas 0.27.0 y 0.28.0 del repositorio.
- © colaboradores de OpenStreetMap, ODbL 1.0: vías, semáforos, bancos, farolas y fuentes ya incluidos en `city.json`, y las etiquetas del nodo 1227767482.
- Terreno: el del proyecto (IGN, CC BY 4.0).
''')
L=['# Lista para comprobar en la calle','','Nada de esta lista está colocado en el juego. Marca lo que exista y corrige lo que no. Las fotos de cada punto permiten también copiar el modelo real.','','## Prioritario','','- [ ] Ciclo y fases de los semáforos del puente y de la Avenida de Galicia. Posición exacta de los postes y si hay pulsador en la Avenida de Galicia.','- [ ] Entorno de la capilla y norte de la glorieta de la Misericordia: pasos, señales y aparcamiento.','- [ ] Muelle, extremo suroeste (junto a la Praza y la Porta de Carlos V): continuación de las filas F y G.','- [ ] Estación: uso de las 12 plazas con pictograma (`ES-A` y `ES-B`) y paradas de autobús.','- [ ] Noriega Varela: si los recuadros `CD01`, `CD02` y `CD03` son carga y descarga.','- [ ] Ramón Canosa: si las seis plazas estrechas `RC-M` son para motos.','- [ ] Rebajes de acera y pavimento táctil en los pasos.','- [ ] Limitaciones de velocidad, direcciones prohibidas y aparcabicis: no se ven desde el aire.','']
g=defaultdict(list)
for q in c['senales_pendientes']:g[(q['codigo'],q['descripcion'])].append(q)
for (k,d),v in sorted(g.items()):
    L+=[f'## {k} · {d}','']
    for q in v:L.append(f"- [ ] `{q['id']}` {q['motivo']} ({q['celda']}) · {q['fuente'][0]} · {mapa(q)}")
    L.append('')
(D/'POR-VERIFICAR.md').write_text('\n'.join(L))
print(est,len(no),len(sus),len(sin))

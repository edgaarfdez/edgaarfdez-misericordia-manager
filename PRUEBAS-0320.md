# Pruebas y rendimiento · Misericordia Manager 0.32.0

## Evidencia reproducible

- [Compilación y pruebas de la versión final del mapa](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50549046197) sobre 89b24409115b272e1208e7fb172ed5de569c8169. El HTML se generó en el flujo con npm ci y se incorporó al [commit del ejecutable](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/b874d532772326ad7906ef4d6b939aa42d4ff9e6). La referencia del juego anterior fue c3e14a00b07a7297cbd44dda2ed5091afaab3dea.
- [Capturas, HTML, validaciones y datos originales de los fotogramas](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50549046197/artifacts/17333903335). El artefacto de Actions tiene retención limitada. La entrega conserva las medidas por escena, tiempos y una selección de capturas a escala reducida.
- [Recompilación del HTML publicado y repetición de las pruebas](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50549712022) en b874d532772326ad7906ef4d6b939aa42d4ff9e6. Dos compilaciones consecutivas idénticas entre sí y al archivo en Git. Pasaron 63 de 63 pruebas, la validación del atlas, el control del GLB y Chrome, sin avisos de Actions sobre las versiones de Node.

## Resultados

| Control | Evidencia y límite |
|---|---|
| Pruebas del proyecto | 63 aprobadas, 0 fallos y 0 omitidas. Las 54 anteriores y nueve nuevas. Ejecución local y en Actions. |
| Altimetría y terreno | 367 controles con error máximo de 2,94 mm frente a la red heredada. Sin discontinuidad en las juntas de la rejilla. La superficie de la casa granate se comprobó entre x −99 y −63 y z −6 y 18, con vecinos a 3 m en los dos ejes positivos. |
| Sectorización | 64 cuadrículas, 752 identificadores de inventario y 48 modelos específicos contrastados en ambos niveles de detalle. La comprobación de IDs no valida alturas o materiales reales. |
| Viario | 712 muestras libres en ocho ejes, control de 29.321 caras y 9.999 cantos. Se detectaron 15 solapes numéricos de área conjunta 6,08 × 10⁻⁹ m². Los 129 ejes candidatos heredados no tienen tráfico simulado. |
| Puente | 83 perfiles por estribo y 97 pares por junta. Cero huecos en la muestra, con diferencias máximas de 5,17 y 2,68 mm. Pruebas de paso inferior, muros laterales y cuatro enlaces del tablero. |
| Navegación | 99.954 muestras de barrido, incluidos descartes y desvíos. Nueve destinos de ida y vuelta, dos inaccesibles y un control en origen. El caso plaza pasa por el arco y por más de 90 nodos del tablero. |
| Búsqueda | Mismas longitudes que Dijkstra con 4.329 frente a 10.117 extracciones para los destinos alcanzables y el origen. Probados cierre, reapertura, invalidación, cancelación y cambio de ruta en un tramo. |
| Chrome | 55 capturas durante las pruebas de las dos versiones, 0 errores de JavaScript o consola registrados. WebGL2 operativo en escritorio 1280 × 800 y móvil emulado 390 × 844. Cambio de destino, cámara, aviso de bloqueo, cancelación, marcha y llegada a calle:-51000:575000. El clic final en la plaza mantuvo el estado de llegada. El recorrido largo se activó por el selector. |
| Interiores y ambiente | Se quitaron y repusieron las cubiertas de capilla, Santa María y claustros. Se comprobó el tejado de Santa María en emulación móvil. Se conservaron terreno y ruta. Las capturas distinguen día, noche, marea alta y baja y lluvia frente a seco. No se verificó la física real del agua. |
| Guardado | Carrera nueva de la 0.31.0 cargada en la 0.32.0 dentro del mismo perfil mediante la clave de almacenamiento del juego. Se comparó el contenido antes y después del paseo y fue idéntico. No se ha leído ni alterado una partida privada de Edgar. |
| GLB | 97.669.580 bytes, 865 mallas, 64 grupos de atlas, 2.019.149 triángulos. Comprobados cabecera, tamaño, índices al leer posiciones, colores, coordenadas finitas y modelos identificados. El GLB local y el de Actions tienen el mismo SHA-256. Pendiente importación efectiva en Blender. |

## Descartes y cambios de conectividad

Se reclasificaron los 403 descartes originales. De los 195 por obstáculo, 141 mostraron un contacto o diferencia de nivel y 50 permanecen fuera hasta comprobar el inventario. Los cuatro falsos positivos del arco se recuperaron. Se conservaron fuera 126 pendientes y 82 pasos por agua según las reglas del mapa. El filtro inicial actual rechaza 401 tramos, incluidos dos candidatos nuevos de la plaza. Corresponden a 193 obstáculos, 126 pendientes y 82 cruces de agua.

El segundo filtro parte de 7.062 nodos y 7.059 conexiones candidatas. Descarta 271 conexiones directas por contacto, escalón o gálibo e incorpora dos segmentos por cada uno de los 13 desvíos laterales aceptados. Quedan 7.059 − 271 + 26 = 6.814 conexiones. Se eliminan los nodos sin conexiones. Las 674 filas de Validacion-0320.csv relacionan los 403 casos históricos y los 271 contactos de la segunda fase. No deben sumarse como descartes actuales. Movilidad-0320.json contiene la distribución de los componentes y los recorridos. Barrido-0320.json conserva los rechazos, apoyos y contadores.

## Comparación del mismo recorrido · ejecución 50549046197

Se usaron Chrome 159.0.8154.58 en Linux, WebGL2, ANGLE con SwiftShader, escala de dispositivo 1, movimiento reducido y calidad 0. Ambas versiones empezaron con partidas nuevas y el mismo tamaño de ventana. Se solicitaron 60 dibujos por versión, con 12 por escenario. El primer dibujo tras cada cambio de cámara se excluyó. Los 55 restantes se contabilizaron tras dibujar con llamadas y triángulos positivos. Se midió el intervalo entre dibujos. No se mide la duración de la cola de GPU, la presentación al monitor ni la frecuencia de llamadas vacías.

| Indicador | 0.31.0 | 0.32.0 |
|---|---:|---:|
| Triángulos del modelo estático | 1.994.384 | 2.019.149 |
| Triángulos enviados por dibujo | 166.372,56 | 96.571,24 |
| Llamadas de dibujo | 22,02 | 22,02 |
| Geometrías y texturas contabilizadas por el renderizador | 65,76 y 12,33 | 65,76 y 12,33 |
| Intervalo medio | 280,29 ms | 194,84 ms |
| Percentil 95 | 700 ms | 433,3 ms |
| FPS a partir de la media | 3,57 | 5,13 |
| Arranque hasta partida y comprobación del contexto | 5,912 s | 5,078 s |
| Memoria JS usada al finalizar la muestra | 240,0 MiB | 663,8 MiB |
| Memoria JS tras forzar recolección mediante CDP | 35,0 MiB | 23,1 MiB |

La repetición 50549712022 registró 4,11 frente a 5,25 FPS, 243,02 frente a 190,30 ms por dibujo y un percentil 95 de 616,7 frente a 283,4 ms. El arranque pasó de 6,046 a 4,807 s. La lectura de memoria antes de la recolección fue de 222,6 frente a 248,4 MiB. Tras liberar objetos se repitieron 35,0 frente a 23,1 MiB. El CSV conserva ambas ejecuciones. La dispersión previa aconseja vigilar la asignación transitoria.

La reducción de triángulos por dibujo es del 41,95 % y aparece en los cinco encuadres. Se aplicaron zonas de descarte más pequeñas sobre el viario, patios, mobiliario, paseo y puente. Se reutilizan las posiciones y colores de los lotes. La carga total del GLB aumenta en 24.765 triángulos. Los datos no permiten atribuir el cambio en FPS a una causa única.

La lectura antes de la recolección subió en esta pasada. Es una muestra puntual, no el máximo de la aplicación. La primera lectura usa performance.memory y la segunda Runtime.getHeapUsage tras solicitar HeapProfiler.collectGarbage. Se compara cada método entre versiones, sin restarlos entre sí. No incluyen toda la memoria nativa ni la del dispositivo gráfico. El coste transitorio de crear las mallas necesita seguimiento. Las cifras de la ejecución anterior con 2,36 FPS no se han mezclado con este ensayo.

La configuración automática conserva los perfiles bajo, medio, alto y ultra, los límites de resolución y densidad de instancias y las sombras de calidad variable. En el perfil medido las sombras están desactivadas. No se ha separado el tiempo de CPU, GPU, agua, reflejos, iluminación, vegetación o transparencias. El equipo de ejecución no permite demostrar los objetivos de 60 FPS en escritorio y 30 FPS en teléfono. Falta comparar sesiones de uso real en GPU y teléfono físicos.

## Itinerario 4

El trazado conservado enlaza capilla, puente, Galicia, Cervantes, Margarita Pardo de Cela, Plaza Mayor, María Sarmiento, puerta de Carlos V, puente y capilla. El muestreo cada 50 cm como máximo examina 95 segmentos y 1.347,45 m de polilínea del modelo. El giro máximo entre segmentos es de 97,83° y la mayor pendiente muestreada es del 12,53 %. No se detectaron contactos en el eje para el cilindro individual. La prueba transversal desplaza el centro en incrementos de 25 cm hacia cada lado, con tope de 2 m por lado y con la altura de referencia del eje. Los tramos 56–59, 61 y 62 dan una separación entre centros inferior a 2 m. El valor requiere medir la sección real y el barrido al girar. Tampoco certifica los umbrales de los templos.

## Reproducción del juego

Node 24.24.0, npm 11.21.3, esbuild 0.25.11, three 0.180.0, lucide 0.468.0 y fflate 0.8.4. El entorno local no pudo descargar mediante npm ci y su caché tenía versiones distintas. El build comprueba las versiones instaladas y los módulos incluidos. Se descartó la compilación local provisional. La distribuida procede de la instalación limpia de Actions. Se actualizaron checkout y setup-node a v6 y upload-artifact a v7.

```sh
npm ci
npm ls --depth=0
npm run atlas
node audit/procesion32.mjs
npm run build
npm test
node audit/cierre292.mjs
node audit/viario291.mjs ejes.csv --comprobar
npm run glb
```

Para las pruebas adicionales se necesitan Python con NumPy, Shapely, Pillow y Playwright, Chrome y el HTML original en base310/Misericordia.html. La variable CHROME admite la ruta del ejecutable. Ejecutar npm run test:viario, python audit/juntas30.py Viveiro-0.32.0.glb y python audit/web320.py. El flujo de la rama recupera la base por su commit. El atlas en CSV se regenera con el código. Las hojas visuales y el contraste de paños son evidencias adjuntas.

## Identidad de los archivos

- HTML autónomo de 8.334.436 bytes, SHA-256 c4c37b26133fe97690b3d7169528c45f5a1ae6bc38f188013d3b8aae3d2ff30f.
- GLB descomprimido, SHA-256 913cebff2d76322ca1976a575072f88eae2e7621550973d782a4a9e16d0fb94a.
- El HTML 0.31.0 utilizado como control tiene SHA-256 3bacb21a14012655bd8c0fcd51492f9bba62857fd27a6ba8bac1967dcc5b8ffa.

## Anexo reproducible de los apoyos

El CSV independiente compara las alturas de la arista sin cortes y con cortes, sometidas a la misma transformación real de vértices. La referencia es suelo menos 16 cm, como el terreno base. Se miden los puntos de corte y cuatro subintervalos por tramo. Los valores negativos corresponden a aristas por debajo de esa referencia. El ensayo no mide la precisión del MDT ni la visibilidad desde una calle.

Para repetirlo, utiliza una copia temporal descomprimida del código con npm ci y ejecuta el siguiente bloque en su raíz. La instrumentación modifica solo esa copia. Se comprobó que la salida coincide byte a byte con Apoyos-0320.csv.

```sh
python3 - <<'PY'
from pathlib import Path
p=Path('apoyo32.js')
s=p.read_text().replace('import {suelo,Hmodelo}', 'import {suelo,Hmodelo,ALT,desplazar}')
bloque=r''' if(id){
  const par=(a,b,c)=>{const u=desplazar([...a,...b,...c],Array(9).fill(0),[base,base,base],ALT).pos;return [u[1],u[4]]}
  const [y0,y1]=par(a,c,d)
  let pre=-1e4,post=-1e4
  for(let i=1;i<perfil.length;i++){
    const t=perfil[i-1][0],s=perfil[i][0]
    if((s-t)*Math.hypot(a[0]-c[0],a[2]-c[2])<.0001)continue
    const l=mix(a,c,t),r=mix(a,c,s),[lo,hi]=par(l,r,mix(e,d,s))
    for(const w of [...cortes.filter(q=>q>=t&&q<=s),...Array.from({length:5},(_,k)=>t+(s-t)*k/4)]){
     const [x,_,z]=mix(a,c,w),terreno=suelo(x,z)-.16
     pre=Math.max(pre,y0+(y1-y0)*w-terreno)
     post=Math.max(post,lo+(hi-lo)*(w-t)/(s-t)-terreno)
    }
  }
  const m=globalThis.comparacion32??=new Map()
  const key=JSON.stringify([id,a,c,d,e,base])
  m.set(key,{id,pre,post})
 }
'''
p.write_text(s.replace(' if(id)apoyos.set',bloque+' if(id)apoyos.set'))
Path('contraste.mjs').write_text(r'''import {malla} from './audit/huella32.mjs'
import {cells} from './audit/escena29.mjs'
import fs from 'node:fs'
malla()
const data=[...globalThis.comparacion32.values()],rows=[]
for(const id of new Set(data.map(q=>q.id))){
 const out=data.filter(q=>q.id===id)
 const top=k=>Math.max(...out.map(q=>q[k]))
 rows.push([id,cells.find(c=>c.edificios.includes(id))?.id,out.length,top('pre').toFixed(4),top('post').toFixed(4),out.filter(q=>q.pre-q.post>.01).length,out.filter(q=>q.post>.01).length])
}
fs.writeFileSync('muestra.csv','\ufeffID;Celda;Paños únicos;Cota máxima sobre el terreno de referencia sin subdividir (m);Cota máxima subdividida (m);Paños con mejora superior a 1 cm;Paños por encima de 1 cm\n'+rows.map(r=>r.join(';')).join('\n')+'\n')
''')
PY
node contraste.mjs
cmp muestra.csv Apoyos-0320.csv
```

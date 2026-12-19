# Registro de pruebas · 0.31.0

## Entorno y alcance

- La ejecución 50514464877 de la 0.30.0 terminó correctamente. Se consultó el registro de web300.py antes de comenzar. Su medición de 60 callbacks por segundo no equivale a dibujar 60 cuadros de la ciudad.
- El Mac rechazó el proceso aislado de Chromium al registrar el puerto Mach. El navegador real se ejecutó en GitHub Actions con Playwright, Chrome para Linux y WebGL2 mediante SwiftShader. Sin aceleración de una GPU física. La prueba móvil emula un perfil táctil y una ventana de 390 × 844.
- El primer suavizado del terreno alteraba M032. Se corrigió conservando los nodos de apoyo y se repitieron los 367 controles. La verificación de integridad de world.js excluye expresamente solo las modificaciones de ambiente y diagnóstico además del ajuste histórico del recorrido. Las firmas originales del resto se conservan.
- En la primera ejecución del nuevo flujo funcionó la prueba de navegador, pero falló el cotejo del HTML recompilado con otras versiones de dependencias. Se recuperó y verificó el HTML exacto de la entrega. Las dos compilaciones se prueban por separado. El árbol de la versión final ya incluye el objeto exacto.
- En una extracción independiente del código local se regeneraron el HTML, el GLB y el CSV con las dependencias disponibles en el Mac. Los tres archivos resultaron idénticos a los entregados, comprobado con cmp.
- Pruebas pendientes en Blender, Android e iOS físicos, GPU dedicada, memoria GPU y proceso completo. Las pruebas sobre el viario y los controles de altura son muestrales. Las imágenes de inspección del GLB no intervienen en el resultado WebGL.

## Escena en Chrome

Banco interno a 1280 × 800. Se fuerzan 60 dibujos en cinco lugares, descartando el primer cuadro de cada uno. Se calculan los FPS con los otros 55 intervalos, nivel 0, movimiento reducido. La memoria es una lectura de heap JS tras la secuencia, sin forzar recolección. No es una prueba térmica ni una captura de memoria total. Los tiempos pueden variar con el servidor y la caché.

Primera prueba del HTML exacto, [ejecución 50543903755](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50543903755). La comparación de marea alta y baja y la de lluvia y seco exige capturas distintas. El control de tejados contrasta los estados de los botones y las pruebas de escena verifican el desplazamiento y la recuperación de las tres cubiertas.

```text
1413516f2df5b13d9cc629f333ef98abb7ea79a3
18ff4227f2c1a95a4a9656052d8dff8f1bd90580
04f37be0f28724dd0e4c75f8b6b6c92d20e4baf3
# tests 54
# pass 54
# fail 0
HTML de entrega 4b88cb0c1f9e2455c95060ff9300af2f6b292bd4
ARRANQUE 0300 ['WebGL 2.0 (OpenGL ES 3.0 Chromium)', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)', True] 12.055
METRICAS 0300 {'calls': 21.02, 'triangles': 169357, 'geometries': 64.76, 'textures': 12.33, 'dtMs': 543.01, 'level': 0, 'fps': 1.84, 'p95ms': 1416.5, 'heapMiB': 232.2}
0300 general 0 errores
0300 puente 0 errores
0300 puerta 0 errores
0300 plaza 0 errores
0300 cruce 0 errores
ARRANQUE 0310 ['WebGL 2.0 (OpenGL ES 3.0 Chromium)', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)', True] 7.919
METRICAS 0310 {'calls': 22.02, 'triangles': 166372.56, 'geometries': 65.76, 'textures': 12.33, 'dtMs': 400.28, 'level': 0, 'fps': 2.5, 'p95ms': 1016.6, 'heapMiB': 235.3}
0310 general 0 errores
0310 puente 0 errores
0310 puerta 0 errores
0310 plaza 0 errores
0310 cruce 0 errores
0310 ameixoa 0 errores
0310 ria 0 errores
0310 lodeiro 0 errores
0310 noriega 0 errores
0310 granate 0 errores
0310 oeste 0 errores
0310 tunel 0 errores
0310 sur 0 errores
0310 capilla 0 errores
0310 capilla0 0 errores
0310 capilla1 0 errores
0310 santa-maria 0 errores
0310 santa-maria0 0 errores
0310 santa-maria1 0 errores
0310 claustros-sf 0 errores
0310 claustros-sf0 0 errores
0310 claustros-sf1 0 errores
0310 dia 0 errores
0310 alta 0 errores
0310 baja 0 errores
0310 auto 0 errores
0310 lluvia 0 errores
0310 seco 0 errores
0310 noche 0 errores
ARRANQUE 0310-movil ['WebGL 2.0 (OpenGL ES 3.0 Chromium)', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)', True] 6.152
0310-movil puente 0 errores
0310-movil santa 0 errores
0310-movil santa-interior 0 errores
ARRANQUE limpia ['WebGL 2.0 (OpenGL ES 3.0 Chromium)', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)', True] 7.85
limpia puente 0 errores
```

## Registros del Mac

Se incluyen los resultados de la batería de Node, el control de ocho ejes, los recorridos de ida y vuelta, el muro, las juntas y la validación del GLB.

```text

> vertical@0.31.0 test
> node --test test.mjs vertical.test.mjs altimetria.test.mjs audit/integracion29.mjs integracion29.test.mjs audit/expansion31.test.mjs

✔ coordenadas: ida y vuelta UTM ↔ juego sin deriva (1.1645ms)
✔ ejes: la rotación conserva distancias (escala 1:1, sin espejo) (0.200167ms)
✔ escala vertical 1:1 y sin inversión: la ría es lo más bajo, el monte del este lo más alto (0.166291ms)
✔ valores válidos en todo el perímetro aprobado (sin NaN, rango físico) (127.97075ms)
✔ continuidad: sin escalones entre cuadrículas ni en la red del terreno (88.044875ms)
✔ coincidencia con la rejilla fuente (MDT50cm a 1 m) en los nodos de la red (0.946125ms)
✔ capas del suelo: dos capas superpuestas conservan su separación en todo punto (no se atraviesan) (13.44425ms)
✔ agua: lo que está bajo y = -4.3 no se desplaza (1.321917ms)
✔ cuerpos rígidos: los edificios no se inclinan ni flotan (asiento en la cota mínima de la huella) (16.785291ms)
✔ puente: el tablero sigue el perfil del MDT, no el lecho de la ría (0.362125ms)
✔ perfiles: pendiente media de la Rúa Pastor Díaz razonable y reproducible (0.545333ms)
✔ Polígonos de agua en las 19 celdas, área por sector con tolerancia de un metro cuadrado (2.7025ms)
✔ E1 conserva su huella y dos niveles de detalle finitos con cumbrera común (0.888292ms)
✔ La Travesía deja libre la rampa y la pista al sur del estribo (7.493625ms)
✔ Bifurcación, menor salto entre nodos manteniendo el asiento de la casa (0.268667ms)
✔ Paseo, pasos de peatones y calles enlazadas por sus vértices reales (1.726166ms)
✔ Dos aceras y corredor inferior continuos, sin atajo vertical bajo el puente (2.524583ms)
✔ Sin navegación sobre agua abierta ni a través de huellas bloqueadas (22.408875ms)
Puntos con superficie urbana añadida: 9
Desviación máxima neumático/pavimento (m) 0.004391011590426062
Pintura por paso en m² [ 9.680309302033715, 15.229499999999943 ]
✔ 64 cuadrículas, 752 registros y seis zonas integradas sin duplicados (0.918292ms)
✔ 48 edificios en dos niveles de detalle, desplazamiento y malla coincidentes (231.542875ms)
✔ Patrimonio, huerta, colegio, parque y jardines conservados (10.050083ms)
✔ Túnel sin obstáculos en seis trayectorias y con dos niveles transitables (515.837208ms)
✔ Cada cubierta se abre y recupera su cota original (8.478708ms)
✔ Control de la superficie integrada en 367 puntos del archivo altimétrico (197.988208ms)
✔ El terreno queda bajo el pavimento de los claustros de San Francisco (5.710125ms)
✔ Batería de la capilla: 20 apoyos sobre aparcamiento y césped por debajo (1207.03775ms)
✔ Cubiertas: pendientes positivas, sin caras duplicadas ni degeneradas (0.735625ms)
✔ La sombra de perímetro no atraviesa el patio (0.266375ms)
✔ Cierre escolar continuo con apoyos cada 25 cm de muestreo (130.044625ms)
✔ Dos pasos en los nodos peatonales y caras horizontales sin degeneración (49.160792ms)
✔ Fuentes originales por ID Git y contrato de perímetro, gestión, cámara y tejados (13.432083ms)
✔ 64 celdas, 43 intervenidas incluidas 7 perfeccionadas y 752 IDs únicos (1.852667ms)
Controles, máximo frente a alt_red (m) 367 0.0029362736543392387
✔ 367 controles de la red utilizada por Claude y continuidad en los ejes de Astra (410.270834ms)
48 lotes comprobados y 233125 vértices rígidos
✔ 48 edificios específicos · cubiertas rígidas y apoyos en el lote del juego (1320.295167ms)
Error máximo en el centro del vehículo, m 1.1102230246251565e-16
✔ 5.401 muestras de la trayectoria, mismo recorrido en planta y vehículo sobre la rasante (79.7455ms)
✔ Boca del paso inferior libre en las dos mallas del puente, sin descarte por shader (643.464458ms)
✔ inicio 5000 EUR, 600, 20 EUR (1.988084ms)
✔ cuota única de 12000 y año de 52 semanas (4.965ms)
✔ cuota dentro del rango y cambio posterior al cobro para año siguiente (1.720667ms)
✔ presupuesto no mueve efectivo (0.182917ms)
✔ gasto real y rechazo sin mutar (0.237375ms)
✔ campaña cambia saldo y cofrades, sin límite artificial de acciones (0.286458ms)
✔ Jueves Santo 2027 y 2028 se calculan correctamente (0.125709ms)
✔ guardado separado, recuperación exacta (0.59475ms)
✔ rechazo estado dañado (0.13925ms)
✔ una sola modificación anual de cuota (1.629167ms)
✔ compra y mantenimiento del inventario (0.226667ms)
✔ 52 semanas, cuotas exactas, cero duplicados, gastos y conservación (14.3415ms)
✔ centimos y cuotas tras campaña (0.697625ms)
✔ cada acto solo una vez, recompensa al cierre de su semana (0.919167ms)
✔ deuda y recuperación sin destitución (0.332291ms)
✔ límite del almacén y protección (2.367875ms)
✔ 12 temporadas, conciliación y 36 actos (1586.716083ms)
✔ reserva, escritura concurrente e independencia del legado (1.806792ms)
ℹ tests 54
ℹ suites 0
ℹ pass 54
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 7615.705584
{
  '72230576': { libre: 184 },
  '232569902': { libre: 40 },
  '377660710': { libre: 184 },
  '395907284': { libre: 145 },
  '625734714': { libre: 71 },
  '783473703': { libre: 22 },
  '783473704': { libre: 12 },
  '869896462': { libre: 54 }
}
Ida 22 segmentos, 234.71 m
Vuelta 15 segmentos, 233.38 m
terreno y mobiliario 99322 triángulos, 0 contactos
puerta 3694 triángulos, 0 contactos
orillas 4660 triángulos, 0 contactos
puente 0 11367 triángulos, 0 contactos
edificios 0 3381 triángulos, 0 contactos
puente 1 29875 triángulos, 0 contactos
edificios 1 6305 triángulos, 0 contactos
acceso segunda diferencia media a 1 m 0.03515589213274999 0.0002098948530360837
bifurcación segunda diferencia media a 1 m 0.16598105891990783 0.06413751327551365
Tramo 1 holgura respecto a huella descontando albardilla (m) 3.615182214675451
Tramo 2 holgura respecto a huella descontando albardilla (m) 0.44480729734029656
Tramo 3 holgura respecto a huella descontando albardilla (m) 0.7170930232558139
Tramo 4 holgura respecto a huella descontando albardilla (m) 5.858561831884246

> vertical@0.31.0 build
> node build.mjs

865 mallas 1994384 triángulos 96480852 bytes
1994384 triángulos
309.89 97 pares, huecos 0 diferencia máxima 0.005173078380588003
490.38 97 pares, huecos 0 diferencia máxima 0.0026813093558255563
865 966
GLB verificado 1994384

real	0m7.288s
user	0m7.163s
sys	0m0.100s

```

## Confirmación de la rama con el HTML ya guardado

[GitHub Actions 50544437745](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50544437745) · resultado satisfactorio con permiso de solo lectura. [Capturas y mediciones originales](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50544437745/artifacts/17332252979) sujetas a retención de GitHub.

```text
3facf696ab88f99df1c7199115e0f0731dca506a
18ff4227f2c1a95a4a9656052d8dff8f1bd90580
4b88cb0c1f9e2455c95060ff9300af2f6b292bd4
04f37be0f28724dd0e4c75f8b6b6c92d20e4baf3
# tests 54
# pass 54
# fail 0
ARRANQUE 0300 ['WebGL 2.0 (OpenGL ES 3.0 Chromium)', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)', True] 11.19
METRICAS 0300 {'calls': 21.02, 'triangles': 169357, 'geometries': 64.76, 'textures': 12.33, 'dtMs': 547.25, 'level': 0, 'fps': 1.83, 'p95ms': 1349.97, 'heapMiB': 232.6}
0300 general 0 errores
0300 puente 0 errores
0300 puerta 0 errores
0300 plaza 0 errores
0300 cruce 0 errores
ARRANQUE 0310 ['WebGL 2.0 (OpenGL ES 3.0 Chromium)', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)', True] 8.169
METRICAS 0310 {'calls': 22.02, 'triangles': 166372.56, 'geometries': 65.76, 'textures': 12.33, 'dtMs': 423.02, 'level': 0, 'fps': 2.36, 'p95ms': 1016.6, 'heapMiB': 235.3}
0310 general 0 errores
0310 puente 0 errores
0310 puerta 0 errores
0310 plaza 0 errores
0310 cruce 0 errores
0310 ameixoa 0 errores
0310 ria 0 errores
0310 lodeiro 0 errores
0310 noriega 0 errores
0310 granate 0 errores
0310 oeste 0 errores
0310 tunel 0 errores
0310 sur 0 errores
0310 capilla 0 errores
0310 capilla0 0 errores
0310 capilla1 0 errores
0310 santa-maria 0 errores
0310 santa-maria0 0 errores
0310 santa-maria1 0 errores
0310 claustros-sf 0 errores
0310 claustros-sf0 0 errores
0310 claustros-sf1 0 errores
0310 dia 0 errores
0310 alta 0 errores
0310 baja 0 errores
0310 auto 0 errores
0310 lluvia 0 errores
0310 seco 0 errores
0310 noche 0 errores
ARRANQUE 0310-movil ['WebGL 2.0 (OpenGL ES 3.0 Chromium)', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)', True] 6.532
0310-movil puente 0 errores
0310-movil santa 0 errores
0310-movil santa-interior 0 errores
ARRANQUE limpia ['WebGL 2.0 (OpenGL ES 3.0 Chromium)', 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)', True] 8.706
limpia puente 0 errores
```

# Inventario de optimizaciones

## Conservadas

| Cambio | Causa medida | Dónde | Efecto |
|---|---|---|---|
| GLB de la capilla como módulo ESM | esbuild copiaba los 9,5 MB byte a byte: 8 s de CPU y basura | `modules/capilla-interior/modelos/*.bin.js` | Arranque 26,4 → 9,9 s sin GPU |
| Índices fijos y `WEBGL_multi_draw` | El índice completo se reenviaba al girar o al pasar de cámara a reflejo | `fluido/sectores.js` | Ría y Noriega: 4 MB → 0,2 MB por fotograma |
| Sombra y reflejo recortados por cajas | La sombra dibujaba siempre la malla entera | `fluido/sectores.js` | Hasta un 20 % menos de triángulos en la pasada de sombra |
| Vértices unidos y atributos de 16 bits | Dos de cada seis vértices repetidos | `fluido/compactar.js` | Geometría −28 % |
| Orden de dibujo de delante atrás | 4–5 capas sombreadas por píxel | `fluido/orden.js`, `fluido/sectores.js` | 1,5–3,2 capas |
| Manzanas levantadas y unidas por pasos | Una manzana costaba de 30 a 150 ms de golpe | `urban.js` | Más de 33 ms: de 30–66 a 2–3 fotogramas |
| Prioridad por rumbo y por huecos | Se rehacían mejoras antes que lo que faltaba | `urban.js` | Aparece antes lo que está delante |
| Puente y paseo preparados en ratos libres | Se construían al verlos por primera vez | `urban.js`, `world.js` | Sin parón al llegar |
| Desplazamiento rígido sin listas temporales | Decenas de listas por triángulo | `fluido/desplazar.js` | Menos recolector; resultado idéntico al núcleo |
| Instancias escritas directamente | Matrices y colores intermedios por pieza | `escena35.js` | 500 vecinos: P99 15,8 → 8,7 ms |
| Matrices una vez por fotograma | Se recalculaban en cada pasada | `world.js` | Incluido en lo anterior |
| Plano a 8 Hz y solo si se ve | Se repintaba en cada fotograma | `tablero34.js` | Menor |
| Presupuesto de simulación | Tras un parón se ejecutaban hasta 60 pasos seguidos | `paseo32.js` | El reloj cede; no se acumula trabajo |

## Descartadas o aplazadas

| Idea | Motivo |
|---|---|
| Modificar `altimetria_nucleo.mjs` | Está protegido por firma. La vía rápida vive fuera |
| Pasada previa de profundidad | Prometedora en gráficas de PC, pero puede causar parpadeo de superficies y no hay una con la que comprobarlo |
| Web Workers para manzanas | El generador arrastra casi todo el código y los datos: duplicaría la memoria. El reparto por pasos ya deja 2–3 tirones |
| Workers o ECS para vecinos | Con 600 vecinos la vida urbana cuesta unos 2 ms por fotograma |
| SharedArrayBuffer, WebAssembly | Exigen cabeceras de servidor: incompatibles con abrir un HTML local |
| KTX2 y Basis | Las texturas del territorio se generan al arrancar; no hay imágenes que comprimir. Sí servirá para los GLB de patrimonio |
| Atlas de texturas | Ya existe una matriz única de 16 materiales |

## 25-12-2026 · tras unir la consolidación 0.38.3

Medido en un contenedor de 2 núcleos sin gráfica (CPU del hilo principal, no son FPS). Comparando en la misma
máquina con la versión del 24-12, a pie la CPU había subido alrededor de un 30–40 % en la mayoría de vistas
(una pasada por versión; el ruido entre pasadas llega a ±30 %).

| Cambio | Antes → después | Veredicto |
|---|---|---|
| Protagonista: un esqueleto compartido y piezas iguales unidas | 21 mallas y 21 esqueletos → 15 y 1; subidas de textura por fotograma 24 → 1; 6 llamadas menos; imagen idéntica; tiempo de CPU sin mejora distinguible del ruido | se mantiene por los contadores |
| Importar cada JSON de una sola forma (6 archivos entraban dos veces) | HTML 37,66 → 36,16 MB (gzip 18,91 → 18,26 MB); geometría idéntica en 1.151 objetos | se mantiene |

Pendiente y localizado, sin tocar: el envío de materiales (`setProgram`) es el mayor coste de CPU del dibujo;
el protagonista sigue en unos 0,48 ms de 3,15 ms en la estación por sus formas faciales.

## 25-12-2026 · capilla fase 4 (provisional) unida

Desde `claude/assets/capilla-misericordia-ultrarealista` (`feffe5b`). Medido sin gráfica.

- Capilla con el tejado quitado: 201 llamadas y 669.000 triángulos (cerrada: 80 y 131.000). Dentro del presupuesto.
- El HTML pasa de 36,16 a 54,59 MB (gzip 18,26 a 30,35 MB). GitHub avisa a partir de 50 MB y rechaza a partir de 100 MB.
- Unos 12,6 MB son el interior anterior (retablo, Ecce-Homo y Clemencia), que ya solo se usa si falla la lectura
  de la fase 4. No se ha quitado: pendiente de que Edgar apruebe la capilla.

## 30-12-2026 · Operación Hiperrendimiento sobre la 0.39.3

Base: `integracion/main-20261229` (58c5cb7). Medido en un contenedor de 2 núcleos sin gráfica, 1600×900, calidad Alta,
Chrome sin interfaz: coste de CPU del hilo principal y contadores. **FPS, GPU y Apple Silicon: sin medir.**

Las cuatro prioridades ya existían antes de esta pasada: rejilla de luces (`grafico/global.js`), instancias (arbolado,
vecinos, vehículos, infraestructura), fusión y sectorizado de geometría (`urban.js`, `fluido/sectores.js`) y caché de
sombras con sombra móvil aparte (`grafico/motor.js`).

| Cambio | Antes → después | Veredicto |
|---|---|---|
| Asentar los cuerpos rígidos con una sola copia (`fluido/desplazar.js`) | memoria reservada en la travesía 3.859 → 3.101 MB (−20 %); geometría idéntica byte a byte en 5 lugares; tiempos sin diferencia distinguible | se mantiene por los contadores |
| Sombras: agrupar las llegadas de manzanas (400 ms) y alternar las dos cascadas | redibujados ~268 → 141; triángulos de sombra ~206 M → 103 M; media y p99 mejoran solo dentro del ruido; tras asentarse, ≤0,07 % de píxeles distintos frente a un redibujado forzado | se mantiene por los contadores. Contrapartida: una manzana recién cargada puede tardar hasta 0,4 s en proyectar sombra |
| Escribir el asiento sobre las matrices sin `slice` | memoria −4 %; tiempos dentro del ruido | descartado (sustituido por la copia única) |

Comparación final (mediana de 3 tandas alternadas, `medir.mjs`), travesía a pie: media 7,37 → 7,32 ms; p99 19,1 → 19,2;
peor 73 → 62 (el peor caso varía más de un 30 % entre tandas); llamadas 235 → 220; triángulos 1.218 → 1.128 mil.
Vistas fijas: sin cambios fuera del ruido. Arranque: unos 10,5 s en ambas.

Localizado y sin hacer: reservas por fotograma al dibujar vecinos y vehículos (`escena35`), y el compactado de vértices
al cargar (`fluido/compactar.js`), ya bastante ajustado.

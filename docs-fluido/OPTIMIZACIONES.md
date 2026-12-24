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

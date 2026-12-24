# Integración de continuidad 0.38.2-alpha.1

Base de Astra 96754727f1ffab52c628d385663946eaaeb1fb2f.
Base de trabajo de Claude 37712f54db83b101dc5b92a729fa9d23cd3faf36
(claude/juego-integrado). GitHub confirma 115 commits por delante de Astra y
ninguno por detrás. Se conserva el árbol de Claude como base descendiente,
con sus recursos originales y las funciones heredadas de Astra.

| Función | Evidencia y procedencia | Decisión |
|---|---|---|
| Gestión, guardados y censo | Astra, simulation.mjs, store.js, hermandad37.mjs | Conservar y ejecutar regresiones heredadas |
| IA, tráfico y rutas | Astra, vecinos35.mjs, autonomia38.mjs, rutas32.mjs, enlace38.mjs | Conservar contratos e identidades |
| Arte urbano y cámara a pie | Claude, fase2/, real/, docs-viveiro-fase2/ | Conservar integración existente |
| Puente | Claude, fase2/rasante42.mjs y real/calzada40.js | Incorporar elevación a nodos de tablero y retirar compensación visual duplicada |
| Patrimonio y capilla | Astra, modules/capilla-interior y modelos integrados | Conservar; aprobación visual de nuevos modelos pendiente |
| Render y sectores | Claude, grafico/ y fluido/ | Conservar; perfil en GPU física pendiente |

## Cambios de este bloque

rutas32.mjs y rasanteRed43.mjs aplican la elevación de la acera únicamente
a nodos de tablero. El nivel inferior conserva sus cotas. real/calzada40.js
retira la corrección visual previa para evitar duplicarla. Se mantienen los
identificadores y el formato de guardado. Las posiciones intermedias se
interpolan entre nodos, por lo que queda pendiente medir la desviación respecto
a la superficie continua y revisar visualmente los extremos del puente.

## Pendientes de promoción

Repetir semana completa y recargas sobre esta compilación, auditar las rutas
y colisiones en el puente, el trono en Carlos V, los componentes peatonales,
la primera apertura de capilla y la marea. Completar pruebas gráficas,
móvil y GPU física. La versión sigue siendo alfa y requiere revisión de Edgar.

## Regresión de separación

La primera pasada general falló al medir distancia horizontal entre un
peatón del tablero y otro del paso inferior. Se conservó el umbral de 0,52 m
para peatones del mismo nivel, aplicando el margen vertical de 1,65 m que usa
la simulación. El recorrido aislado volvió a pasar con mínimo de 0,837 m
entre peatones del mismo nivel. Se repite la suite completa.

## Comprobaciones de esta copia

- npm ci y npm run build completados.
- npm test completado, incluidas las dos pruebas nuevas de rasante.
- npm run test:urbano, 10 pruebas superadas.
- Chromium con SwiftShader arrancó el HTML, creó una partida de 600 socios
  y mostró patrimonio completo, sin errores de página ni peticiones fallidas.
  La extensión KHR_parallel_shader_compile no estaba disponible.
- La primera ejecución general tuvo un fallo de separación descrito arriba.
  La repetición completa terminó correctamente.
- La prueba de navegador fue breve y coincidió con otras cargas de trabajo.
  No proporciona una medida de rendimiento en GPU física.


## Compilación descargable

El HTML de esta rama se regenera con npm ci y npm run build. El archivo HTML
versionado conserva la compilación anterior hasta incorporar el binario generado.

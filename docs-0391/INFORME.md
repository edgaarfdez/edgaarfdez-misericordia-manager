# Operación Cimientos · 0.39.1-experimental.1

28 de diciembre de 2026. Candidata aislada de integración para Edgar. El motor y la dirección gráfica siguen abiertos. La modificación se limita a ingeniería, gestión, diagnóstico y pruebas. No se han editado inmuebles, cuadrículas, fotografías, maestros Blender ni la web o aplicación de la Cofradía. El registro territorial sigue en Atlas-0390.geojson, sin marcar nuevas zonas como terminadas.

## Consolidación y recuperación

| Rama auditada | Commit | Resultado |
|---|---|---|
| main | d4f1acd | Antecesora de la base, preservada |
| claude/optimizacion | 29cafb3 | Ya incluida en la base |
| claude/039-fluidez-total | 4aaccff | Punto de partida, 0.39.0-alpha.1 |
| fix/0383-plan-portadores | fba06a6 | Los 16 commits se conservan como historia, con cambios en siete archivos. Varias revisiones corresponden a una misma corrección |
| astra/0391-cimientos | 8214dcd | Fusión de las dos líneas, recuperable |
| astra/0391-cimientos | 14217ab | Fuentes experimentales, pruebas y herramientas |

La rama develop (4bd31ec) es histórica. La base solicitada contiene el trabajo posterior de Claude. El conflicto en el final de start.js enfrentaba el arranque en dos tiempos con una línea vacía de la rama de gestión. Se preservó el arranque de Claude, con copiaGuardada en la importación y en la ruta de respaldo. Se mantienen los recursos diferidos, personaje e interior de fase 4.

Las correcciones comprueban puestos enteros, cancelan turnos sin portadores disponibles o caducados, reasignan citas, procesan días intermedios, indican el ejercicio correcto de la próxima cuota y permiten guardar tras recuperar una copia. En la reproducción previa pasaron las cuatro pruebas de guardado y gestión seleccionadas. La quinta falló al comparar el ID Git 02b7e23 de store.js con a28f47c. Se revisó el cambio y se fijó el nuevo ID completo en integracion29.test.mjs. Se mantiene la comprobación byte a byte. El contrato de world.js reconstruye la versión anterior retirando tres cambios exactos con audit/fluidez39/contrato.py.

## Ejecución

Desde un clon del repositorio con Node 24 y npm, en macOS, Windows o Linux, usar una carpeta separada.

```sh
git fetch origin astra/0391-cimientos
git worktree add --detach ../mm-cimientos origin/astra/0391-cimientos
cd ../mm-cimientos
npm ci
node build.mjs Misericordia-0391.html
npm test
npm run test:urbano
npm run test:viario
node audit/intercambio391.mjs intercambio391.json
```

Abrir el HTML recién generado en Chrome o Edge con WebGL 2. El HTML histórico de la raíz conserva la compilación 0.39.0. El ejecutable nuevo se distribuye aparte. Antes de cambiar la ruta del archivo o el navegador descargar la copia de la partida. El almacenamiento local depende del origen.

En partida, abrir **Capas**. Los perfiles Auto, Bajo, Medio, Alto, Ultra, Muy bajo y Personalizado, la resolución adaptable y los límites hasta 120 ya existían en la base y se conservan. F3 abre el panel. Grabar, detener y descargar JSON. Para el recorrido seleccionar **Capilla → Puente → Carlos V · 30 s**, esperar al resultado y descargar JSON antes de volver al juego. Si falla el guardado previo se aborta la entrada. Se protege el autoguardado de posición y los comandos mientras se mide. Al salir se recarga la partida.

El JSON incluye los tiempos del navegador en ms desde el origen de tiempo de navegación, percentiles de FPS y de duración, instantáneas de principio y fin, llamadas, triángulos, objetos en frustum, sectores y celdas aproximadas por centro, vecinos simulados y exteriores, vehículos de tráfico, geometrías, texturas, programas y heap JS cuando el navegador lo permite. Las incidencias apuntan al tramo más caro o al navegador/GPU como hipótesis. Las 64 últimas tareas largas y errores se conservan en memoria sin mensajes ni rutas. Los contadores WebGL no miden bytes de VRAM ni píxeles realmente visibles. Revisar los datos del dispositivo antes de compartir el JSON.

## Rendimiento y límites

- Streaming y LOD. Se conserva la precarga orientada al movimiento. Al completar una manzana se descarta el generador y se liberan las partes copiadas. El límite de reserva se aplica también tras reducir el presupuesto. Los umbrales de detalle se calculan una vez por actualización. No cambia la población ni el radio.
- Geometría. Se conserva el índice compacto, instancing y multi-draw. Se obtiene la extensión por contexto, con renovación tras restauración. Se reutiliza la selección de tramos solo si coinciden transformación y modo de ordenación. Una sombra, cámara o transformación distinta invalida la selección.
- Carga. Los binarios inmediatos se desreferencian tras el registro del mundo y la URL de script se revoca incluso si falla. Los materiales y recursos en uso siguen bajo control del motor. El HTML conserva bloques gzip, DecompressionStream y respaldo fflate. El menú puede responder antes de entrar al mundo.
- Se preservan la simulación interpolada a 20 pasos por segundo, el reloj de dibujo, materiales compartidos, sombras, reflejos y preparación anticipada del interior. No se ha añadido oclusión agresiva ni trasladado la construcción de manzanas a un Worker. Para hacerlo falta separar las dependencias de escena y transferir buffers sin duplicarlos. No hay evidencia suficiente para cambiar texturas o iluminación.
- Ver RESULTADOS.md para mediciones y pruebas. La meta de dos segundos y los 60/120 FPS en hardware físico siguen abiertas.

## Astra 2

Partir del último commit remoto en una rama propia. Comparar primero con 14217ab. Coordinar cambios de start.js, world.js, urban.js, paseo32.js, nucleo39.mjs y fluido/ con Claude. No copiar una carpeta antigua sobre la actual. Conservar los dos padres de 8214dcd, probar los contratos y regenerar el HTML. Si cambia world.js, revisar cada diferencia y la reconstrucción de su firma. Para recuperar la base usar otro worktree en 4aaccff. Evitar force, reset de ramas compartidas o despliegue. El parche acumulado del paquete privado se aplica solo sobre 4aaccff, nunca encima de una rama que ya incluya Cimientos.

## Dependencias, licencias y privacidad

Proyecto UNLICENSED. Three 0.180.0, fflate 0.8.4 y esbuild 0.25.11 bajo MIT. Lucide 0.468.0 bajo ISC con avisos de Feather. Conservar los avisos incrustados. Pruebas opcionales con Playwright, Chrome/Chromium, Python 3, NumPy y Shapely. Consultar FUENTES.md y altimetria/terreno.json para OpenStreetMap ODbL, Catastro y modelos del IGN/SCNE. La propiedad y la autorización de los modelos y fotografías se revisan aparte antes de redistribuir o importar en otro motor.

GitHub informó de visibilidad pública. La referencia de respaldo 3af4bfe sigue en remoto. Una rama de un repositorio público no es una copia privada. No se descargó esa rama ni se añadieron fotos, partidas o datos personales. La retirada de una rama no garantiza que desaparezcan copias históricas. Edgar debe decidir sobre visibilidad y derechos antes de publicar más material.

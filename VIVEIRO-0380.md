# Viveiro autónomo · 0.38.0-alpha.1

Candidata técnica en `astra/0380-viveiro-autonomo`. No promover a estable. Origen del código revisado en GitHub y del paquete de desarrollo 0.37.0-alpha.1, commit `c4f461807cc0ebdda0d9a29cf5dda85759d5a223`. La revisión de develop devolvió `4bd31ec20785fd01b7006091fa19d9e0605b9d00`. Se ha mantenido separada la intervención artística de Claude en `claude/revolucion-grafica-0380` (84936dc). No se ha modificado la web de la Cofradía ni se han preparado recursos artísticos.

## Ejecución y recuperación

Abrir el HTML en escritorio con WebGL 2 y aceleración gráfica. Antes de cambiar de archivo, exportar la partida desde el gestor de partidas y conservar el JSON original. Importar una copia en el nuevo HTML y verificar semana, saldo, miembros y residencia. El almacenamiento local puede cambiar de origen al cambiar de ruta. Para volver atrás, abrir la entrega anterior con el JSON original. La lectura inversa de una partida actualizada no está certificada.

Para reconstruir en un directorio nuevo, usar Node moderno con soporte para atributos de importación JSON y las dependencias de package-lock. No hace falta servidor para jugar.

```sh
git clone --branch astra/0380-viveiro-autonomo https://github.com/edgaarfdez/edgaarfdez-misericordia-manager.git
cd edgaarfdez-misericordia-manager
npm ci
npm run build
npm test
node --test audit/control38.test.mjs audit/enlace38.test.mjs
node audit/red38.mjs
node audit/recuperar38.mjs
node audit/perfil38.mjs
node audit/ensayo38.mjs 1 1 351993
node audit/ensayo38.mjs 7 1 381
node audit/ensayo38.mjs 7 20 837
node audit/validar38.mjs audit/ejecucion-351993.json audit/ejecucion-381.json
git worktree add --detach ../original c4f461807cc0ebdda0d9a29cf5dda85759d5a223
(cd ../original && npm ci && npm run build)
node audit/carga38.mjs ../original
CHROMIUM=/ruta/al/chromium python audit/apertura38.py ../original/Misericordia.html Misericordia.html
CHROMIUM=/ruta/al/chromium python audit/depurar38.py
```

El ZIP permite empezar en npm ci sin clonar. Para comparar, colocar también el árbol anterior en ../original. La carpeta audit contiene salidas de varias fases. Ejecutar los ensayos en una copia para conservar las evidencias. Los scripts Python requieren Playwright y Chromium. El navegador de pruebas fue Chromium 158 sin GPU física. La compilación no añade dependencias al juego.

## Sistemas y decisiones

- **Población.** vecinos35 mantiene identidad, familia, capacidades del hogar, trabajo, perfil, amistades, necesidades y memoria social. La agenda de autonomia38 usa la hora con desfase individual, distancia y necesidad social o de alimentación. El comercio se elige entre establecimientos accesibles y abiertos. Cultos, invitaciones, trabajo y meteorología siguen en el motor anterior. Las viviendas y ocupaciones son aproximaciones ficticias. La población lógica permanece aunque no se dibuje. Se conserva el paso de 50 ms y la actualización de necesidades en intervalos de 0,5 o 1 segundo.
- **Rutas.** Se conserva el grafo peatonal filtrado y A* de rutas32 con caché limitada a 512 búsquedas e invalidación al cerrar un nodo. No se conectan componentes por distancia. Se conservan las comprobaciones de altura, acceso, tablero, cruce y superficie. El índice horizontal de la ría usa las mismas intersecciones que el polígono anterior. No se sustituyen los módulos históricos que siguen siendo importados por pruebas, conversiones y ediciones previas.
- **Incidencias.** Tras 1,1 segundos sin ganar distancia se elimina el desplazamiento lateral de destino. El controlador activa un desvío o retroceso enlazado al objetivo en torno a 2,2–2,74 segundos. Conserva actividad y reserva durante ese intento. El registro circular de 128 sucesos distingue activación y resolución. Cuenta como resolución cambiar de fase, avanzar de nodo o desplazarse 65 cm. No implica necesariamente haber llegado al destino. Los semáforos y esperas regladas tienen su propio control. El historial completo de una sesión extensa no cabe en este registro.
- **Colisiones.** La cuadrícula de 8 m filtra vehículos con una envolvente conservadora y comprueba después el rectángulo orientado. Incorpora L1 y maniobras de E1–E75 al paso peatonal. El índice de poses reutiliza datos mientras vía y progresiva no cambien. Un objetivo de acera ordinario ya no reclama la calzada ante los coches.
- **Muelle.** Una reserva compartida empieza como máximo 22 m antes de la bifurcación, caduca a los 24 segundos de simulación y se cancela al perder la ventana de maniobra. Se serializa con la estación y se consume al entrar. La ocupación se libera tras incorporarse al vial. Los recorridos antiguos sólo se calculan para migrar partidas. Las búsquedas de posición sobre las polilíneas usan búsqueda binaria.
- **L1.** Servicio ficticio con una unidad, tres viajeros propios y 18 plazas. Las ventanas de salida empiezan en horas impares desde las 07 h hasta antes de las 21 h. El horario depende de acceso, embarque y circulación. La cabecera exterior y el muelle son puntos de la simulación. La L1 y las maniobras comparten calzada cerca de (128, 537,08). enlace38 reserva la zona al autobús entre las progresivas 375 m y 55 m pasando por el origen de la línea. Si ya hay maniobra en curso, la L1 frena antes de 405 m. El retorno rodado cede antes de 243 m mientras despeja el cruce. Las progresivas dependen de la geometría actual. Repetir el barrido al cambiarla.
- **Capilla.** Se adelanta la preparación al tiempo libre disponible, se fijan las matrices de mallas estáticas y se coordinan peticiones concurrentes por raíz mediante WeakMap. La lectura de las tres piezas se solapa. El análisis se escalona por pieza y la precarga de programas se lanza sólo con la capilla cerrada y el contexto activo. Se registran por separado lectura, análisis y preparación de programas. El trabajador de texturas se libera también si falla la preparación. Se mantiene la sustitución por pieza y la comprobación de geometría. No se han alterado los binarios patrimoniales.
- **Diagnóstico.** Abrir el HTML con el sufijo `#debug38` e iniciar la partida. Alt+D oculta el panel. En consola, `viveiro38.seguir(22)` cambia de vecino. Consultar `viveiro38.datos()`, `viveiro38.ruta(22)`, `viveiro38.historial()`, `viveiro38.plazas()` y `viveiro38.frames`. El mapa es cenital, independiente de la cámara. Las proximidades no equivalen a impactos físicos confirmados. La memoria depende de la disponibilidad de performance.memory. El panel se destruye con el paseo.

## Límites de la intervención

El auditor recorre el grafo derivado del atlas interno. Atlas-0380.geojson conserva los 64 polígonos y añade movilidad38. El recuento incluye 6.943 nodos, 12.684 aristas dirigidas, 52 pasos y 222 tramos de escalera contando sentidos. Hay 633 componentes y 504 nodos sin salida, sobre todo en D3, C2 y D8. No se debe inferir que sean 504 destinos de ciudadanos ni unirlos por su proximidad. Para Claude queda señalada la cabecera de la L1 en (128, 537,08), donde el acceso al aparcamiento y la parada son coincidentes. También conviene revisar el entorno de (−116,286, 716,976), donde el ensayo semanal detectó una espera prolongada. La causa geométrica no está confirmada.

El viario ordinario no identifica el tablero en 724 muestras de D4, E4 y E5. El auditor las contrasta con los triángulos superiores de calzada de ponte0 y ponte1, generados en ponte14.py. Las 724 muestras caen en la calzada de ambas mallas. Esta clasificación sólo se usa para auditoría y no aplana el paso inferior. No hay nueva verificación topográfica externa. La red contiene componentes separados. El validador geométrico muestrea ejes cada medio metro y no garantiza el barrido de toda la carrocería. Las rampas, accesos privados, transiciones de interiores, viajeros y recorridos a pie del aparcamiento requieren comprobaciones específicas adicionales. La estación usa una cabecera exterior. Falta integrar una flota con varias dársenas, transbordos y embarque de los residentes generales. El paso compartido puede reducir el número de maniobras cuando L1 está en cabecera. La flota usa itinerarios existentes y no ofrece estacionamiento general a todos los tipos de vehículo.

La auditoría se apoyó en AGENTS.md, CURRENT_STATE.md, KNOWN_BUGS.md y Pruebas-0370.md. El paquete contiene directorios parciales de herramientas. Se consultaron instrucciones recuperables en la rama portátil, sin asumir disponibles las 93 integraciones, un servidor MCP, SUMO ni Recast. DESARROLLO-COMUN.md y MATRIZ-0260.md no se recuperaron desde develop. No se validaron individualmente las 110 decisiones. La comparación con la base y las pruebas de regresión no sustituyen esa revisión.

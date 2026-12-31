# Misericordia Manager 0.39.5 α1

Rama de desarrollo `astra2/accesos-y-hermandad-3012` a partir de `astra2/viveiro-jugable-3012` (`98716ab989a9a3a678321d639576c02db3e9649f`). Continúa la partida de Astra 2 con su sistema de guardado y su perímetro. Pendiente de integración con main y con la línea 0.44.

## Cómo jugar

Entra en Vida libre. E interactúa y Q vuelve a la calle. Desde M, elige «Ir andando · Museo · Casa de Hermandad». En recepción, E permite ver la conservación y ordenar el traslado al atrio o a la capilla. El despacho de Presidencia queda al fondo a la izquierda y la reserva a la derecha. Hay horario público de 10 a 19 y acceso de Presidencia a cualquier hora.

Con B abre Familia. Los ocho papeles previstos se asignan a adultos del censo, con sus respectivas rutinas, hogares, llamadas, afinidad e invitaciones. Requieren que existan esos ciudadanos en la partida. Puedes invitar a casa y comer juntos cuando llegue el familiar. En tu vivienda, la mesa del ordenador abre el despacho personal con agenda y ahorro doméstico. La agenda institucional reserva fondos de la cofradía por separado.

## Alcance del mundo

- En C1 se incorpora la entrada a la Casa de Hermandad, su sala recorrible, recepción, despacho y reserva. El interior y su anclaje son una propuesta de juego. No hay levantamiento real del local ni cambios de perímetro, cotas o fachadas del catastro. Los parentescos son de ficción.
- Para los tronos del Ecce-Homo y la Clemencia se reutilizan las andas provisionales. La cruz de guía tiene geometría propia. No se han añadido tallas definitivas. Las tres piezas tienen ubicación persistente, sin copias en origen durante la marcha. El recorrido exterior es una animación local de 16 segundos con seis portadores para cada trono o uno para la cruz. Se preserva el estado al guardar y se excluye el uso simultáneo en procesión. El resto del inventario continúa en gestión.
- La guía a pie añade ramales de acera y cruces, sin abrir la circulación de vehículos ni modificar el grafo autónomo de los vecinos. El generador comprueba terreno, desnivel y bloqueo. La guía conserva los cierres y espera al tráfico. Los ramales son aproximaciones para el simulador, sin certificación cartográfica externa.
- El atlas recorre las 64 cuadrículas. 34 tienen puertas jugables, 30 carecen de ellas. Se registran 698 puertas, 7.085 conexiones no dirigidas y 132 cruces entre cuadrículas. En el grafo de la guía hay 7.028 nodos en la componente principal y 31 en seis grupos separados sin puertas de destino. Las 698 aproximaciones son alcanzables desde el inicio. La comprobación de cada enlace verifica extremos, reciprocidad y longitud positiva. Los permisos, el umbral y el movimiento inicial de interior se comprueban aparte.
- Se han ejecutado 6.478.778 avances de hasta 25 cm por la red de ida y vuelta. Este barrido no equivale a dirigir el avatar con tráfico dinámico ante las 698 fachadas. La prueba adicional de cápsula y suelo sin personas ni tráfico cubre capilla, museo y vuelta desde la posición inicial, sin recolocar al personaje.

## Pruebas del 30 de diciembre

Resultados observados antes del reinicio del entorno. Se perdieron los registros temporales originales, no los scripts. Se ejecutó por archivos la lista de pruebas de package.json. Resultado histórico de 253 pruebas en 45 archivos, sin fallos ni omisiones. Se repitieron 72 pruebas relevantes, incluidas las comprobaciones adicionales de Astra 2. Las dos cifras se solapan. Tras cambiar el renderizado se ejecutaron también 26 pruebas de gráficos, integración y empaquetado y 29 de juego.

La jornada se simuló de mediodía a mediodía con semilla 351993. Se ejecutaron 28.800 pasos de 0,05, con lluvia, velocidades 1×, 4× y 12× y reconstrucción del censo y el tráfico desde el guardado en mitad de la jornada. Los 150 ciudadanos se mantienen y el objetivo de flota es 60. La cantidad de vehículos activos varía por horario y festivos. Al cierre se guardaron 46. Hubo 120 conversaciones, 278 regresos, 0 fallos del planificador, 0 vehículos perdidos y ningún caso de inmovilidad injustificada de al menos una hora según el detector. El máximo de espera vial fue 214,15 s. Solo una persona registró entrada laboral el día festivo. No es una validación de la jornada ordinaria.

## Rendimiento

En renderizadores por software se omite la compilación especulativa de toda la ciudad, los ensayos de materiales y el precalentamiento de puente y costa. Con GPU se agrupan los ensayos. La capilla se pide al aproximarse a pie, sin esperar al barrio entero. Se omite la vista exterior durante la espera y al dibujar la sala. El modo de movimiento reducido permite el cambio de puerta en un paso.

La referencia archivada (0.39.4 α) registró 110,5 s de arranque y 161,3 s desde E hasta la indicación de los bancos. Una primera variante marcó 132,7 y 52,1 s. La revisión 7999ec0 registró 82,2 y 32,0 s. Arranque se mide desde el inicio del script, incluido el arranque del navegador, hasta que aparece la acción de la capilla. El segundo intervalo se calcula desde la marca de E hasta el aviso de los bancos. El ensayo usa Chromium y SwiftShader a 550 × 410 px con movimiento reducido, tráfico y densidad de 150. Se configuraron solo esas preferencias, sin establecer coordenadas, modificar la hora ni acceder a la consola del juego. Son muestras individuales, sin equivalencia garantizada entre máquinas. Sigue siendo lento y no hay medición de Safari ni de hardware Mac.

Con SwiftShader, llvmpipe o softpipe y el perfil «Muy bajo» al abrir el archivo se usan iluminación difusa, color por vértice, un mapa de olas menor y un cielo sin reflejos precalculados. El cambio del material del terreno requiere recargar el archivo tras cambiar el perfil. En B aparecen dos indicadores de sesión. El primero incluye el tiempo que pases en el menú desde que abres el archivo. El segundo termina al enviar el primer dibujo de la capilla al renderizador. Son marcas locales de la aplicación con límites distintos de los de Playwright. No se envían a ningún servidor ni se incorporan al guardado.

En 7999ec0 la prueba de teclado llegó a la capilla, salió, guardó, abrió las ocho relaciones, caminó al museo y llegó a la recepción. Los 86,5 s de ese paseo motivaron recuperar hasta 720 ms de marcha guiada en pasos de hasta 90 ms si cae la frecuencia. También se corrigió el solapamiento de la cabecera al cambiar de menú en ventanas pequeñas.

## Comprobaciones sobre la entrega del 31 de diciembre

El código jugable corresponde al commit cd1fc299f5cb0a780139d3b68e56b322bc904a01. Tras el reinicio del entorno se recuperó la rama desde GitHub, se aplicaron las correcciones de la lista de destinos, de la marcha guiada y del número de versión y se reconstruyó el HTML autónomo. Se repitieron 40 pruebas de acceso, simulación, empaquetado y fluidez sin fallos. El segundo barrido confirmó las 698 puertas, 7.085 conexiones y 6.478.778 avances de la red. Blender importó el GLB de la sala y verificó la existencia de las tres piezas en la misma escena antes de guardar el modelo.

En otra máquina Linux, Chromium 158 y SwiftShader tardaron 35,6 s en la selección de Vida libre, 131,1 s acumulados hasta la puerta y 6,2 s desde la marca E hasta el aviso de bancos. Con Q se volvió a la calle, se abrió Destinos, se guardó y se vieron las ocho relaciones familiares. Al elegir ir andando al museo, la puerta apareció a los 16,5 s. Se comprobó el interior y se activó «Traslado en curso» en recepción. Todo ello desde el inicio normal, sin cambio de posición ni comandos de depuración. El viaje de las andas hasta completar la entrega, su vuelta y la recuperación durante el traslado se verificaron en las pruebas de lógica, no mediante seguimiento visual completo.

El navegador del entorno de pruebas no permite estimar los FPS o los tiempos en un Mac. La cifra de 131,1 s es peor que la primera referencia archivada de 110,5 s. La entrada a la capilla mejora en las dos máquinas. Persisten esperas y no se considera resuelta la fluidez general.

Para comparar en la segunda máquina se compiló también el código de 98716ab con las mismas dependencias. Se utilizó el script de referencia con un tiempo máximo de espera ampliado. En esa repetición 0.39.4 tardó 215,7 s hasta la puerta y 238,4 s desde E hasta el aviso de bancos. Con 0.39.5 se midieron 131,1 y 6,2 s respectivamente. Las ejecuciones son sucesivas, con carga variable del equipo y sin garantizar el mismo estado de caché. Los valores absolutos son insuficientes para asegurar que la experiencia sea fluida.

## Reproducción desde la raíz

Instala con npm ci en un entorno compatible con Node 24. Para las pruebas de navegador hace falta Python con Playwright y Chromium. CHROMIUM permite seleccionar un ejecutable. Las rutas de salida se encuentran fuera del árbol de trabajo.

```sh
node build.mjs ../Misericordia-0.39.5-alpha.1.html
node audit/historica40.mjs ../historica
node --test --test-concurrency=1 conducir/*.test.mjs ia394/mente.test.mjs vida391/pruebas.test.mjs viva/*.test.mjs audit/astra2.test.mjs audit/jugableAstra2.test.mjs mundo393/*.test.mjs
MM_JORNADA=../hora.json node audit/jornadaAstra2.mjs 351993 > ../censo.json
MM_GRAFO=../grafo.json node audit/puertas40.mjs ../Atlas-0395.json
node audit/atlas40.mjs ../Atlas-0395.json ../grafo.json ../Atlas-0395.html
node audit/paseo40.mjs
node audit/museo40.mjs ../Casa-0395.glb
blender -t 2 -b --python-exit-code 1 -P audit/museo40.py -- ../Casa-0395.glb ../Casa-0395.blend
python audit/real40.py ../Misericordia-0.39.5-alpha.1.html
```

Para repetir la jornada desde cero utiliza una ruta de MM_JORNADA que aún no exista. Los generadores opcionales audit/enlaces40.mjs y audit/ramales40.mjs se ejecutan en ese orden solo si se quiere regenerar mundo393/enlaces.json. El atlas utiliza los datos que distribuye el juego.

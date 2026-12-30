# Viveiro jugable · Astra 2 · 30 de diciembre de 2026

Rama `astra2/viveiro-jugable-3012`. El código probado llega a `b3ef481`. Para jugar, abrir **Viveiro-Jugable-Astra2.html** en un navegador de escritorio con WebGL 2 y seleccionar **Vida libre**. En el repositorio, el HTML histórico de la raíz sigue en e9433f0. Para generar esta entrega desde la raíz con Node 24, usar lo siguiente.

```sh
npm ci
node build.mjs Viveiro-Jugable-Astra2.html
```

La compilación entregada mide 32 167 393 bytes. SHA-256 `fdf4e35a70b99072e871de3f6251a318253617c1ad6d177dbccb5241ca64358e`.

## Partida de comprobación

1. Salir a la calle en Vida libre. Usar WASD, Mayús para correr y ratón para mirar. Alejarse unos pasos de la capilla, pulsar M y elegir **Ir andando · Capilla de la Misericordia**. WASD recupera el control y Escape anula el recorrido. La guía usa la velocidad y la cápsula del protagonista. Espera al semáforo y limita los reintentos ante un bloqueo. Si no encuentra conexión segura avisa.
2. E en la puerta. Si la carga tarda, E, Q o Escape la cancelan. Usar E junto a los bancos o acercarse al altar, iniciar la oración e interrumpirla con E. Q para salir cuando no haya actividad.
3. En M, la fila con precio contrata el viaje rápido de cinco minutos por 2 €. La fila **Ir andando** es gratuita. Viajar a Mi vivienda, pulsar E y usar I para beber. Q devuelve al umbral. Repetir con la estación y acercarse al mostrador. Al sentarse en un banco exterior, esperar el final del gesto y caminar para levantarse.
4. B abre Mi vida. Consultar vecinos cercanos, hablar, guardar o cambiar el reloj entre ×1, ×4 y ×12. J muestra planes, avisos de Presidencia y patrimonio. V alterna con gestión. El calendario de una partida nueva arranca el 1 de enero. El hambre, el sueño y la higiene son opcionales. Se conservan estados de ánimo. No se ha añadido envejecimiento.
5. T busca una posición de calzada libre para traer el coche. Puede negarse, como ocurrió en la estación. Acercarse a la puerta del conductor, E, W para acelerar, A/D para girar, S para frenar o retroceder y espacio para el freno de mano. Parar y pulsar E. Si hay una valla o no hay hueco se mantiene el control del coche.

## Procedencia y selección

El primer inventario de Git registró 47 ramas remotas, 7 etiquetas y 420 commits alcanzables en total. 408 pertenecían a la historia de la base. Todas las ramas de esa instantánea estaban contenidas en ella. Se revisaron referencias, mensajes, árboles e historial de los módulos afectados. Los dos ZIP versionados pasaron la comprobación CRC. El de Ecce Homo contiene informes, imágenes y guiones. El de capilla conserva la entrega 1.0.0 anterior al interior activo. Los respaldos externos se contrastaron por inventario y versión, sin ejecutar cada entrega antigua ni descomprimir todos los archivos de la Biblioteca.

La cadena verificada fue `main@453bb6b` → `astra/0394-inteligencia-estabilidad@166b522` → `claude/jugabilidad-viva@e9433f0` → `astra2/integracion-tecnica-mapa-3012@dec7925`. El último tramo añade 990fc65 y dec7925. Se continuó desde ahí sin volver a aplicar los parches. Las etiquetas de interiores antiguos se dejan como archivo porque está conectada la fase 4. No se promueven esculturas pendientes, el arreglo D4 de 0.14.1 ni el paquete antiguo de 93 guías frente a las 120 presentes. Una segunda consulta detectó tres líneas nuevas, evaluadas por separado más abajo.

| Procedencia | Archivos y función comprobada | Decisión y evidencia |
|---|---|---|
| Astra 2 · dec7925 | accesosAstra2.mjs, audit/astra2.test.mjs, mise41/puntos.js, rutas32.mjs, paseo32.js, mundo393/libre.js | Se mantienen los ramales de estación y supermercado, cierres y cotas. Se enlaza la marcha automática con el mismo actor. Pruebas de cierres y recorrido real a la capilla. |
| Astra 2 · 990fc65 | conducir/coche41.mjs, mise41/colision.js, suelo3612.mjs, vecinos35.mjs, trafico35.mjs | Se mantienen el rayado de obstáculos, aceras y continuidad del tráfico. Se corrigen devolución del control, umbrales, visitas y doble corte. Pruebas de valla, pared, bolardo, atasco y conservación del censo. |
| Claude · 775ff6f y e9433f0 | conducir/fisica.mjs, mise41/tercera.js | Reutilizar el coche y la cámara de persecución. Maniobras animadas, entrada controlada, freno, salida y vuelta a pie. |
| Astra 0.39.4 · 18d6658 y 6862c5b | mise41/avatar/humanos.js, mundo393/social.mjs, autonomia38.mjs, ia394/mente.mjs | Mantener memoria, utilidad, parejas y locomoción. Acotar conversaciones dañadas y evitar iniciar charla en un cruce. Ensayo del selector con 20 000 cambios y jornada de censo. |
| astra/0393-mundo-interactivo · 518ca94 | mundo393/paquete.mjs, mundo393/salas.js, vida3611.js | Aprovechar interiores, economía y capa de vida. Censo en capilla y vivienda, invitaciones y agenda. Compra, turno, inventario, permisos y recuperación probados. |
| main · 5d13dcc y 0689a7e | personajes/01-movimiento-humano/animaciones/hombre/vida.glb y personajes/02-viveiro-humano/animaciones/hombre/cotidiano.glb | Activados entrar_coche, salir_coche, llamar_puerta al denegarse la visita, elegir_producto en el estante y tirar_papelera al depositar envases. Se validó la presencia de los cinco en el avatar. Los dos del coche se observaron durante la maniobra. Queda revisión visual individual de los otros tres. |
| main · fcc7825, 92c1281 y e1017f6 | mise41/avatar/humanos41.bin, vehiculos43/flota43.bin y modelos de la flota | Se conserva el cuerpo y se aprovechan turismo, furgoneta y moto existentes. Sin alta de modelos nuevos. B01 mide 10,5 m frente a los 5,8 m simulados en L1 según la entrega artística. Requiere validar gálibos, giros y paradas. |
| astra/semana-santa-viva · 5c26533 | viva/marcha.mjs, viva/desvios.mjs, hermandad37.mjs | Se reutiliza el cortejo y su posición para consultar patrimonio. Se verifican equipo, lluvia, relevos, citas, fondos y cierre del tráfico. |

El inventario histórico tiene 373 clips. El binario inicial, el catálogo ampliado de Vida libre y los estados reproducidos son medidas distintas. El catálogo empaquetado sube de 94 a 99 entradas para el cuerpo del protagonista. El montaje rechaza errores y traslación de raíz en los extras. Se mantienen los estados de marcha, carrera, giro, conversación, asiento, puerta, gestos, oración, cocina y trabajo. Ni los 373 clips ni las siete tallas se consideran validados en pantalla. No hay medición sistemática del deslizamiento de pies.

## Contrato de la Casa de Hermandad y vida institucional

- `mundo393/permisos.mjs` usa rol explícito y reconoce al jugador antiguo por id 0. Presidencia conserva el acceso a capilla y museo aunque se cierre al público. La capilla usa 08–21 h. Para el museo se propone provisionalmente 10–19 h. Las zonas nombradas exigen rol admitido. Los residentes entran en su domicilio. Una amistad por sí sola no abre la puerta. El jugador puede pedir una invitación a un residente adulto con afinidad mínima de 32, válida 24 horas de calendario mientras siga siendo residente. Esos umbrales son ajustables.
- `mundo393/museo.mjs` reserva el identificador `casa-hermandad-museo` junto a la capilla. Claude deberá aportar entrada, salida y salas ordenadas con nodo y zona opcional, hoja orientada, cota y espacios de espera. Puntos de interacción previstos para recepción, cartela con id de pieza y puesto de personal. Reserva admite conservación y Presidencia. Despacho admite directiva y Presidencia. El recorrido excluye salas no autorizadas. Antes de registrar el destino hay que conectar la cola y la salida con la acera, asignar personal y visitantes del censo y validar aforo, cierre y persistencia. Aún no se representa el museo.
- `inventory` sigue siendo el registro único. `ubicacion` da prioridad a la marcha activa y conserva sus metros. `trasladar` verifica origen y rechaza movimientos durante la salida. J muestra «ubicación pendiente» para piezas sin asignación. Queda conectar los anclajes físicos de exposición, montaje de carpa a la derecha del atrio, porte, supervisión y retorno. No hay traslado físico nuevo ni copias de piezas.
- Se preservan agenda, citas, acuerdos, responsables, fondos comprometidos y avisos en hermandad37 y viva. J permite consultar avisos y patrimonio. El dinero doméstico en céntimos permanece separado del libro institucional. El avance y guardado son compatibles con los casos antiguos probados. Siguen pendientes los dos despachos físicos, reuniones 3D, árbol familiar completo y delegación autónoma con consecuencias presidenciales adicionales.

## Incidencias reproducidas

| Pasos | Causa y corrección |
|---|---|
| Alejarse de la capilla con S y pedir el regreso andando | Un peatón ocupa 0,50 m y la guía exigía acercarse a 0,38 m. Se admite 0,58 m en vértices intermedios sin adelantar cruces y se termina dentro del alcance de la puerta. |
| M, viaje a la vivienda 204520319 de C1, E | El último nodo estaba a 3,408 m de la puerta y la interacción requería menos de 3 m. Se comprueba el tramo exterior con suelo y obstáculos. Se verificó entrar, usar agua y salir. |
| Solicitar entrada durante una carga gráfica lenta | El antiguo límite de 15 s podía descartar una carga válida. Cancelación explícita y comprobación de solicitud activa. La prueba retrasa la respuesta, cancela, reintenta y exige una única visita. |
| Activar un corte completo con coches dentro | El test anterior requería su retirada inmediata. Con continuidad de carril, el segundo corte genérico inmovilizaba 11 coches tras 360 s. Ahora prevalece el perímetro concreto, se respetan el cortejo y los cruces, se comprueba cada paso hasta evacuar, se abre de nuevo y se verifica el censo. |

## Validación reproducible

```sh
node --test --test-concurrency=1 audit/astra2.test.mjs audit/jugableAstra2.test.mjs mundo393/*.test.mjs conducir/*.test.mjs ia394/mente.test.mjs vida391/pruebas.test.mjs viva/*.test.mjs audit/movilidad35.test.mjs audit/cruce3611.test.mjs audit/guardado3611.test.mjs
node --test audit/red32.test.mjs
node --test audit/gestion37.test.mjs
node audit/jornadaAstra2.mjs 98765 --muestreo
```

Se completaron 95 pruebas en tres ejecuciones, 80 de juego y guardado, 9 de red y 6 de gestión. El escenario institucional cerró el año con 52 recargas, 13 actos finalizados, 121 movimientos de libro y 624 socios. Se probaron reuniones intermedias al avanzar días y protección de recibos frente a doble cobro. A* y Dijkstra dieron la misma distancia de ida y vuelta en las rutas de prueba. También se ensayaron el cierre del arco, la separación del tablero y el túnel, el cambio de destino y las pendientes. Se observaron dos sesiones con carga lenta del interior antes de la última corrección.

Para repetir la sesión instrumentada con Python, Playwright y Chromium instalado, ejecutar `python audit/recorridoAstra2.py Viveiro-Jugable-Astra2.html`. La variable CHROMIUM permite indicar el ejecutable. El guion deriva del recorrido utilizado, con aserciones añadidas para vivienda, estación, coche y puente. Se ejecuta en una sesión aislada y guarda las capturas en capturas-astra2. La sesión usa el perfil Muy bajo, WebGL por software a 800 × 600, la interfaz de captura del propio juego, avance controlado de fotogramas y selección de la hora para comprobar la madrugada. Los viajes a domicilio y estación usan el menú y el reloj acelerado. Para aislar la prueba del coche, del puente, del banco y de la conversación se preparan posiciones de partida. Esas pruebas no demuestran una ruta continua entre todos los barrios. En el arranque de referencia también aparecieron avisos de incompatibilidad entre textura y muestreador en SwiftShader. No hay medición de fluidez en Mac ni prueba de Safari.

La jornada muestreada recorre 24 horas simuladas, 7 200 pasos de 0,2, 50 ciudadanos y 12 vehículos iniciales. Alterna ×1, ×4 y ×12 compensando el paso real, cambia el clima y reconstruye vecinos y circulación a medianoche. En el registro de la jornada hubo 22 entradas, 18 salidas, 27 conversaciones, 93 regresos, 49 personas distintas en casa y solo una con estado laboral. Las muestras horarias no detectaron bloqueados ni destinos perdidos. Hubo una cola de hasta 152,8 unidades del reloj de tráfico. Los contadores son del simulador, no un recuento visual. La prueba de 150 habitantes y 60 coches a paso completo y la batería histórica completa se interrumpieron. No se atribuye cobertura a todas las agendas, cuadrículas ni velocidades reales de renderizado.

## Coordinación

Las combinaciones temporales de Git con el código de esta entrega no muestran conflictos de texto por separado. Sin publicar fusiones, se ejecutaron accesos, guía, permisos, vida e interiores en cada árbol temporal.

| Rama comprobada | Resultado de la combinación individual | Revisar al integrar |
|---|---|---|
| claude/punto-cero-mapa · 782b0c5 | 25 de 25 | PP05 se desplaza unos 6 m. Usar el nodo físico por id. Revisar la discrepancia de 423 aristas de pasos32 señalada por Claude, ramales sueltos, casa, vallas, San Francisco y coches estáticos. |
| claude/viveiro-real-rescate-artistico · 079669e | 25 de 25 | Mantener el contrato de identidad y clips en mise41/avatar/humanos.js y enlace.js. Falta validar colisión de macetas, pizarras y barriles del nuevo kit. |
| astra1/hiperrendimiento-3012 · 9a82771 | 29 de 29 con motor | Compatibilizados los puntos de inserción en mundo393/libre.js. Mantener el índice de proximidad, salas.js, colision.js y medir costes de visitantes y precarga con una GPU real. |

Se han leído los traspasos de Claude y el informe posterior de Astra 1 en aa20b95. Este último solo añade diagnóstico y documentación sobre 9a82771. El árbol de combinación sigue limpio. La compilación jugable sigue en la base técnica anterior a esas tres ramas. Falta un ensayo gráfico conjunto tras resolver las diferencias entre las dos líneas artísticas. No se ha publicado una fusión ni se ha contactado directamente con los otros autores.

## Herramientas utilizadas

Git y el conector de GitHub para referencias, comparaciones, árboles y publicación sin forzar. Inventario de Biblioteca para localizar entregas. Node 24, npm, esbuild, Three.js r180 y WebGL para compilar y ensayar. glTF Transform y el comprobador de clips del proyecto para canales y tiempos. Python, Playwright, Chromium 143 y SwiftShader para entradas de teclado, interfaz, capturas y trazas. No se cambió de motor ni se ejecutaron Blender, SUMO o un nuevo motor de físicas.

Se consultaron las instrucciones de AGENTS.md y las guías del repositorio sobre integración, rutinas de NPC, utilidad y árboles de comportamiento, vida y relaciones, control y cámara, navegación, tráfico, terreno, animaciones, guardado web, procesiones, depuración de Three.js y regresiones. Se aplicaron al grafo, estados y clips ya disponibles. La comparación con Recast no implicó instalar otra red de navegación. El inventario de las 120 guías no significa que se ejecutasen 120 herramientas.

## Resultado visible de la sesión instrumentada

Desde la Rúa da Misericordia, S desplazó al personaje unos 3,37 m. La guía lo devolvió al radio de entrada sin reposicionarlo. A las 02:00 entró en la capilla, caminó hasta el altar, inició la oración y volvió a la calle. Desde el menú viajó a la vivienda, consumió una unidad de agua y llegó al mostrador de la estación. El saldo bajó de 85 a 81 € por dos billetes. Los clientes comerciales siguen siendo figuras ambientales. Capilla y vivienda sí consultan las presencias del censo.

Se registraron los clips entrar_coche y salir_coche, movimiento y frenada, alternancia de cámara, guardado principal y copia. En el puente el personaje recorrió unos 7,61 m desde el tablero de D4 hacia E4. En el paseo se reprodujeron sentarse, sentado_mirando y levantarse y se recuperó la marcha. El campo clip de la traza puede indicar espera al caminar porque paso39 mezcla la locomoción sobre esa base. El peso de marcha w alcanzó 1 a 1,55 m/s. En Vecinos cercanos el personaje se presentó a Iago Casal Pazos, recibió su respuesta, pasó a Conocido y conservó la ficha al despedirse. La recuperación de partidas se ensayó en Node y la jornada, sin atribuir al recorrido una recarga de navegador que no realizó.

La entrega es una alfa de integración. Las incidencias prioritarias restantes son verificar en hardware real la carga y los tiempos de fotograma, recorrer las puertas restantes de las 64 cuadrículas, contrastar las agendas laborales en días ordinarios y validar los anclajes visuales de las próximas ramas.

## Índice de consultas en .agents/skills del repositorio

| Guías de proyecto consultadas | Aplicación |
|---|---|
| mm-cross-agent-integration | Ascendencia, referencias de entrega y combinación temporal por rama. |
| ai-behavior-trees-utility-ai, game-ai, mm-npc-routines, mm-life-simulation, mm-social-interactions | Evaluación del selector, prioridades, tiempo de charla, salida y permiso de visita. |
| mm-motion-library, mm-third-person-controller, mm-third-person-camera, threejs-gameplay-systems | Catálogo, revisión glTF, solapamiento de entradas y cambios de vista. |
| mm-traffic-integration, mm-terrain-building-qa, mm-recast-navigation-js, mm-procession-simulation | Continuidad del grafo y los carriles, cota, paso peatonal, cortejo. Se conserva el grafo existente. |
| mm-web-save-migrations, mm-simulation-regression | Reconstrucción desde JSON, copia, horarios y semilla reproducible. |
| playwright, web-game-playtest, threejs-debug-profiler | Recorridos con teclado, estados, capturas y avisos gráficos. |

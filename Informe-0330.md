# Misericordia Manager 0.33.0 · Salto generacional

20 de diciembre de 2026 · [Rama de desarrollo](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/tree/astra/0330-salto-generacional) · [Punto de retorno 0.32.0](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/78aee24ed9d5ea38a31b7af427a531c84941191e)

Esta entrega jugable cubre la primera Junta, el control del presidente y la actividad de la calle. El tráfico y los accesos siguen acotados a las zonas verificadas.

## Una primera partida

Abre el HTML descargado en Chrome con WebGL 2. Crea una carrera o continúa la que ya aparece. Si vienes del HTML anterior y el navegador no comparte el almacenamiento entre archivos, exporta la partida desde el menú de la 0.32.0 y recupérala desde **Partidas guardadas** antes de crear otra. Se mantiene una carrera activa por origen. Conserva una copia JSON.

1. Abre **Presidente** para ponerle nombre y edad. Selecciona **Localizar y caminar**. La marca dorada identifica al personaje. Toca una senda conectada o elige Praza Maior. Puedes cambiar de destino, cancelar, soltar la cámara o multiplicar la marcha por 10 o 40. Salir oculta el control, mientras que Cancelar detiene la marcha.
2. Pulsa una persona para consultar las acciones de su ficha. En **Capas** puedes ajustar la actividad, ver el aparcamiento y activar o desactivar el tráfico. El puente es una buena vista para observar ambos sentidos. La hora de actividad es una variable ambiental, independiente del calendario de la partida.
3. Pulsa el edificio posterior a la capilla o entra en **Instalaciones → Casa de Hermandad → Junta de Gobierno**. También puedes usar **Junta** desde el mapa. Elige asuntos y convoca la reunión. Puedes salir y volver desde Calendario.
4. Aprueba o aplaza cada punto. Revisa las consecuencias y cambia cualquier voto antes de firmar. **Firmar y guardar acta** actualiza la partida una sola vez. Las actas están también en la ficha del presidente.
5. Para ver el interior, abre la ficha de la capilla y pulsa **Quitar tejado**. Se mantiene la cámara isométrica. Las vistas de Santa María y los claustros conservan sus propios controles.

## Cambios con efecto en la carrera

| Decisión de la Junta | Efecto en el juego |
|---|---|
| Captación | −100 €, dos cofrades y un punto de satisfacción hasta su máximo. |
| Conservación de la cruz de guía | −50 €, hasta diez puntos de estado y cinco de experiencia. Solo disponible si el bien necesita mantenimiento. |
| Preparar el siguiente acto | Reserva el acto y carga el importe del calendario. La satisfacción y la experiencia del acto se resuelven al avanzar su semana. |
| Aplazar | El asunto queda en el acta sin gasto. |

La convocatoria, las decisiones parciales y el acta comparten el guardado de carrera. Una firma con saldo insuficiente o un asunto que se haya resuelto por otra vía exige revisar el voto. El motor calcula una vista previa sobre una copia y guarda el resultado completo de una sola vez. Un identificador impide volver a firmar la misma sesión. Participan cargos simulados, sin información personal de miembros de la entidad. Las cantidades pertenecen al juego. La semana, los gastos fijos, el cobro de cuotas y la libertad de realizar acciones se mantienen. El desplazamiento conserva el tramo y la fracción recorrida, sin cargos ni avance del calendario. Al recuperar se restaura la posición en reposo.

## Mundo y compatibilidad

- El presidente usa la red peatonal filtrada de la 0.32.0 y A*. Un destino inalcanzable conserva el recorrido anterior. Los peatones usan una banda lateral comprobada contra la malla, con paradas, actividad según la hora y reducción de densidad por nivel gráfico. Hay perfiles de vecino, visitante, turista, cofrade y secretaría.
- La circulación se limita al corredor comprobado de la Misericordia y el puente. Los coches usan dos trazados de sentido opuesto, calculan la pendiente con el apoyo delantero y trasero y mantienen separación. Una maniobra independiente ocupa y libera una plaza existente en el Calexón do Ecce Homo. Hay 2.275 muestras longitudinales entre los tres recorridos y cinco comprobaciones transversales por muestra. Es un control discreto.
- La selección reconoce los grupos de la capilla, la sacristía y el volumen compartido de la Casa de Hermandad y el local de ensayos. Los dos últimos tienen fichas distintas. Se conserva el acceso a la gestión sin desplazamiento obligatorio.
- El [módulo de Claude](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/34a9afea36be50aa5151f8e514f6dd7e8643ab0d) se construye al retirar el tejado. El anclaje es el suelo rígido de la capilla más 0,30 m. Se ocultan el suelo y los grupos interiores anteriores. Se usan el recorte exterior y la luz del juego. En nivel bajo se usan los materiales de respaldo y en los superiores se limitan las texturas a 512 px. El modelo del módulo completo declara 119.292 triángulos, 158 mallas y 44 materiales. La sección visible omite bóvedas, coro alto y muros duplicados.
- El ZIP 3D contiene una instantánea del exterior con agentes y una sección del interior en otro GLB, alineada al mismo origen. Es una exportación de inspección, sin lógica de juego ni animaciones. Se verificaron los archivos y sus mallas. No se realizó una importación manual en Blender.

## Pruebas y rendimiento

[Ejecución 50577755994 de GitHub Actions](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50577755994) sobre [60f9d1d](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/60f9d1dee43cd39678bbd482a66034eb241baec3). Chrome 159.0.8154.58 sobre Linux, WebGL 2 y SwiftShader por software. Misma ejecución con ventanas de 1280 × 800, escala 1, movimiento reducido, calidad automática y cinco posiciones de cámara. El diagnóstico solicita 60 fotogramas y descarta el salto inicial de cada posición. La comparación incluye 55 muestras por versión y se realiza antes de grabar el vídeo.

| Medida | 0.32.0 | 0.33.0 | Diferencia |
|---|---:|---:|---:|
| FPS medios | 4,29 | 4,04 | -0,25 |
| Tiempo medio por fotograma (ms) | 233,02 | 247,26 | +14,24 |
| Percentil 95 (ms) | 500 | 400 | -100 |
| Llamadas por fotograma | 22,02 | 43,31 | +21,29 |
| Triángulos visibles medios | 96.571,24 | 102.670,07 | +6098,83 |
| Geometrías registradas | 66,36 | 165,98 | +99,62 |
| Texturas registradas | 12,53 | 12,53 | 0 |
| Memoria JS antes de recoger basura (MiB) | 265,2 | 269,1 | +3,9 |
| Memoria JS retenida (MiB) | 23,2 | 33,1 | +9,9 |

La diferencia de FPS en esta pasada fue del -5,83 %. La medida retenida procede de Chrome DevTools tras forzar la recolección. No mide memoria de vídeo ni el pico de uso. La velocidad observada por software es baja. Una sola pasada no permite atribuir todas las variaciones a los cambios del juego.

Las 86 pruebas de Node incluyen las 63 anteriores, 13 del código de la capilla y diez de la nueva versión. En los ensayos del trayecto de 781,93 m con tráfico, el presidente llegó a la plaza a ×1 y ×40. La distancia mínima observada al peatón más próximo fue de 0,64 m y 0,66 m respectivamente. El ensayo aislado de tráfico cubrió dos minutos simulados. Las pruebas del motor incluyen rechazo de firmas repetidas, decisiones parciales recuperadas, fondos insuficientes, intervención previa desde Calendario y 16 reuniones en una semana.

La comprobación histórica de la cámara sigue comparando la huella de la versión anterior tras aislar las conexiones nuevas de world.js. Las pruebas de navegador de esta entrega actualizan la expectativa antigua de caminar sin guardar, porque ahora la posición es persistente. Los guiones que comparaban exclusivamente ediciones pasadas se conservan como referencia. Se repitieron los controles del viario, la generación de rutas y la exportación 3D. Las dos juntas del puente superaron 97 comprobaciones cada una sin huecos en la muestra.

En la vista amplia los peatones comparten una malla por aspecto y fase del paso. Al acercarse recuperan el movimiento articulado. El ensayo anterior a esta optimización registró 76,38 llamadas por fotograma y el actual 43,31. La distribución de los agentes y los tiempos varían entre pasadas.

En Chrome se creó una carrera y se abrió una partida generada por la 0.32.0. Se comprobaron la selección de la presidencia y de un peatón, el desplazamiento al pulsar una senda, la cancelación, el cambio de destino, la cámara, la llegada a la Praza Maior y la recuperación del perfil y de la posición. Se probó la Casa de Hermandad desde el mapa, el acceso a la reunión desde el calendario y las fichas de sacristía y ensayo. Se verificó el movimiento de los coches, la apertura y el cierre de los tejados de la capilla, Santa María y los claustros, junto con las vistas de día, noche, lluvia y mareas.

En la Junta se aprobó la campaña, se recargó el juego a mitad de sesión, se aprobó el mantenimiento y se aplazó Tres Gracias. Tras la firma quedaron 4.850 €, 602 cofrades, 71 % de satisfacción, 5 XP y una sola acta. La partida se recuperó sin cambios y se avanzó a la semana 2. Una descarga JSON importada en otro perfil de Chrome conservó la misma partida y el acta. En emulación táctil de 390 × 844 se usaron los controles del presidente, se aprobó una campaña por acceso directo y se abrió la Xunta en gallego. La prueba de navegador no detectó errores de JavaScript.

El vídeo es una captura sin sonido del navegador por software. Conserva los tiempos de presentación y se aprecia la baja fluidez. El ZIP de capturas recoge las vistas reducidas. Los [originales y muestras por fotograma](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50577755994/artifacts/17345499584) están también en el artefacto temporal de GitHub Actions.

SHA-256 del HTML comprobado en Chrome `7123f342f91c8f9c0f46a3b6a51cb7cebb62edf1b551ae30484b70767b57d477`.

## Pendientes que se conservan

1. Los modelos articulados son estilizados. Quedan el realismo final, los 24 retratos y una mayor variedad de cuerpos, gestos y prendas. La edad de la ficha no modifica aún el rostro. Las conversaciones se limitan a acciones contextuales y consultas.
2. La red peatonal conserva sus componentes desconectados. No se habilitan puertas ni salas sin referencias suficientes. La Junta funciona mediante el panel de gestión. Faltan la sala 3D, otras actividades completas, la gestión detallada de ensayos y las relaciones persistentes de los NPC.
3. El tráfico no abarca toda la ciudad. Los sentidos son de simulación sobre los ejes conservados. Falta contraste de señalización actual, cruces, aparcamientos adicionales y casos extremos de solapamiento. Las pruebas no certifican cada combinación de cámara, ruta y densidad.
4. Falta validar la fluidez en GPU física, dispositivos móviles reales y sesiones largas. Las medidas del navegador de pruebas no permiten estimar los FPS de un Mac o teléfono.
5. En la capilla hay proporciones estimadas, imaginería y pinturas provisionales. El código incluye el informe de fidelidad del módulo en modules/capilla-interior/INFORME-FIDELIDAD.md. Se mantienen los pendientes cartográficos de PENDIENTES-0320.md, incluidas las 52 cuadrículas de segundo pulido. No se han alterado las decisiones de las encuestas. Los relevos de portadores siguen pendientes y la procesión completa queda fuera de esta entrega.

## Reproducción

El ZIP de código incluye el HTML, las fuentes, los datos de ejecución, los generadores y las pruebas. Los binarios y las capturas de versiones históricas permanecen en GitHub. Con Node 24, ejecuta `npm ci`, `npm run build` y `npm test`. Para los controles del viario se necesitan Python, NumPy y Shapely. Usa `npm run glb` y `node audit/capillaGLB.mjs` para exportar los modelos. El flujo de la rama indica los pasos para reconstruir las bandas y repetir la comparación con Chrome. El navegador de pruebas abre perfiles aislados y utiliza partidas generadas durante el ensayo.

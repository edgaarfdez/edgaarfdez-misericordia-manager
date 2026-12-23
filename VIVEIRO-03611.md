# Misericordia Manager 0.36.11 · Viveiro vivo

**Versión jugable de desarrollo.** Rama [astra/viveiro-vivo-salto-generacional](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/tree/astra/viveiro-vivo-salto-generacional). Continúa la 0.36.10 de ría, jardines e iluminación. La entrega conserva la cámara, la gestión cofrade y el atlas de 64 celdas. Se han modificado los sistemas de vida y la representación de los personajes. Queda abierta la aceptación del conjunto de la operación.

## Probar la partida

Abre el HTML descargado en un navegador con WebGL 2 y almacenamiento local. Para una prueba independiente conviene usar un perfil separado. Los HTML anteriores comparten la clave de carrera si el navegador los trata como un mismo origen. El almacenamiento de archivos locales puede depender de la ruta y del navegador. La descarga no incluye una carrera personal.

1. Inicia partida, salta la introducción y abre **Presidente → Mi vida y vivienda**. La ficha muestra seis necesidades. Una cifra alta de saciedad significa que ya has comido. Cambia la ropa, el peinado, la personalidad y la afición en **Aspecto y personalidad**. Nombre y edad se mantienen en el perfil original.
2. Junto al atrio, elige **Visita y oración** durante la apertura. Al terminar el tiempo de la actividad se recuperan necesidades y se gana experiencia. Para charlar, espera a que pase alguien libre a menos de 3,8 m. La acción indica el nombre del vecino. Consulta **Relaciones y visitas** y **Habilidades y diario**.
3. Pulsa **Ir a casa** y sigue al presidente hasta el portal granate de C1. El reloj superior permite acelerar. Al llegar, pulsa **Entrar en casa**. La puerta tarda unos segundos simulados en abrirse. Si el reloj está en pausa no hay desplazamiento ni progreso. Al final de semana hay que avanzar la semana de gestión.
4. Prueba la cama, el sofá, el lavabo, la mesa y el armario en la vista 3D o usa los controles equivalentes. Hay tres raciones de partida en casa y una en la mochila. La compra en el mercado repone existencias y consume tiempo de juego sin tocar el dinero de la Cofradía. El descanso corto recupera energía y comodidad. Dormir dura seis horas de juego. Interrumpir una tarea evita aplicar su recompensa final.
5. Con un contacto adulto disponible, invita desde casa de 9 a 21 h. Puede rechazar por distancia de red, actividad o falta de conexión. El invitado acepta un destino peatonal. El encuentro requiere que llegue y el jugador siga dentro. Para visitar a un amigo, alcanza 32 puntos de relación y espera a que esté en casa. Las visitas ajenas se resuelven desde el portal.
6. Cierra la ficha con × para recuperar los controles de paseo. **Destinos y agenda** ofrece rutas a la plaza, jardines, mercado y templos. El ejercicio se ofrece en Noriega Varela. La participación requiere que haya un acto activo en ese lugar. Varias actividades se resuelven en el entorno de acceso. Los tres interiores patrimoniales existentes conservan sus propios controles.

## Ciudad y agentes

El grafo peatonal depurado con A* y los portales de la versión previa siguen siendo la referencia de navegación. La dirección del peatón, la separación lateral y las reservas de tránsito se actualizan en pasos de 0,05 minutos del reloj. Se comprueba el nodo al agotar una ruta, se prueban desvíos y se cancelan asientos o accesos congestionados. Se han quitado las pausas de descanso arbitrarias al terminar paseos. El cruce del puente identifica los tres nodos de la calzada, espera la fase peatonal y comprueba la ocupación. El conductor de P2 mantiene el ciclo del vehículo.

Las identidades ficticias conservan su numeración, historial acotado a diez acontecimientos, vivienda, vínculos y necesidades. El turno individual, el calendario, la lluvia, el verano, las visitas y los eventos modifican la selección de destinos. La rutina doméstica alterna sueño, aseo, desayuno y descanso. La hora de regreso se escalona de 22:00 a 22:46 para los residentes, con excepciones heredadas de distancia y eventos. Las necesidades se actualizan cada medio minuto en exterior y cada minuto en interior. El estado de ánimo afecta al ritmo de marcha y a algunas recompensas. Los vínculos distinguen parentesco, pareja, conocidos, amistad, mejores amistades, vecindad, compañeros y desacuerdos. Se conserva la coordinación de parejas y grupos de la base. No se generaliza la formación dinámica de grupos grandes.

Una primera pasada de siete días arrojó una parada máxima de 96 minutos y tres muestras de proximidad. La segunda detectó un atasco de 243,8 minutos en el cruce costero y aproximaciones inseguras a asientos. Se añadieron exclusión del tramo y comprobación del movimiento final hacia el mobiliario. Una tercera semana mostró que la espera en el semáforo había quedado fuera de la métrica de quietud. Un vecino esperó 2.731,85 minutos y se contabilizaron 104 avisos de retención superior a cuatro horas. Se trasladó la espera al nodo de acera anterior a la calzada, se reguló el paso por sentido y se separaron los contadores de semáforo y quietud. Los registros anteriores se conservan como diagnóstico, separados del ensayo de entrega.

## Ensayo final de siete días

La simulación ejecutó 201.600 pasos de 0,05 minutos con ciudad, red real del juego, tráfico, tiempo, calendario, procesión y 172 ciudadanos. Comenzó a medianoche de la primera semana de 2027, con el presidente quieto en el atrio. Duró 537,071 s de cálculo. La prueba de navegador con el jugador se hizo por separado.

| Día | Personas distintas en casa antes de las 05 h | Máximo simultáneo antes de las 05 h | Entradas en casa | Conversaciones | Viajes terminados | Recuperaciones activadas | Proximidades |
|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | 140 | 140 | 315 | 99 | 856 | 81 | 0 |
| 2 | 162 | 153 | 258 | 125 | 1083 | 108 | 0 |
| 3 | 166 | 161 | 209 | 156 | 955 | 118 | 0 |
| 4 | 170 | 168 | 271 | 84 | 752 | 82 | 0 |
| 5 | 153 | 149 | 195 | 124 | 727 | 116 | 0 |
| 6 | 156 | 155 | 237 | 69 | 712 | 59 | 0 |
| 7 | 147 | 147 | 252 | 87 | 843 | 76 | 0 |

- Se mantuvieron los 172 identificadores, nombres, familias y hogares. Las 7 recargas por JSON a mediodía conservaron las posiciones, relaciones, necesidades, estados, destinos y las variables de vehículos incluidas en la prueba. El volumen máximo de la muestra serializada fue de 422.934 caracteres. Se verificaron 280 pares con puntuación social y 744 conversaciones. No se cuenta una pareja de familiares como interacción hasta que haya un encuentro registrado.
- 171 personas llegaron a su domicilio al menos una vez, con 1737 entradas totales, también diurnas. El conductor de P2 mantiene un ciclo especial. La cifra de residentes en casa incluye todo el intervalo de 00 a 05 h. No acredita la vuelta puntual de todos cada noche.
- Se registraron 5928 viajes concluidos, 0 fallos del buscador inicial, 0 rutas agotadas sin llegada, 379 desvíos, 261 alternativas, 7 abandonos de cola y 0 reentradas en los portales públicos en menos de 30 minutos. De 127 entradas públicas, 8 fueron en la capilla. El control de bucles no detecta toda repetición de objetivos.
- Máxima quietud exterior observada sin asientos, conversación ni espera explícita de cruce o transporte, 7,3 minutos simulados. Máxima espera de semáforo o paso, 40,2 minutos. Hubo 0 registros de alarma al superar los umbrales de 10,05, 30 o 60 minutos en la primera métrica. Los 640 intentos de recuperación incluyen movimiento lateral sin avance.
- Se contabilizaron 0 pares por debajo de 52 cm en 10.080 muestreos, sumando observaciones. Es una medida de proximidad por minuto, no un análisis continuo de contactos. El mayor desplazamiento horizontal de un peatón entre pasos exteriores fue de 0,142 m. Hubo 0 superiores a 20 cm. Se excluyen del control los cambios de vehículo y las transiciones de interior. No se extrapola al jugador con marcha acelerada.
- Tráfico con 1602 entradas, 1590 salidas, 0 pérdidas, 0 bucles detectados y 0 avisos de más de 240 minutos parado. Máximo de cola de 217,45 minutos. No constituye una verificación de todos los pares vehículo-peatón.
- Estados de ánimo observados en las muestras por minuto. Motivado 676.380, Tranquilo 290.659, Feliz 190.024, Cansado 135.664, Estresado 399.845, Triste 40.225, Enfadado 660, Aburrido 303. Las frecuencias son minutos-persona, no sujetos únicos.

**Criterio de aceptación pendiente.** La cola de tráfico de 217,45 minutos y la espera peatonal de 40,2 minutos siguen siendo largas aunque no superen los umbrales de las pruebas. No se da por eliminada la inmovilidad injustificada. Conviene registrar el identificador de cada vehículo y vecino, el tramo, la fase y los cambios de prioridad para reproducir los extremos y reducirlos sin forzar cruces.

## Costa y viviendas

La fotografía de pantalla del 22 de diciembre a las 18.43.38 muestra el defecto previo. Ya estaba resuelto visualmente en la 0.36.10 reproducida. Se conservaron la plataforma, el cantil, los datos MDT y el modelo de marea. La vista del aparcamiento usa la cámara de inspección de la 0.36.9 con centro X 87,7 y Z 466,4, escala 111,52, azimut −2,347 y elevación 0,575. Se sustituyó únicamente el destino de cámara en una copia de inspección. No se pudo recuperar el estado exacto de la cámara de la captura original. Las cuatro vistas de motor usan los mismos parámetros.

- Ribera con 17.904 triángulos, cero degenerados y 73.304 muestras en planta sin conflicto en el control de litoral. Cantil del sector de 281,69 m de modelo. Pruebas a −4,280, −3,8075 y −3,335 m del juego. Ida y vuelta por el paso inferior y el puente, 75 posiciones de estacionamiento y 2,600 m de separación mínima entre centros. No se ha certificado la batimetría, el trazado de campo, todas las cimentaciones ni la capacidad real.
- Se ha utilizado la cartografía ya incorporada al proyecto, datos de OSM, MDT y documentación de costa de las versiones 0.36.8 a 0.36.10. Sin nueva medición de campo. Se consultó la recopilación de decisiones maestras, que avisa de la falta de las 110 decisiones originales numeradas.
- El atlas de entrega conserva el perímetro y añade vida3611 por celda. La prueba de 172 NPC más el jugador suma 173 asignaciones, 534 portales candidatos y 1.665 plazas teóricas de simulación. No son datos de población real. El control previo marca 101 accesos para revisión de componente o pendiente. Se han excluido las naves 204520320 y 204520318 como viviendas y reservado el edificio granate 204520319, C1, para el jugador. El acceso es estimado a 91,4 m de ruta desde la salida. El modelo de barrio no se ha redibujado. Hay que auditar el resto de usos, incluidos los destinos de empleo y estudios, asignados a edificios compatibles por proximidad sin comprobar su actividad real.
- El interior doméstico es una escena 3D independiente con objetos seleccionables, cargada a demanda. No se recorre libremente ni representa el piso de una persona real. El archivo de Blender contiene ese interior en coordenadas locales, con 75 mallas y 34 colores de material comprobados tras reabrir en Blender 4.3.2. No contiene la ciudad ni los sombreadores del motor. El código de la escena sigue siendo la fuente de las piezas.

## Gráficos, animación y arquitectura

Se conservan los mapas de altura y rugosidad de piedra y cubierta, humedad, luces urbanas, reflejo de la ría y perfiles gráficos. Se incorporan materiales estándar diferenciados para chasis, cabinas y textiles a distancia cercana según el perfil. En bajo y lejos se conservan lotes de sombreado sencillo. La vivienda usa superficies redondeadas, sombras, luz de lámpara y mapas procedurales de madera y tejido. No hay renovación global de fachadas, agua, vegetación o iluminación indirecta. La animación de los peatones usa distancia recorrida, desnivel y transición de brazo al cruzar una puerta. No se ha eliminado todo deslizamiento ni se han rehecho subida y bajada de vehículos.

Se mantuvo la máquina de estados con decisiones por condiciones, las instancias y la carga por sectores. Una NavMesh con Recast y Detour requiere validar primero las transiciones de cota, los cruces y las puertas. Un ECS, GOAP, árboles de comportamiento y física de cuerpos rígidos no se justifican aún sobre este grafo sin comparación medida. Para patrimonio conviene evaluar glTF Transform, texturas KTX2 y LOD por recurso. El anclaje reversible de recursos366.mjs sigue disponible. Candidatos para Claude tras sus encargos actuales incluyen cuerpos esqueléticos por edades, clips de saludo y escaleras, textiles y variantes de baja carga. Sin intervención en sus ramas, imágenes ni tronos.

### Rendimiento observado

Prueba de redibujado sincronizado de los jardines a 704 × 360 en Chromium con WebGL 2 y SwiftShader por software. Cada medición incluye 4 calentamientos, 12 solicitudes de redibujado y lectura sincronizada de un píxel. Se repitió la medición sin la batería de pruebas activa. En el ensayo concurrente las medias fueron 365,83 y 443,5 ms por redibujado, respectivamente. Ambos registros están archivados. No equivale a una medición en dispositivo físico.

| Versión | Media por redibujado | Mediana | Redibujados/s | Coste de simulación por paso |
|---|---:|---:|---:|---:|
| 0.36.10 | 232,917 ms | 217 ms | 4,293 | 3,205 ms |
| 0.36.11 | 233,583 ms | 234,5 ms | 4,281 | 3,277 ms |

La media de tiempo por redibujado cambió un 0,286 %. La muestra breve no permite atribuir la variación a una causa única. Quedan sin acreditar 60 FPS en PC y 30 FPS en móvil.

## Pruebas de partida y reproducción

Las 123 pruebas de npm test pasaron también después del ajuste de recogida del mercado, incluidas las de 50, 150, 300 y 600 identidades y el cruce frontal de 20 peatones en el puente. La separación mínima de ese ensayo fue 0,678 m. También pasaron los controles adicionales de litoral, aparcamiento y mareas. Antes de las últimas correcciones del paso y de la recogida de provisiones, dos pruebas de Chromium con SwiftShader abrieron el HTML normal. Una cambió el aspecto, hizo una visita en el atrio, siguió la ruta a casa, entró, comió, guardó provisiones, hizo el aseo, descansó, comenzó a dormir, recargó en formato móvil, interrumpió el sueño y salió. La otra registró una conversación, verificó la misma relación en ambos sentidos y recuperó el vínculo tras recargar. La comparativa de costa y el vídeo proceden de H11. La geometría costera y el interior no cambiaron en H12. El vídeo monta 72 capturas de la primera prueba a cinco muestras por segundo. Su velocidad no equivale a los FPS del juego.

En H12 se abrió una partida de la 0.36.10 en el mismo origen y se verificó la continuidad del presidente, el reloj, las posiciones y la identidad de 172 vecinos, los vehículos y el clima. Los dos accesos del mercado carecían de conexión utilizable con el itinerario desde la capilla. El destino de compra se trasladó a una recogida exterior en la acera, a 9,72 m del acceso este. Queda por conectar el umbral. El ajuste solo afecta al destino del jugador y es posterior al inicio de la semana de simulación autónoma. En el HTML final se recorrió la ruta desde el atrio, se compraron tres raciones y se caminó a los jardines. Se comprobó la ganancia de Atletismo al hacer ejercicio. No se registraron errores de página. Se recompiló desde un archivo de fuentes en un directorio limpio y se obtuvo el mismo HTML byte por byte.

Quedan pendientes de aceptación jugable las invitaciones completas, viajes de visita entre viviendas, todos los eventos, recorridos accesibles, solapes en escenarios densos, viajes en transporte público, tránsito de vehículos por todos los barrios, transición acelerada de semana con el mundo entero y perfiles móviles físicos. El editor personal conserva nombre y edad y ofrece cinco conjuntos, tres peinados y una selección acotada de rasgos y preferencias. La nueva ficha se ofrece en castellano. La traducción completa al gallego sigue pendiente.

## Continuidad

Desde el código fuente, usar Node compatible con los atributos de importación de JSON. El ZIP es el árbol de desarrollo usado para reproducir el HTML, con dependencias fijadas, scripts, modelos, atlas y pruebas. Excluye node_modules e historial Git. Compilar antes de jugar desde las fuentes. El HTML jugable se entrega también por separado.

```sh
npm ci --ignore-scripts
npm run build
npm test
node audit/paseo369.mjs
node audit/litoral368.mjs
node audit/ambiente3610.mjs
node audit/semana3611.mjs
python audit/jugar3611.py
python audit/social3611.py
python audit/urbano3611.py
python audit/recuperar3611.py
python audit/costa3611.py final
node audit/interior3611.mjs
blender -b --python-exit-code 1 -P audit/interior3611.py
```

Para las pruebas visuales se necesita Playwright y la ruta del ejecutable Chromium en CHROMIUM. La migración y el perfil audit/perfil3611.py requieren ../antes.html, correspondiente a la base 0.36.10. Consultar audit/evidencia3611 y audit/semana3611-verificada.json. El siguiente paso es reproducir las esperas máximas con telemetría individual y ensayar el guardado con la densidad máxima en dispositivos reales antes de aceptar la integración.

El archivo de recuperación incluye la base, H2 y H8 como puntos intermedios sin las últimas correcciones. Para jugar se recomienda el HTML de entrega, SHA-256 `de87f9d96331214893ef1f0a49077d1c69d888668f2fc0b3d053ea078561913e`. El historial de la rama permite recuperar cada etapa.

## Puntos de recuperación de GitHub

- [a9308db7](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/a9308db79ee26592e4fa2f339216d2d8916cff4c) · 0.36.10 · Atlas de emisores, pruebas de 24 horas, perfil de render y límites
- [9fc785d2](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/9fc785d2e3f7d024848856f73dd8025dc38308a5) · H1 · Proteger la base 0.36.10 y registrar las comprobaciones del muelle
- [deffab18](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/deffab18276ab1c21d022f8856e4bf3b8fcc0e42) · H2 · Validar llegadas, respetar el cruce del puente y recuperar rutas sin saltos
- [662acf7f](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/662acf7fe63148b799e0455fc6e71bb1cc259ce5) · H3 · Asignar hogares con aforo, unidades familiares y vivienda del presidente
- [5d9a8583](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/5d9a8583d077c05e0fb3a7e4a93971b8a7284d21) · H4 · Conversaciones, vínculos recíprocos, visitas y turnos con acceso a edificios
- [ec64002f](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/ec64002f2d9837dae430b7eb6ffee4c4aeec42c0) · H5 · Necesidades y decisiones diarias. Admitir grafos de prueba sin enlace de San Francisco
- [9504fb0d](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/9504fb0d7c9d1d48389c5dc99fbfca20739cdb15) · H6 · Abrir el portal de la vivienda y usar estancia 3D, despensa y descanso
- [9e0f04af](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/9e0f04af2b68727742567da2402349e3029946bb) · H7 · Actividades ligadas a lugares, agenda, conversaciones, amistades e invitaciones
- [f4a98a57](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/f4a98a57c3a0e82972b6b7b5b65d69374fc589d3) · H6–H7 · Excluir dos naves, usar el edificio granate y limitar las colas de acceso
- [f000bb55](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/f000bb553239f35c9365341afb935050e971e04a) · H8 · Validar guardados personales y reanudar trayectos y tareas tras la carga
- [752d537b](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/752d537b23eb5fd524baab978a2b71a92530b87a) · H2 · Reservar el cruce costero y comprobar la aproximación a bancos y terrazas
- [22947f7e](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/22947f7ed2958982d820ff7aafa60a01c8ecf81c) · H9 · Acabados por distancia, luz interior y exportación editable del mobiliario
- [12742640](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/12742640d4852e4b303c430b449290010f3f82f8) · H10 · Animar pisadas por distancia, escalones, accesos, conversación y aspecto
- [dbccbb50](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/dbccbb500e4e17561e8d633a25ced0f863696312) · H11 · Retrato, vestuario, carácter, preferencias y fichas de ciudadanos
- [ac49a817](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/ac49a8171913e682574b227c407e5a6b2c2669ff) · H12 · Automatizar la semana, navegación y recuperación. Registrar 122 pruebas y partida real
- [478eca79](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/478eca79f76c11105a9f3c5d281edebe7214a0bf) · H12 · Registrar capacidad y ocupación inicial sobre las 64 cuadrículas
- [dfaac5dd](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/dfaac5dd079035033cdf09541a26fa9dab2e67e2) · H12 · Retrasar la espera al borde de la acera, limitar turnos y medir el bloqueo semafórico
- [fe5d733b](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/fe5d733bf77d1f0bacfb9102fc61add691561471) · H12 · Migrar la carrera 0.36.10 sin pérdida de posiciones y comprobar 123 pruebas
- [cd4df588](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/cd4df588b1491a137e5f92ac6f980b0d4e25fa74) · H12 · Medir siete días con 172 vecinos, recargas diarias y control de cruces
- [95e37f3e](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/95e37f3e65c558be002e21a6c4cda6a999b322a4) · Registro duplicado de la semana sin cambios de contenido.
- [26e66dec](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/26e66decf6613f76f6c18a5f4f8f496366a75579) · H12 · Conectar la recogida exterior del mercado y probar la compra y el ejercicio en Chromium

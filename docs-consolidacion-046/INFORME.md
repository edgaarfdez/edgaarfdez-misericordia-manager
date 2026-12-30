# 0.46 · Consolidación: museo, animaciones, personas, vehículos y texturas

31 de diciembre de 2026. Parte de `main` 6707a0f, que ya contenía el Salto Generacional. Restauración: rama `backup/main-antes-consolidacion-046`.

## Qué cambia al jugar

| Bloque | Resultado |
|---|---|
| Museo | Ecce-Homo, Clemencia, sus dos tronos, corona de 2023, túnicas, capuz y cruz de guía, con focos, cartela y vista de cerca (E). Todo marcado como provisional |
| Animaciones | 74 de 74 usables. Cada una se ha hecho sonar jugando con teclado y menús |
| Vecinos | 29 rostros distintos (antes 16). Los sentados en bancos y terrazas y los viajeros de la L1 tienen cuerpo articulado de cerca |
| Vehículos | Autobús B01 corto en la L1, su interior durante el trayecto, coche del presidente con habitáculo visible, ciclomotor y conductores articulados. Sin marcas |
| Texturas | Compresión en memoria (BC7 o S3TC) para personas e interiores; asfalto rehecho sin coste al jugar |

## Dónde están las 74 animaciones

| Lugar | Cómo | Nº |
|---|---|---|
| Capilla | E ante el altar o junto a un banco. Comulgar solo sale durante una misa convocada desde Gestión | 12 |
| Museo, taller de porte | E ante «Llevar un trono». Material neutro de práctica, no patrimonio; no abre la fase de procesiones | 30 |
| Parque infantil | E en «Hacer ejercicio»: fuerza, estirar, bailar, balón y columpio con el niño de la familia | 17 |
| Coche y bicicleta | Menú del coche: llevar al niño, sacar la bicicleta. Retrovisor y marcha atrás salen solos | 8 |
| Línea 1 | Panel de cualquiera de las dos paradas | 5 |
| Tráfico | Conductores de moto y ciclomotor a menos de 20 m | 2 |

Registro completo: `ANIMACIONES.csv` (373 clips, 188 integrados). El informe anterior decía que las 74 no existían en la biblioteca: era un error, sí estaban.

## Fallos de `main` corregidos

- En tercera persona, con vecinos con rostro cerca, la partida dejaba de guardarse.
- El autobús de la estación al muelle no arrancaba: la parada del muelle no tiene acera en la red de peatones.

## Rendimiento

Medido en un servidor de 2 núcleos sin tarjeta gráfica. **No son FPS.** Faltan los del Mac y los del móvil.

| | Antes | Ahora |
|---|---|---|
| Texturas en memoria, plaza a pie | 197 MB | 163 MB |
| Texturas en memoria, dentro de casa | 387 MB | 278 MB |
| CPU por fotograma, media de 11 sitios a pie | 3,83 ms | 3,90 ms |
| CPU por fotograma, media de 11 vistas aéreas | 3,02 ms | 2,55 ms |
| CPU por fotograma en el museo | 1,9 ms | 2,8 ms |
| Llamadas de dibujo, plaza a pie | 196 | 195 |
| Arranque en este servidor | 10,6 s | 9,9 s |
| Tamaño del HTML | 71,1 MB | 92,4 MB |

- Las diferencias de CPU de menos de medio milisegundo entran en el ruido de la medida. El museo sí cuesta más: antes estaba vacío.
- El HTML crece sobre todo por el patrimonio del museo. GitHub no admite archivos de más de 100 MB: queda poco margen.
- La mayoría de los móviles no admite esta compresión. Ahí se usan las texturas de siempre, sin ahorro ni pérdida.

## Pruebas

| Prueba | Resultado |
|---|---|
| `npm test` | 249 de 249 |
| Urbanas | 10 de 10 |
| Gráficas | Sin fallos |
| Unitarias nuevas y del Salto Generacional | 29 de 29 |
| Partida completa con teclado y ratón | 29 de 29 |
| Las 74 animaciones jugando | 56 de 56 comprobaciones |
| Pies en el suelo y puertas | Sin fallos |
| 64 cuadrículas | 47 a pie, 16 de ría y E4 en el puente. Sin errores. Igual que antes |
| Recorrido de Punto Cero | Dos fallos ya conocidos del coche a mano, que no está en la interfaz |

Cambios en las propias pruebas: dos líneas nuevas de `world.js` declaradas en su contrato, el autobús pasa a comprobarse por sus medidas y el asiento móvil del columpio queda como excepción con huella exacta (`autorizado46`). El resto de la zona protegida de la Misericordia es idéntico.

## Pendiente

- **San Juan v4, Magdalena v3, Ecce-Homo v5 y Clemencia V6**: no están en GitHub. San Juan y la Magdalena tienen su sitio reservado y rotulado; no se han puesto los modelos rechazados. El Ecce-Homo y la Clemencia son los mejores disponibles en el repositorio.
- FPS, temperatura y consumo en el Mac y en un móvil.
- A más de 20 m, vecinos y conductores siguen con la figura simplificada.
- Las imágenes y tronos del museo siguen sin aprobar por Edgar.

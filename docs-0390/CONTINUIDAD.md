# Continuidad · 0.39.0-alpha.1

## Lo primero: medir en el Mac de Edgar

1. Abrir `Misericordia.html` en Chrome y entrar en la partida.
2. Configuración → «Prueba de rendimiento», unos 4 minutos, sin tocar nada.
3. Pulsar F3, luego «JSON», y enviar el archivo.

Con eso se sabe si limita el procesador o la gráfica, y se decide lo demás.

## Hecho y no hecho, por fases

| Fase | Hecho | Falta |
|---|---|---|
| A Auditoría | Todo, sin gráfica real | Medida en Mac y Windows |
| B Motor | Evaluación | Prueba de concepto, solo si la medida la justifica |
| C Arranque | Menú inmediato, villa por pasos | Bajar de 2 s hasta jugar |
| D Interiores | Capilla y templos preparados al acercarse | — |
| E Mundo | Carga troceada, arbolado por cuadros | Construir manzanas fuera del hilo principal, fundido entre niveles de detalle, texturas comprimidas para la gráfica |
| F Movimiento | Marcha nueva, 71 clips | Giros, marcha atrás y lateral, tropiezos, manos en puertas y vehículos |
| G Vida | 1.000 vecinos, movimiento interpolado | Niveles de simulación por distancia más allá de los que ya había |
| H Atlas | 64 celdas y mapa de calor | Repetir con gráfica real |
| I Entrega | Pruebas, informe, rama | Prueba de Edgar |

Tampoco se ha probado: mando, móvil, temperatura, batería, ni sesión de horas reales.

## Punto exacto de continuidad

Lo que más coste queda es **construir las manzanas en el hilo principal**: `urban.js` (`levantar`, `meshPorPasos`), `asentados` y `grafico/vestir`. Son 2,3 MB de memoria nueva por fotograma mientras se carga en H6 y F8. El paso siguiente es llevar `meshPorPasos` a un Worker y devolver los arrays ya hechos.

Para medir igual que aquí:

```
node audit/fluidez39/atlas.mjs juego.html salida.json
node audit/fluidez39/tejado.mjs juego.html salida.json
node audit/fluidez39/locomocion.mjs juego.html salida.json
node audit/fluido/multitud.mjs juego.html 100,250,500,1000
python3 audit/fluidez39/mapa.py base.json nueva.json docs-0390
```

Si se toca `world.js`, regenerar su contrato: `python3 audit/fluidez39/contrato.py origin/claude/optimizacion`.

## Errores y límites conocidos

1. Jugar nada más abrir exige esperar: 9 s en el equipo de pruebas.
2. La primera apertura de la capilla puede tener un fotograma largo la primera vez que se dibuja.
3. Media vuelta y zigzag patinan como antes.
4. A1, H6 y H7 son las celdas más caras.
5. En dibujo por software el pico aislado de una travesía varía de 29 a 119 ms entre pasadas, en las dos versiones. No se le ha encontrado causa única.

## Recomendaciones

1. **0.39.0-alpha.2:** corregir lo que salga de la medida en el Mac, manzanas en Worker y clips de giro.
2. **0.39 beta:** puertas y asientos con manos, marcha atrás y lateral, y mando probado.
3. **0.40:** varales y portadores con los clips ya hechos, cuando el trono esté en el juego.
4. Mantener el motor. Ver `MOTOR.md`.

## Recuperación

| Qué | Cómo |
|---|---|
| Versión anterior completa | `git checkout 29cafb3` y abrir `Misericordia.html` |
| Interior antiguo de la capilla | Sus archivos siguen en `modules/capilla-interior`; el enganche está en `interior33.js` del commit 29cafb3 |
| Deshacer solo una parte | Un commit por bloque: medidores, arranque, capilla, marcha, ritmo de imagen, cargas, luces |
| Partidas | El formato no cambia. Una partida de la 0.38.3 se abre en la 0.39 |

`main`, las ramas de Astra y las de recuperación no se han tocado. Los maestros de Blender y las fotografías, tampoco.

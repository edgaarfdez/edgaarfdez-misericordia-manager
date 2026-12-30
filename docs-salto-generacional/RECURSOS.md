# Recursos: reutilizados, nuevos y licencias

## Reutilizados

| Recurso | De dónde | Uso aquí |
|---|---|---|
| Punto Cero, 0.44 y ramas de Astra 1 y 2 | `main`, `claude/viveiro-real-rescate-artistico`, `astra2/viveiro-jugable-3012`, `astra1/hiperrendimiento-3012` | Base común: estaban en ramas separadas y aquí están unidas |
| Rostros MM-CAR y conjuntos MM-ROP | `personajes/02-viveiro-humano`, `assets/nueva-generacion` | Protagonistas, familia y visitantes |
| Biblioteca de 373 animaciones | `personajes/01…` y `02…` | 15 clips más en uso. Lista completa en `ANIMACIONES.csv` |
| Turismo NG-1.0 (T01) | `assets/nueva-generacion/vehiculos` | Base de tres carrocerías nuevas |
| Carriles, tráfico y plazas E1–E75 | `trafico35.mjs`, `estacion36.mjs` | El coche automático circula y aparca con ellos |
| Vivienda y naves junto a la capilla | `mise41/edificios41.js` | Exteriores sin rehacer. Solo se abren las hojas del portón |

## Nuevos

| Recurso | Archivo | Tamaño |
|---|---|---|
| Vivienda del presidente, dos plantas y 14 estancias | `salto/interior/casa45.bin` | @CASA@ |
| Museo, 8 zonas | `salto/interior/museo45.bin` | @MUSEO@ |
| Texturas de interior (procedurales) | `salto/interior/texturas45.bin` | 1,5 MB |
| Personas de casa, con rostro, ropa y clips | `salto/gente/gente45.bin` | 11,4 MB |
| Berlina, familiar y todocamino | `vehiculos43/flota43.bin` | 0,9 MB (antes 0,4) |
| Generadores editables en Python y Blender | `salto/taller/` | — |

Los interiores se construyen con código: `casa.py` y `museo.py` son el maestro editable. No hay un `.blend` guardado aparte.

## Licencias

| Recurso | Licencia |
|---|---|
| Interiores, muebles, texturas, láminas, sonidos, carrocerías e interfaz | Elaboración propia para este proyecto. Sin fotografías ni descargas |
| Cuadros y vistas de las ventanas | Capturas del propio juego |
| Cuerpos y rostros | MakeHuman / MPFB2, CC0 |
| Animaciones de captura | CMU Graphics Lab Motion Capture Database. Uso libre, sin revender los datos sueltos |

*The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.*

Coste: 0 €. No hay imágenes de IA, marcas, matrículas reales ni personas reales.

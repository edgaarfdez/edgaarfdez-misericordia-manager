# Pruebas

| Prueba | Resultado |
|---|---|
| `npm test` | 153 de 153 |
| `npm run test:urbano` | 10 de 10 |
| `npm run test:grafico` | 33 de 36 miniaturas iguales. Las 3 de la capilla cambian a propósito; con su referencia renovada, sin fallos |
| `audit/mise41/recorrido.mjs`, tres rutas | 47 de 47 tramos andados con el controlador real |
| `audit/mise41/camara.mjs` | Ida y vuelta a la isométrica sin reiniciar el mundo ni mover al personaje, y giros de 360° en 11 puntos: la cámara no atraviesa muros |
| `audit/mise41/cuadriculas.mjs` | 21 de 21 edificios asentados; sin vértices rotos |
| Auditor urbano, 64 cuadrículas, antes y ahora | Ningún edificio empeora |
| Reimportación de los GLB en Blender 5.3 | 25 de 25, error de caja 0 mm |
| Visor | 25 de 25 modelos cargan |

## Recorridos

1. **Ribera**: puente → paseo → Cruz Roja → aparcamiento → CEIP → pérgola → IES → polideportivo.
2. **Barrio**: LU-540 → aulas → casa de cantería → Pazo → capilla → villa → naves → casona → cines.
3. **Poniente**: parque → paseo de poniente, ida y vuelta.

El primer intento de la ruta de la ribera se atascó en tres tramos: dos puntos caían en la escollera y uno en una verja. Se corrigieron los puntos, se añadieron barreras invisibles junto a la escollera y se abrieron las cancelas.

## Huella protegida

El puente es idéntico salvo 67 triángulos de su base en el empalme (z 299–303). El interior patrimonial de la capilla es idéntico. Comparación sobre 8ad1e59.

## Sin probar

FPS en PC y móvil, mando físico, pantalla táctil y consumo de memoria.

# Nueva Generación · guía para Astra (NG-1.0, 24-12-2026)

Nada de este paquete está integrado ni probado en el juego. Los archivos están validados como glTF y revisados en three.js r180 con render por software.

## Convenciones

- Metros. Y arriba, frente +Z, izquierda del objeto +X. Son las de `infraestructura-viaria` y `movimiento-humano`.
- Identificador estable: `MM-VEH-*`, `MM-URB-*`, `MM-CAR-*`, `MM-ROP-*`, `MM-PRO-*`. Archivo: `<id>_LOD<n>.glb`. Lista única en `registro/ASSET_REGISTRY.json`.
- Sin Draco, meshopt ni KTX2: cargan con `GLTFLoader` sin más.
- Nodos en mayúsculas. El pivote de cada pieza móvil es el origen de su nodo. `extras` dice cómo se mueve.

| `extras` | Significado |
|---|---|
| `giro: "Y"`, `abre: g` | Puerta: `rotation.y = -g·π/180` |
| `giro: "X"`, `abre: g` | Capó o portón: `rotation.x = g·π/180` |
| `desliza: [x,y,z]` | Sumar a la posición |
| `giro: "escala_y"` | Persiana o cierre: escalar en Y desde arriba |
| `direccion: true`, `radio` | Rueda directriz y su radio. Orden de giro `YXZ`: Y dirección, X rodadura |
| `eje: [x,y,z]` | Moto: girar `DIRECCION` sobre ese eje |
| `tipo` | Ancla: asiento, acceso, pie, mano, carga, cartel, rótulo, producto |

## Vehículos

- Pilotos: T01 coche, F01 furgón, B01 autobús, M01 moto. Nodos, colisiones y colores en `registro/vehiculos.json`.
- Pintar: cambiar el color del material `PINTURA` (y `PINTURA_3`, la franja del autobús).
- Luces: un nodo y un material por función y lado (`LUZ_CRUCE`, `LUZ_DIURNA`, `LUZ_POSICION`, `LUZ_FRENO`, `LUZ_INTERMITENTE`, `LUZ_MARCHA_ATRAS`). Se entregan apagadas; subir `emissive`. Clonar el material antes de encender un solo lado.
- **Conductor**: vuestro clip `conduciendo` encaja. Colocar la raíz del personaje en `VOLANTE − (−0,62; 0,98; 0,38)`. Comprobado con `hombre` en coche, furgón y autobús.
- Uso propuesto: LOD0 a menos de 8 m; LOD1 hasta 35; LOD2 hasta 110; LOD3 más lejos. LOD0 y LOD1 tienen 80–107 llamadas de dibujo en coche, furgón y autobús: conviene unir por material lo que no se mueva.

### Respuestas que necesito antes de fabricar los 36 restantes

1. **Gálibo.** El juego usa turismos de hasta 1,72 × 4,17 m y un autobús de 5,8 m. Los pilotos miden 1,77 × 4,06 (sin retrovisores) y 2,50 × 10,5 m. ¿Se amplían carriles, plazas y radios, o se escala el modelo?
2. ¿Vale la rueda como nodo suelto con orden `YXZ`?
3. ¿Presupuesto por vehículo cercano? Propongo 28.000 triángulos en circulación y LOD0 solo para el del jugador.
4. ¿Malla unida por material en LOD1, con puertas aparte solo en LOD0?
5. ¿Compresión: meshopt, Draco o ninguna?
6. ¿Colisión con dos cajas o casco convexo?

## Personas

- Mismo esqueleto de 40 huesos y mismas anclas de mano. Los clips existentes funcionan sin cambios; comprobados `andar`, `correr`, `sentado` y `conduciendo` con el cuerpo `hombre` y, los tres primeros, con el protagonista.
- **Rostro** (`MM-CAR`): cabeza, cuello, ojos, pestañas y pelo. **Conjunto** (`MM-ROP`): manos, prendas y calzado. Se combinan si coincide `cuerpo` en el registro.
- Montaje: cargar los dos y mover ambos con el mismo clip, o unir las mallas al esqueleto del conjunto (los huesos comparten nombre y orden).
- Tono de manos: copiar `extras.tono_piel` del nodo `CABEZA` al color de `PIEL_MANOS`.
- El pelo usa recorte alfa (`alphaTest`), no transparencia. Los ojos son mallas propias, aún sin hueso.
- Uso propuesto: LOD0 en diálogo y protagonista; LOD1 hasta 15 m; después, los LOD1 y LOD2 de `movimiento-humano` teñidos.

## Piezas urbanas

- `apoyo`: `suelo` (origen en la cota de acera), `fachada` (origen en el plano del muro, z = 0) o `cubierta`.
- `modulo`: longitud de repetición. Usar `InstancedMesh`: repetidas a mano, dispararían las llamadas de dibujo.
- Los rótulos, carteles y pantallas van vacíos, sin marca, con su ancla y medidas.
- Los colores son lisos. Los materiales de `grafico/superficies.js` pueden sustituirlos: `GRANITO`→granito labrado, `HIERRO` y `FUNDICION`→metal pintado, `MADERA*`→madera, `LADRILLO`, `TEJA`, `HORMIGON`.
- Ninguna pieza está colocada en la ciudad. No usarlas sobre fachadas documentadas sin contrastar la foto.

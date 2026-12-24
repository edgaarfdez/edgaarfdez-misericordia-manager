# Entrega a Astra · integración

No se ha tocado el código del juego ni ningún recurso anterior.

## Convenciones

- Metros, escala 1. glTF con Y hacia arriba; el frente del trono mira a +Z.
- Origen del nodo raíz: centro de la planta, en la cara inferior de los varales (línea de hombro).
- Trono y exorno comparten origen: se cargan en la misma posición y encajan.
- Para portarlo, elevar la raíz a la altura de hombro de la cuadrilla. Para almacenarlo o exponerlo, elevarla a la altura de los caballetes y usar los nodos `APOYO_*`.

## Archivos y presupuesto

| Archivo | Triángulos | Llamadas de dibujo | Peso | Uso propuesto |
|---|---|---|---|---|
| `trono-clemencia-LOD0.glb` | 136.466 | 40 | 12,9 MB | hasta 8 m |
| `trono-clemencia-LOD1.glb` | 36.096 | 40 | 4,0 MB | 8 a 25 m; en móvil, desde 0 m |
| `trono-clemencia-LOD2.glb` | 11.238 | 39 | 1,2 MB | desde 25 m |
| `exorno-clemencia-LOD0.glb` | 62.508 | 10 | 1,7 MB | igual que el trono |
| `exorno-clemencia-LOD1.glb` | 22.588 | 10 | 0,7 MB | |
| `exorno-clemencia-LOD2.glb` | 5.482 | 10 | 0,1 MB | |

Las distancias son un punto de partida; hay que ajustarlas en el juego. LOD0 respeta el máximo de 140.000 triángulos por pieza. El maestro lleva Draco y es para archivo, no para el juego.

En LOD1 y LOD2 los nodos de malla terminan en `_LOD1` y `_LOD2`. Los anclajes conservan siempre el mismo nombre.

## Montaje por componentes

Cada nodo tiene su pivote en el centro de su base y se puede ocultar, mover o sustituir por separado. Orden de montaje propuesto:

1. `Varal_1` a `Varal_4` y `Mesa_y_Fondo`
2. `Canastilla_Frente`, `_Costado_Derecho`, `_Costado_Izquierdo`, `_Trasera`, `_Esquinas`, `_Escudos`, `_Cresterias` y `Llamador`
3. `Peana_Virgen`, `Peana_San_Juan`, `Peana_Magdalena`
4. `Candeleros`, `Candelabro_Derecho_*`, `Candelabro_Izquierdo_*`, `Anforas`, `Imagen_de_Plata`
5. Imágenes, en sus anclajes
6. `Cirios_Candeleria` y exorno floral

Los tres niveles se han cargado en three.js 0.188 con la Clemencia en su anclaje, fuera del juego.

Derecha e izquierda son las del espectador que mira el trono de frente.

## Anclajes

| Nodo | Para qué |
|---|---|
| `ANCLA_Clemencia` | Origen del modelo de la Virgen, sin giro ni escala. Altura sobre la raíz: 0,744 m |
| `ANCLA_San_Juan`, `ANCLA_Magdalena` | Imágenes del grupo de 2024, todavía sin modelar |
| `ANCLA_Manto_Trasero` | Caída del manto procesional |
| `ANCLA_Flor_*` | Composiciones florales de sustitución |
| `PIVOTE_Balanceo` | Centro de la mecida |
| `PIVOTE_Giro_Frontal`, `PIVOTE_Giro_Trasero` | Giros de esquina |
| `PORTADOR_01` a `PORTADOR_38` | Hombros. **Reparto propuesto, sin verificar** |
| `LUZ_Candeleria`, `LUZ_Candelabro_*` | Luces agrupadas |

## Luces

Encender es mostrar los nodos `Llamas_Candeleria`, `Candelabro_Derecho_Llamas` y `Candelabro_Izquierdo_Llamas`; apagar es ocultarlos. Usan `KHR_materials_emissive_strength`. Bastan tres luces puntuales en los nodos `LUZ_*`, color aproximado `#FF8533`, con parpadeo suave. No hace falta una luz por cirio.

## Materiales

- `Orfebreria_Repujada` usa alfa por recorte (`MASK`): el calado depende de él. Mantener `alphaTest` y `doubleSided`.
- La plata necesita un mapa de entorno. Sin él se verá negra.
- `Exorno_Floral` y `Cera` usan color por vértice (`COLOR_0`).
- `Vidrio_Grabado` es transparente: dibujarlo después de las llamas.
- No se entregan mallas de colisión. Basta una caja de 2,0 × 0,6 × 2,9 m y una por varal.

## Encaje con la Clemencia

Comprobado con el modelo LOD0 de la rama `claude/patrimonio-01-altar-mayor`: la saya apoya en la peana y no hay más contactos. Ese modelo está vestido como en la capilla. El manto procesional que cae por detrás del trono no existe todavía.

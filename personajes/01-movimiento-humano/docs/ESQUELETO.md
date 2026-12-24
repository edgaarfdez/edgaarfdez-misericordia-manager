# Esqueleto y anclajes

40 huesos. Metros, Y arriba, frente +Z, origen en el suelo entre los pies. La izquierda del personaje es +X. En Blender: Z arriba, frente −Y.

```
Root
└ pelvis
  ├ spine_01 → spine_02 → spine_03
  │   ├ neck_01 → head
  │   ├ clavicle_l/r → upperarm_l/r → lowerarm_l/r → hand_l/r → indice_01/02, dedos_01/02, pulgar, pulgar_02
  │   │                 └ giro_brazo_l/r  └ giro_antebrazo_l/r
  │   └ objeto
  └ thigh_l/r → calf_l/r → foot_l/r → ball_l/r
```

- **Reposo**: piernas cerradas y brazos a 20° de la vertical. Ningún hueso tiene giro propio en reposo, así que la rotación de un clip se aplica igual en todos los cuerpos.
- **`giro_brazo` y `giro_antebrazo`** reparten la torsión para que la manga no se estrangule. No hay que animarlos aparte.
- **`objeto`** lleva el útil principal (varal, cirio, cruz, caja, tambor).
- **`ancla_mano_l/r`** son nodos sin animar en la palma: Y a lo largo del mango hacia el pulgar, Z saliendo de la palma.
- **Compatibilidad con las túnicas**: los huesos del cuerpo comparten nombre y reposo. Las túnicas añaden falda, capa, cíngulo y capuz, y no llevan los huesos de giro.

| Cuerpo | Altura | Triángulos LOD0 / LOD1 / LOD2 |
|---|---|---|
| hombre | 1,76 m | 22 752 / 3 678 / 791 |
| mujer | 1,64 m | 23 508 / 4 100 / 877 |
| robusto | 1,78 m | 22 888 / 3 680 / 792 |
| mayor | 1,68 m | 22 476 / 3 678 / 791 |
| mayora | 1,56 m | 23 016 / 3 846 / 882 |
| adolescente | 1,60 m | 22 728 / 3 679 / 790 |
| nino | 1,32 m | 22 384 / 3 678 / 790 |

Los clips están calculados para cada cuerpo, no escalados: el asiento, la manilla o el peldaño están a su altura real para todos. Para variar la estatura conviene una escala de ±4 %; la velocidad se multiplica por la misma escala.

**Materiales** (sin texturas, color por vértice): `piel`, `ojos`, `pelo`, `superior`, `inferior`, `calzado`. `colores.json` guarda el color de partida de cada uno para poder teñirlos.

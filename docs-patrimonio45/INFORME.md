# Operación Patrimonio · informe (31-12-2026)

Rama `claude/patrimonio-misericordia`, al día con `main` (`6707a0f`). **No está en `main`:** falta la aprobación visual de Edgar.

## Qué hay

- **Museo** en las naves, a la izquierda de la casa del presidente: recepción, sala de tronos, altares, hábitos y cortejo, enseres, conservación y almacén. Distribución provisional.
- **Capilla:** sentarse en 22 plazas, arrodillarse, contemplar al Ecce-Homo, a la Clemencia y el altar mayor, y mirar las pinturas del techo.
- **Lugar único:** cada pieza está en un solo sitio (`patrimonio45/registro.mjs`) y el sitio se guarda en la partida. La corona se ve en el museo o puesta, nunca en los dos.
- **Archivo:** `INVENTARIO.csv` y `patrimonio45/archivo/fichas.json`, 16 fichas.

## Estado de cada pieza

Ninguna está aprobada todavía.

| Pieza | Estado | Qué falta |
|---|---|---|
| Cruz de Guía y 2 faroles | Nueva, provisional | Pie, asta y trasera |
| Mujeres del cortejo (3 maniquíes) | Nuevas, provisionales | Foto de peineta y mantilla; zapato de tacón |
| Trono del Ecce-Homo 1.2 | Provisional | Trasera; vetas de la columna demasiado marcadas |
| Trono de la Clemencia | Provisional | Medidas reales y trasera |
| Corona de la Clemencia | Provisional | Trasera |
| Hábitos | Ya existían | — |
| Ecce-Homo y Clemencia en la capilla | Versiones 4 y 5, **sin cambios** | Paquetes v5 y V6 |
| San Antonio, San Juan, Magdalena | Pendientes, fuera del juego | Paquetes y aprobación |
| Trono antiguo | Espacio vacío y rotulado | Fotos y medidas |
| Crucificado, estandarte, varas, Libro de Reglas | Sin modelo | Fotos |

## Los tronos y la puerta

Portón de 5,2 × 4,2 m. En reposo pasan los dos. A hombros, el del Ecce-Homo alcanza 4,62 m: tiene que salir bajo y levantarse fuera.

## Pruebas (versión unida con `main`)

- Unitarias: 57 + 182 + 21. Urbanas: 10. Salto: 11. Sin fallos.
- En el juego: recorrido del museo, capilla y partida (28 de 28), sin fallos.
- Gráficas: capilla, plaza, Carlos V, Santa María, Concepcionistas, calle, San Francisco y paseo, de día, de noche y con lluvia, sin fallos. Son **anteriores** a la unión con `main`.
- No repetidas: las 160 puertas y el recorrido de 25 puntos de Viveiro Real.

## Rendimiento

Sin tarjeta gráfica en el taller: **no hay FPS medidos**. Lo que sí se ha medido:

| | Museo anterior | Museo nuevo |
|---|---|---|
| Trabajo de procesador por fotograma, sala de tronos | 4,6 ms | 7,6 ms |
| Dibujos por fotograma | 135 | 360 |
| Triángulos | 473.000 | 1.370.000 |
| Peor tirón al entrar, con la pantalla en negro | 521 ms | 213 ms |

El museo nuevo pesa más. Los 90 FPS están sin comprobar.

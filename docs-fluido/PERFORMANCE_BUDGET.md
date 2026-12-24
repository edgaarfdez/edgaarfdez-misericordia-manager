# Presupuestos

Objetivo: 16,7 ms por fotograma en PC de gama media, perfil Alto a 1080p. Son metas de diseño; solo el M3 está comprobado.

| Subsistema (panel F3) | Presupuesto ms | Medido sin GPU |
|---|---:|---:|
| Simulación de vecinos y tráfico | 3 | 1–2 |
| Dibujo de personas y coches | 1,5 | 0,5–1 |
| Cámara y colisión a pie | 1 | 0,5 |
| Carga de sectores | 5 con mejoras, 9 si falta algo por dibujar | 1,6 de media |
| Luz, sombras y clima | 1 | 0,1–0,7 |
| Reflejo y envío del dibujo | 4 | 2–3 |
| Reserva para sistemas futuros | 2 | — |

| Recurso | Límite |
|---|---:|
| Llamadas por fotograma, incluidas todas las pasadas | 300 |
| Triángulos por fotograma | 1,3 M a pie · 1,5 M en panorámica |
| Datos subidos por fotograma en reposo | 1 MB |
| Memoria JS | 800 MB |

Comprobación: `npm run medir`. Falla si una vista se sale de `audit/fluido/presupuesto.json`.

## Recursos nuevos

| Tipo | Cerca | Medio | Lejos |
|---|---:|---:|---:|
| Imagen titular | 150.000 triángulos | 50.000 | 15.000 |
| Trono completo | 150.000 | 45.000 | 12.000 |
| Personaje | 12.000 | 4.000 | 800 |
| Vehículo | 25.000 | 8.000 | 1.500 |
| Pieza urbana | 2.000 | 600 | 100, instanciada |

El coche piloto de Nueva Generación (103.000 triángulos) y el trono v1.1 (398.352) superan estas cifras en su nivel cercano.

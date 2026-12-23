# Viveiro urbano · fase 2 · 23-12-2026

- Fachadas: 477 inmuebles descritos a partir de foto, 473 parcelas transcritas. Modificados en esta fase: 484.
- 16 escalinatas y 6 muros o cierres documentados. San Francisco contrastado y corregido.
- Entradas en los locales sin puerta, 16 traseras abiertas a su patio.
- Los dos edificios pendientes, resueltos. Resaltes de más de 25 cm: de 84 a 61.
- Puertas en la zona: 1.114, de las que 1.038 tienen recorrido a pie comprobado. La comprobación ahora busca rodeos, no solo la línea recta.
- Validador: de 4 a 10 pruebas. Inyecta edificios hundidos y flotantes para confirmar que los detecta.
- Zona protegida: 910.984 triángulos idénticos a la 0.36.12.
- Pruebas: 123 de 123 del proyecto y 10 de 10 urbanas. En 72 h simuladas, 0 vecinos bloqueados y 7 rutas fallidas, igual que la 0.36.12.
- Triángulos de edificios, detalle / lejano: 688.858 / 152.304 (0.36.12: 673.768 / 155.642). Generar todo el detalle cuesta 1,9 s frente a 1,4 s en esta máquina.

# Fase 1 · 23-12-2026

Medido con el mismo auditor sobre la 0.36.12 y sobre esta rama. Zona autorizada: 698 inmuebles en 28 cuadrículas con edificios, más 6 en el borde del atlas.

| | 0.36.12 | Esta rama |
|---|---:|---:|
| Inmuebles con incidencias críticas, graves o moderadas | 621 | 1 |
| Pendientes de comprobación manual | 6 | 1 |
| Puertas enterradas o hundidas | 707 | 0 |
| Ventanas enteras o parcialmente enterradas | 2.605 | 0 |
| Alféizares bajo la rasante | 617 | 0 |
| Inmuebles sin puerta practicable | 406 | 0 |
| Ventanas contra la pared de un colindante | 270 | 2 |
| Inmuebles sin puerta reconocible | 94 | 25 |
| Aristas peatonales bloqueadas en malla | 248 | 196 |
| Triángulos de edificios, detalle / lejano | 673.768 / 155.642 | 662.884 / 150.276 |

- Inspeccionados 723 inmuebles, modificados 693, todos en la zona autorizada. Fachadas asignadas a calle: 39.
- Segunda comprobación con otro método: 983 de 990 puertas con umbral válido, 874 con recorrido libre hasta la red peatonal.
- Zona protegida: 910.984 triángulos idénticos a 0,1 mm.
- Pruebas: 123 de 123 del proyecto y 4 de 4 urbanas. Simulación de 24 h: 171 de 171 vecinos vuelven a casa.

# Estado a 24 de diciembre de 2026

Rama `claude/assets/viveiro-humano`, sobre `claude/assets/misericordia-real` (1f5e2c2).

**Integrado** significa que funciona dentro del juego compilado de esta rama. No está en ninguna rama de Astra.

| Parte del encargo | Estado | Detalle |
|---|---|---|
| Biblioteca de animaciones | Implementado, por debajo del objetivo | 373 clips (143 + 230). Se pedían de 400 a 600 |
| Cuerpos y esqueletos | Implementado | 7 cuerpos con el esqueleto de la 1.0 |
| Rostro: parpadeo, mirada, labios, emociones | Implementado | 41 rostros. Integrado solo en el protagonista |
| Mezcla, capas, prioridades, eventos, mirada, pies al terreno | Implementado e integrado en el protagonista | 13 pruebas automáticas |
| Laboratorio | Implementado y probado | Clips, escenarios, paseo y multitud |
| Andar, correr, saltar, agacharse, gestos, sentarse en bancos | Integrado y probado en el juego | 16 comprobaciones con el controlador real |
| Vecinos próximos con más posturas y charlas por turnos | Integrado, sin prueba propia | Compila y dibuja; no se ha revisado una charla de cerca |
| Objetos interactivos universales | Pendiente (Astra) | Aquí hay clips y contactos. En el juego solo se usan los bancos |
| Física corporal | Pendiente (Astra) | Hay clips de tropiezo, equilibrio y levantarse |
| IA social, necesidades, navegación | Pendiente (Astra) | — |
| Tela y pelo con movimiento | Pendiente | — |
| Personalización | Pendiente | Se conserva la elección de ropa y pelo que ya había |
| Sonido | Pendiente | El motor avisa de pisadas y contactos; no hay grabaciones |
| Reacción al entorno | Provisional | Clips de lluvia, frío y calor, sin conectar |
| Gestos propios de la Cofradía | Provisional | 10 clips sin contrastar |
| Fotogramas por segundo en PC y móvil | Bloqueado | No hay tarjeta gráfica aquí. El laboratorio lo mide en el equipo de quien lo abre |

## Pruebas hechas

| Prueba | Resultado |
|---|---|
| Motor, `npm test` en esta carpeta | 13 de 13 |
| Juego, `npm test` en la raíz | 153 de 153, antes y después del cambio |
| Cuerpo dentro del juego, `audit/viveiro-humano/tercera.mjs` | 16 de 16, sin errores de consola |
| Recorridos a pie, `audit/mise41/recorrido.mjs` | 47 de 47 tramos |
| Validador glTF: 49 de animación, 82 de rostro | 0 errores |
| Reimportación en Blender: 1.469 acciones en 7 cuerpos | Duración correcta en todas |

Sin hacer: `test:urbano`, `test:grafico`, mando físico, pantalla táctil real, memoria en móvil.

# Operación Viveiro Real · informe (0.45, 30-12-2026)

- Rama `claude/viveiro-real` · inicial `782b0c5` (= `claude/punto-cero-mapa`) · incorpora `main` hasta `c0fb7fe` (0.44, rescate artístico).
- `Misericordia.html` del repositorio es la versión **pública**: no lleva los lienzos de la cúpula, porque el repositorio es público y la autoría de esas fotos no está confirmada. La versión con lienzos se entrega aparte.

## Estado por bloque

| Bloque | Estado | Hecho y visto en el juego | Falta |
|---|---|---|---|
| A · Edificios | **Parcial** | 727 inventariados. 6 fachadas corregidas con foto, entre ellas la casa de la Porta da Vila, que tenía 4 plantas y tiene 2 | 31 sin foto: 15 en la parte alta de Díaz Freijo, donde no hay cámara. Marcados como provisionales |
| B · Capilla–Carlos V | Hecho | Recorrido continuo en los dos sentidos (2.153 m), grietas de calzada cerradas, semáforo de báculo real, señales, cenefa de la acera | Las anchuras vienen de operaciones anteriores; no se han vuelto a medir en la calle |
| C · Abaixo y Abastos | Hecho con reservas | Calle de Abaixo = rúa Pastor Díaz, comprobado. 39 faroles, cableado, registros, sumideros, luz de día y de noche | Los comercios siguen con nombres ficticios y toldos sin validar |
| D · Capilla | Hecho, con reserva en el techo | Sin puerta intermedia. Portalón derecho: abrir, entrar, salir y cerrar andando. Bóveda y cúpula con su despiece | Los lienzos solo van en la copia privada hasta confirmar autoría. La forma del cancel necesita confirmación |
| E · Límites | Hecho | Perímetro cosido, salidas con carretera que continúa, aviso y tope físico a 1 m del borde en las 5 salidas probadas | Las casas de fuera son volúmenes genéricos en posición real |
| F · Paisaje | Hecho | Relieve MDT25 del IGN con ortofoto PNOA en todas las direcciones; bosque y caseríos donde los muestra la foto aérea | Comparado con Street View; sin panorámicas propias de Edgar |
| G · Punto Cero | **Parcial** | Ribera y marina (A6), G8 y H8 niveladas, bordillo amarillo, báculo, vallas, arcos y verja junto a la estación | C8 mejora, pero le quedan tramos inclinados. Señalización provisional, toldos y altura de árboles, sin validar |
| H · Rendimiento | **Sin verificar en gráfica real** | Ver `RENDIMIENTO.md` | FPS y arranque en el Mac de Edgar |

## Calles en ladera, medido
Metros con pendiente lateral superior al 15 %:

| Calle | Antes | Ahora |
|---|---|---|
| Rúa Rego das Flores (C8), tramo principal | 141 | 63 |
| Rúa Jesús Noya | 56 | 16 |
| Camiño ao Real (G8) | 87 | 19 |
| Vía de servicio 253107912 | 54 | 16 |

No se fuerza más porque los 367 puntos de control altimétrico no se mueven.

## Pruebas

| Prueba | Resultado |
|---|---|
| `npm test` | 44/44, 182/182 y 21/21 |
| `npm run test:urbano` | 10/10 |
| Puertas | 160 de 160 alcanzables, sin fallos |
| Recorridos (14 a pie, 7 muros, 4 en coche) | 25/25 |
| Portalón andando con teclado | Completo; cerrado no se atraviesa |
| `npm run test:grafico` | Sin fallos en capilla, Carlos V, plaza, Santa María, Concepcionistas, San Francisco, paseo y calle. La primera pasada dio 11 avisos: mi luz del casco aclaraba también la vista de gestión. Se limitó a la altura de la calle; no se tocó la referencia |

**Referencias de prueba que cambian, y por qué.** Ninguna se ha ajustado para tapar un fallo:
- `escena35` y `patrimonio35`: exigían la puerta que se ha pedido retirar.
- `world-cambios.json`: regenerado con `contrato.mjs`, la herramienta del proyecto.
- `ambito.json > autorizado45_viveiro`: 15 objetos nominales con huella exacta. Las huellas anteriores no se tocan. La piedra de la capilla, las imágenes y los tronos salen idénticos.
- `pasos32.json` y `banda33.json`: trasladados a la red nueva; donde no hay cambios se conserva lo validado.

**Fallos propios encontrados y corregidos por las pruebas:** calles niveladas que movían 4 controles del IGN; índices de peatones desplazados, que provocaban roces entre vecinos; un edificio que perdía una fila de ventanas; geometría no numérica en dos cipreses; la luz de la vista de gestión; el interior completo de la capilla dibujándose desde la calle; la hoja del portalón tapando la cámara al salir.

## Pendiente de Edgar
1. Autoría de las fotos de la cúpula, o repositorio privado.
2. Si el cancel interior es como se ve.
3. Probar los FPS en el Mac.

## Observado, fuera de este encargo
- Algún visitante de la capilla aparece con la figura antigua, de bloques. Es del sistema de personajes (Salto Generacional). Aquí solo se evita que tape la cámara en el umbral: no se dibuja a quien queda a menos de 1,5 m de ella; su recorrido no cambia.
- Las tiendas siguen usando la puerta de paso que aparece al acercarse, el mismo recurso que se ha retirado de la capilla.

## Comparativas
En `comparativas/`. La cámara es la misma antes (`782b0c5`) y ahora. «Ahora» incluye el 0.44, así que las macetas, algunas tapas y los escaparates con fondo son de esa operación.

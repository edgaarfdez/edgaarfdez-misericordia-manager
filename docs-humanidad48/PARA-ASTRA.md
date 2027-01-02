# Para Astra

- Los vecinos los dibuja `mise41/avatar/humanos.js` → `humanidad48/gentio48.js`. La simulación no cambia: se sigue llamando a `emitir(n,p,giro,v,dt)`.
- Campos opcionales de dibujo en una persona: `clip48:[andar,parado,fijo?]` y `viste48:{s:{arriba,abajo,pies},col:{a,b,s,p}}`. No se guardan en la partida.
- Selección con el ratón: `visual.toca(rayo)`; los vecinos ya no son mallas sueltas.
- `enlace41.pie(x,z,y)` da el suelo visible cerca del jugador.
- Propuestas: las andas de `viva/escena.js` no se ven a pie, y el tráfico cruza la comitiva. Ambos son anteriores a 0.48.

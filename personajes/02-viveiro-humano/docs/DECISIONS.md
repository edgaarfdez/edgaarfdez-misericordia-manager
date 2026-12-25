# Decisiones

1. **Se amplía la 1.0, no se sustituye.** Mismo esqueleto: las 143 anteriores siguen valiendo y las túnicas también.
2. **Primero la base.** Se han hecho a fondo la biblioteca, el rostro, el motor y el laboratorio. La IA social, las necesidades y la física corporal quedan para Astra, sin versiones de relleno.
3. **373 y no 400.** El encargo pedía de 400 a 600. No se han contado velocidades ni reflejos sin uso para llegar.
4. **Cambio de clip por inercia** en lugar de fundido cruzado: el fundido de three.js salta si se cambia de clip a medio cambio.
5. **Punto de partida**: `claude/assets/misericordia-real` (1f5e2c2), la rama jugable más avanzada, con las bibliotecas de animaciones y de nueva generación. No incluye `claude/graficos-integrado`.
6. **El salto no cambia las colisiones**, para no abrir zonas de la villa que no están preparadas.
7. **Vecinos sin rostro animado en el juego.** Cada rostro pesa más de 1 MB; llevarlos exige carga por partes.
8. **Una bailable se retiró** (`bailar_salsa`): los pies resbalaban demasiado.

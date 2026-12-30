# Para Astra

## Error en `main`: la partida puede no guardarse

Al pasar cerca de vecinos detallados, `rescate44/retratos44.js` deja `n.__c44` (un cuerpo 3D) como propiedad enumerable del vecino. `structuredClone` falla con `DataCloneError` y **esa partida no se guarda**. Aquí está corregido: la propiedad no es enumerable, y hay prueba en `patrimonio45/patrimonio45.test.mjs`. La corrección se puede llevar sola a `main`.

## Puntos de entrada

- `patrimonio45/registro.mjs`: `lugarDe`, `estadoDe`, `mover`, `reserva`. Lugares: capilla, museo, atrio, almacén y cortejo.
- `patrimonio45/colocacion45.mjs`: posiciones en el plano del museo y `cabe`, que comprueba el paso por el portón.
- `patrimonio45/recogimiento45.mjs`: plazas de los bancos y puntos de contemplación.
- Agarres en los GLB de `patrimonio/05-enseres-cortejo`: `ANCLA_Agarre_Superior`, `ANCLA_Agarre_Inferior`, `ANCLA_Luz`.

## Compilar

- `node build.mjs Misericordia.html --publico` para el repositorio.
- Sin `--publico` incluye las pinturas de la cúpula: esa copia **no se sube**.
- Pruebas en el juego: `node patrimonio45/prueba/{recorrido,capilla}.mjs juego.html`.

## Por mirar

- En la casa del presidente, la balaustrada se ve sin pasamanos en parte del cierre.
- La salida procesional del trono del Ecce-Homo necesita una maniobra baja hasta cruzar el portón.

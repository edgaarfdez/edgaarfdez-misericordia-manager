# Misericordia Manager 0.24.0

Rama `v0.24.0/tejados-san-francisco`, a partir de `2cffcfe`, que sigue siendo el punto de recuperación.

## Tejados desmontables (`tejados.js`)

- **Uso:** al pulsar un edificio con interior modelado aparece **Quitar tejado** o **Mostrar tejado**. La misma opción está en Capas, con una entrada por edificio.
- **Comportamiento:**
  - la cámara isométrica no cambia, y el giro y el zoom siguen funcionando;
  - las cubiertas y los techos interiores suben y se desvanecen en unos 0,4 s;
  - los muros solo se seccionan en la mitad más cercana a la cámara y por encima de una altura que depende de la inclinación de la cámara;
  - la mitad opuesta, los retablos, las imágenes y el mobiliario se conservan enteros.
- **Edificios:**
  - capilla de la Misericordia (la cubierta es ahora una capa propia, `cubierta`, en `model.js`);
  - Santa María do Campo (se usa su interior de `santamaria_interior.js`).
  - San Francisco y su convento no tienen interior modelado, así que no tienen la opción.
- **Edificios nuevos:** se añaden con `roofs.register({...})` en `world.js`. Hay que indicar el marco local, la huella y las funciones `ocultar`, `cortar` y `mostrar`.

## Primera persona desactivada (`config.js`)

- `PRIMERA_PERSONA = false`.
- Sin botón Interior, sin vistas de recorrido y sin «Entrar en Santa María».
- La API, el teclado y las vistas heredadas no entran.
- Se conservan el código, los interiores, las colisiones y las vistas. Para recuperarlo: poner `true` y ejecutar `npm run build`.

## San Francisco

El convento, los claustros, el atrio, el ábside y la topografía local se detallan en `SAN-FRANCISCO.md`.

## Pruebas

- `npm test`
- `smoke.py`, adaptado a la 0.24.0
- `audit/tejados.py` (`audit/tejados/pruebas.json`)
- `audit/sm_pruebas.py`
- `audit/sanfrancisco.py`

## Editables

`Patrimonio-Viveiro-0240.blend` y `.glb`, generados con `editar_sm.py`. Contienen Santa María (exterior e interior), San Francisco y su convento, con colecciones por edificio y un objeto por componente.

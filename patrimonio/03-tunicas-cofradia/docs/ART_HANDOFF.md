# Entrega a Astra · integración de las túnicas

No se ha tocado código ni recursos anteriores. Lo que sigue son propuestas: **no debe integrarse de forma definitiva sin la aprobación de Edgar**.

## Qué archivo usar

| Archivo | Uso propuesto |
|---|---|
| `tunicas-<talla>-LOD0.glb` | Cámara cercana, capilla, vestidor. Menos de 5 m |
| `tunicas-<talla>-LOD1.glb` | De 5 a 15 m; máximo recomendado en móvil |
| `tunicas-<talla>-LOD2.glb` | Más de 15 m, NPC sueltos |
| `animaciones-<talla>.glb` | Clips; se aplican a los tres niveles de esa talla |
| `multitud/` | Cortejos de decenas o cientos de cofrades |
| `suelto-penitente.glb`, `suelto-portador.glb`, `suelto-cruz-de-guia.glb`, `suelto-capuz-negro.glb` | Una sola variante por archivo, con texturas y animaciones dentro. Para verlas en cualquier visor; no son para el juego |

Tallas: `hombre`, `mujer`, `robusto`, `mayor`, `adolescente`, `nino`. Las distancias son una propuesta; hay que ajustarlas en el juego. Conservar `texturas-juego/` junto a los GLB.

## Montar una variante

Cada GLB `tunicas-*` contiene todos los módulos. `variantes.json` dice cuáles mostrar; **el resto se oculta**. Si se muestran todos, los capuces y los escudos se superponen.

El único escudo válido es el dorado y policromo de 2026. El óvalo rojo y negro es el antiguo: no debe usarse.

- `penitente`, `penitente_hachon`, `penitente_medalla`, `portador`, `cruz_guia`, `capuz_negro`.
- En LOD1 y LOD2 los nombres acaban en `_LOD1` y `_LOD2`. Si falta un módulo, su detalle ya está pintado en la textura o no se ve a esa distancia.
- Con capa se usa `Tunica_Bajo_Capa`, nunca `Tunica`.
- `Pantalon`, `Zapatos`, `Guantes` y `Munecas` son lo único del cuerpo bajo la ropa. No hace falta poner debajo el cuerpo del NPC.

## Huesos propios

- Tela: `falda_0..7_a/b`, `capa_0..4_a/b`, `cingulo_a/b/c`, `rabo_a/b/c`, `rabolargo_a/b/c`. Los clips ya los animan; no necesitan física.
- `capuz_cono`: cono del capirote.
- `objeto`: hachón. `llama`: punto donde anclar luz o partículas.

Para usar otras animaciones hay que recalcular los huesos de falda con `fuente/pose.py`; si no, las piernas pueden atravesar la tela.

## Velocidad de avance

Los clips no avanzan. Para que los pies no patinen, en talla hombre:

| Clip | m/s |
|---|---|
| `andar_hachon_*`, `andar_libre` | 0,525 |
| `andar_portador_*`, `andar_cruz_guia` | 0,325 |

En otras tallas, multiplicar por estatura / 1,76.

`_izq` y `_der` indican el lado de la calle o el hombro del varal. En `andar_hachon_izq` el centro de la calle queda a la izquierda del cofrade.

## Multitudes

`pruebas/multitud.js` es un cargador de ejemplo para three.js 0.180: un `InstancedMesh` por variante, con la marcha guardada en una textura y un desfase por cofrade. `modelos/multitud/indice.json` describe el formato. Solo existe en talla hombre; la estatura se varía escalando la instancia.

## Regenerar

Requiere `bpy` 5.3, `numpy`, `scipy`, `opencv-python`, `fast-simplification`, `gcc` y los datos de MPFB2 (`MH_DATA`).

```
cd fuente
python prendas.py                 # simula las telas
python prendas.py desquiebra      # redondea los pliegues vivos
python texturas.py
python normaliza.py              # color de LOD0 repartido entre factor y textura
python exportar.py
python multitud.py
python control.py
python verificar.py
```

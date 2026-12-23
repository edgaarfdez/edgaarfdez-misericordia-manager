# Incidencias abiertas · tras la fase 2

## Zona protegida (sin tocar, por orden de Edgar)
De 25 inmuebles inspeccionados en la orilla de la Misericordia, **20 tienen el defecto de hundimiento** (15 críticos, 3 graves, 2 moderados). Están en `resultados/inmuebles.csv` con `zona=protegida`. Además, el grupo `barrio.js` (C1, C2 y B1) sigue sin auditar: solo se comprueba que no cambia.

## Abierto en la zona intervenida
- 221 inmuebles sin foto, 91 con plantas dudosas y 26 fachadas provisionales de la fase 1. Ver `INFORME-FACHADAS.md`.
- 85 cuerpos en los que Catastro y foto no coinciden en plantas y manda el Catastro.
- 76 puertas sin recorrido a pie comprobado; 5 de ellas por la ladera. Ver `INFORME-ALTIMETRIA.md`.
- 7 escaleras con ancho y barandilla provisionales, y una arista bloqueada en `183975374`.
- Muros y escaleras vistos en foto sin posición exacta. Ver `INFORME-MUROS-ESCALERAS.md`.
- 16 traseras abiertas a patio con tipología provisional. Faltan accesos secundarios y muros interiores de patio.
- San Francisco: la escalinata real tiene dos tramos.
- 1 resalte de 26 cm por error de malla (H6).
- 16 inmuebles con peldaño alto en el extremo bajo de una puerta ancha, por la pendiente de la acera.
- 25 inmuebles sin puerta reconocible: arcos, muros, naves, anexos y edificios con modelo propio.
- 5 huecos en 3 inmuebles quedan contra un colindante más alto: `194779664`, `195272480`, `196484018`.

## Comprobaciones que faltan
- **FPS**: sin medir. No hay tarjeta gráfica en este entorno; los renders son por software.
- Comprobación visual: 21 vistas fijas comparadas, más los conjuntos revisados durante el trabajo. No se ha recorrido visualmente cada uno de los 698 inmuebles.
- `audit/jornada36.mjs` falla en su última comprobación, **igual que en la 0.36.12 sin mis cambios** (`llegada` sale nulo). No forma parte de `npm test`. Corresponde a Astra.

# Orden de ejecución
Medida: `pares → sfm → denso (pm, pm2) → pasada2/4 → fusion* → alinea → ref668 → casco`
Cabeza: `base2 → luz → esculpe2 → rasgos → mechones → relieve → (copiar mvs/h5.npz a mvs/h5_antes.npz) → simetria`
Textura: `uv 130000 → textura 8192 --nuevo → mejilla → texs`
Cuerpo: `encaja_cuerpo → postura → figura/monta2`
Salida: `exporta2 0 1 2 primer-plano maestro → maestra → renders → compar`

Las rutas son las del entorno de trabajo (`/home/claude/eh`). Hacen falta las fotografías originales en `ref/`, que no se publican, y los módulos de `patrimonio/01-altar-mayor/fuente`.
`mejilla.py` toma la mejilla izquierda de una proyección previa a 4096 px (`tex/`) hecha antes de reflejar ese lado.

# Patrimonio 02 · Estudio aislado

No instalar. Ver entrega/Referencias-02.md y entrega/Capturas-Ecce-Homo-02.md. Las fotos y los archivos con textura quedan fuera del repositorio.

Para reproducir en una carpeta de trabajo limpia, usar esta carpeta como p2/final. Se necesita el estudio privado 01 descomprimido en patr, al mismo nivel que p2, con E/*.png, E.json, E.npz, Ctest.json, controles.txt y entrega con ambos GLB. Los recortes E se regeneran con sfm.py de 01 si faltan. Crear un enlace E a ../../patr/E o copiar esa carpeta. Conservar los veinte IMG originales en ../../inputs/juego misericordia y colocar image(5).png en el directorio de ejecución. Usar requirements.txt, Blender 4.3.2, three 0.180.0, esbuild 0.25.11 y CHROME con ruta de Chromium. Ejecutar en orden.

```sh
bash generar.sh
python viewer.py
python test02.py
python verificar.py
blender -b --factory-startup --python-exit-code 1 -P verificar_blend.py
python compare.py
```

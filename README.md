# Misericordia Manager

Videojuego de gestión y exploración de Viveiro, basado en la Cofradía de la Misericordia. Repositorio independiente de la web y de la aplicación oficial.

## 0.11.1 · Capilla
Abrir Misericordia.html con WebGL 2. Ejecutar `python3 recomponer.py` para recuperar el archivo de Blender. [Cambios y pruebas](LEEME-0111.md) · [Ocho vistas](Comparativa-0.11.1.jpg)

## 0.11.0 · Capilla
Abrir Misericordia.html y elegir Interior o Capas. Véase LEEME-0110.md para el recorrido, el modelo Blender y las limitaciones. La comparativa está en Comparativa-0.11.0.jpg.

## Versión inicial: 0.10.0

- Abrir `Misericordia.html` en un navegador compatible con WebGL 2.
- `Misericordia-0100.blend`: modelo 3D editable.
- `Atlas-0.10.0.html`: atlas de trabajo.
- `Comparativa-0.10.0.jpg`: comparativa visual.
- `LEEME-0100.md`: alcance, limitaciones y reproducción.
- `FUENTES.md`: procedencia, atribuciones y licencias. Consultar antes de redistribuir o publicar.

## Desarrollo

```sh
npm ci
npm run build
npm test
```

El proceso de compilación genera `Misericordia.html`. Los datos y las fuentes de la entrega se conservan en su estructura original. Las limitaciones del mapa y de las pruebas están documentadas en `LEEME-0100.md`.

No se concede una nueva licencia pública sobre el código o el patrimonio de la Cofradía. Se conservan las licencias y atribuciones de terceros incluidas en la entrega.

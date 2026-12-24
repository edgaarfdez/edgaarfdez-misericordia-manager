# Registro

| Campo | Valor |
|---|---|
| Identificador | MM-PER-01 |
| Nombre | Movimiento humano |
| Versión | 1.0, 24 de diciembre de 2026 |
| Rama | `claude/assets/animaciones-humanas` |
| Ubicación | `personajes/01-movimiento-humano/` |
| Formatos | GLB 2.0, BLEND (Blender 5.3.1), JSON, JS |
| Contenido | 143 clips; 995 combinaciones de clip y cuerpo; 37 clips con túnica en 6 tallas |
| Texturas | Ninguna: color por vértice |
| Dependencias | three r180 |

| Estado | |
|---|---|
| Modelado, optimizado, exportado, validado | Sí |
| Entregado | Sí, en rama propia y sin fusionar |
| Aprobado por Edgar | Pendiente |
| Integrado / probado en el juego | No |

## Pruebas realizadas

| Prueba | Resultado |
|---|---|
| Revisión visual de los 143 clips en `hombre` | Hecha sobre los GLB finales; láminas en `pruebas/laminas/` |
| Revisión visual en otros cuerpos | Muestra de clips, no todos. El resto, solo con medidas |
| Deslizamiento de pies | Marchas entre 6 y 21 mm/s; escaleras hasta 43 |
| Rodillas invertidas | Ninguna |
| Medidas articulares (`medidas.json`) | 56 valores fuera de límite en 995 combinaciones; lista en `fuera-de-limite.txt` y explicación en ART_KNOWN_ISSUES |
| Manos frente a su objetivo (`alcance-manos.txt`) | 7 cm como máximo, en la puerta |
| Validador glTF de Khronos | 55 archivos, 0 errores, 0 avisos |
| Reimportación en Blender | 7 cuerpos, todos los clips con su duración correcta |
| Tela de las túnicas | Atraviesa como máximo 16 mm, en menos del 0,8 % de los puntos |
| Regeneración | Modelos, animaciones y medidas idénticos byte a byte |
| Demostración | Las 7 escenas abren sin errores en Chrome, con ancho de escritorio y de móvil |
| FPS en GPU real, teléfono y juego | **Sin hacer** |

## Límites de `medidas.json`
Deslizamiento 50 mm/s, rodilla 143°, codo 150°, giro de antebrazo 105°, muñeca 85°, aceleración 90 m/s². Superan esta última los impactos de arranque y frenada en carrera. `bajar_autobus` figura con 400 mm bajo el suelo porque es la altura que desciende.

## Regenerar

```bash
pip install -r fuente/requisitos.txt && npm install
git clone --filter=blob:none https://github.com/una-dinosauria/cmu-mocap ext/cmu-mocap
git clone --filter=blob:none https://github.com/makehumancommunity/mpfb2 ext/mpfb2
cd fuente
python3 personajes.py ../modelos        # cuerpos
python3 exporta.py                      # clips, catálogo y medidas
python3 maestros.py ../maestros         # .blend
TUNICAS=<03-tunicas-cofradia/fuente> python3 tunicas.py ../tunicas
python3 catalogo_md.py
cd .. && npm run demo && npm run valida
```

Para revisar un clip: `npm run visor` y, en otra consola, `python3 fuente/revisa.py salida.jpg "sentarse,andar" hombre,nino "0,.5,1"`. Un clip se edita en `fuente/clips_captura.py` o `fuente/clips_autor.py`; también en el `.blend`, exportando la acción a GLB.

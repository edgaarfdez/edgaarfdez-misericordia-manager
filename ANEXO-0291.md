# Misericordia Manager 0.29.1 · candidata con anexo

19 de diciembre de 2026. Este documento actualiza REVISION-0291.md de la primera candidata. Prevalecen las mediciones y estados siguientes. Sin promoción a main ni ampliación del mapa.

## Lectura del terreno

Inspección de la vista satélite de Google Maps el 19 de diciembre. La atribución de 2026 no fecha el vuelo. La imagen permite identificar posiciones relativas, no certificar dimensiones, alturas, materiales o accesos pequeños. Se conserva la cartografía métrica del proyecto. Las marcas rojas solo se han usado para identificar incidencias.

- [Cruce](https://www.google.com/maps/@43.6643192,-7.6017754,155m/data=!3m1!1e3) y [detalle](https://www.google.com/maps/@43.6642101,-7.6015847,78m/data=!3m1!1e3). Se interpreta una isleta alargada con cabeceras redondeadas. La geometría aproximada usa extremos de radio 4,1 m, franja perimetral de 34 cm, núcleo verde y cabecera pavimentada. Los nodos de paso en metros locales son (-60,09 / 5,59) y (-109,67 / 23,07). Conectan respectivamente con los ejes 1218609176 y 347190251. Se retiraron los árboles de la isleta, separador pequeño y marcas señaladas. Se completaron dos huecos de acera. No se anticipa la obra LU/25/074.06.
- [Atrio y vivienda](https://www.google.com/maps/@43.6647284,-7.6019128,78m/data=!3m1!1e3). El pavimento sigue el borde interior del viario. Se retiraron los paños solapados y el paso frontal. La casa conserva orientación y volumen. Sustitución de reja por muro con remate en el trazado de finca. Altura y espesor de los muros derivados del modelo anterior, sin medición independiente.
- [Lateral](https://www.google.com/maps/@43.6649152,-7.6024232,78m/data=!3m1!1e3). Se deja libre el fondo de saco 571714418. El muro cambia de dirección en ese entorno. Falta contraste a pie de calle para determinar si se trata exactamente del muro recto de la foto 3.
- [Zona educativa](https://www.google.com/maps/@43.664601,-7.600546,155m/data=!3m1!1e3). Se unen los extremos de obra y zinc entre (50,20 / 152,66) y (82,43 / 135,33). Retirado el tramo verde transversal ante el pabellón. Se corrigen farolas y marcas viarias. Pendientes las entradas menores y la anchura del margen verde. El proyecto identifica el cierre intervenido como CEIP Lois Tobío. No se da por validado todo el perímetro del instituto.

## Nueve incidencias abiertas a validación

|Foto|Estado de la candidata|
|---|---|
|1|Cubierta de la nave y material ajustados. Se respeta la cota de cierre. Falta contraste visual de pendientes y encuentros.|
|2|Cinco coches rígidos y plazas ajustados. Verificados 20 apoyos. Falta comprobar el aspecto de cristales y luces.|
|3|Muros modificados en los dos sectores indicados. Falta identificar ambos extremos de la alineación recta original.|
|5|Reconstrucción parcial de la sacristía. Se elimina la sombra plana que invadía patio y cubiertas. En (10 / −12) alcanzaba 6,63 m frente a 5,73 m de cubierta. En (12 / −20) alcanzaba 7,16 m. No se ha modificado el MDT. Se pierde esa capa de oclusión ambiental del barrio.|
|6|Atrio recompuesto. Falta comprobar la acera opuesta completa.|
|7|Cierre de finca ajustado. Pendientes puerta, giro y lindes exactos.|
|8|Isleta reconstruida y dos pasos localizados. Faltan anchuras reales de carril y validación en pantalla.|
|9|145 de 145 muestras sin invasión de césped en el eje 395907284. Pendientes ambas defensas, iluminación y contacto con el agua en el paseo.|
|10|Tramo de 36,6 m unido. 146 rayos interiores detectan el cierre. Pendiente comprobar todas las puertas y límites del recinto.|

## Pruebas y alcance

47 de 47 pruebas locales. 712 muestras de ocho ejes superan el control de altura. La prueba de los pasos mide 9,68 y 15,23 m² de pintura en la malla, sin validar la anchura en campo. La primera batería y el segundo paso se identifican en el atlas por separado. B1, C1, C2, C3, D1 y D3 contienen referencias de revisión. Cobertura heredada de 43 de 64 celdas (67,19 %). Inventario parcial de 64 registros. No son 64 objetos validados ni categorías sumables de elementos acabados. No se han certificado parque, interiores, mobiliario ni fachadas completos.

Modelo de inspección de 826 mallas y 1.948.863 triángulos. Aumento de 12.270 frente al cierre local de 1.936.593 (+0,63 %). HTML de 8.243.203 bytes frente a 8.236.559. Sin mediciones de FPS ni memoria de GPU. GLB sin todos los interiores ni sombreadores. No se dispone de Blender nativo verificado.

Para revisar, abrir Capas y elegir Revisión 1 a 6 en orden de las capturas. Son encuadres aproximados dependientes de la pantalla. No se ha cambiado el controlador de cámara. El guion audit/web291.py solicita las seis vistas en Chromium. El entorno local impidió iniciar Chromium y servir la página. Faltan la ejecución WebGL2, las comparativas fotográficas, el ensayo de partidas en navegador y la aprobación visual. No publicar como versión final.

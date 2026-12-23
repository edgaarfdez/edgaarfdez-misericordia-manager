# Informe de fachadas · fase 2 · 23-12-2026

**Validación geométrica** y **validación documental** son cosas distintas y el inventario las lleva en columnas separadas (`audit/urbano/resultados/inmuebles.csv`). No se declara fidelidad arquitectónica del conjunto.

| Evidencia (698 inmuebles) | Inmuebles |
|---|---:|
| Foto propia de la parcela, composición contrastada | 364 |
| Foto propia, pero el número de plantas no se lee con seguridad | 91 |
| Foto propia sin fachada que transcribir | 4 |
| Vista parcial desde la foto de una parcela vecina | 18 |
| Sin foto: tipología del modelo anterior, **provisional** | 221 |

De cada foto se transcribieron plantas, ritmo de huecos, portales, comercios, balcones, galerías, material, color y carpintería. La transcripción, legible y editable, está en `audit/urbano/documental/fachadas.txt`. Las fotos no se guardan. Las proporciones y los detalles finos son aproximados: se reproduce la composición, no el levantamiento.

## Las 39 fachadas provisionales de la fase 1
- 11 rehechas con foto propia y 2 con vista parcial.
- 7 siguen provisionales: la foto muestra otra fachada del mismo edificio.
- 19 siguen provisionales: no hay foto accesible.

Detalle en `resultados/fachadas_provisionales.json`. En Díaz Freijo, el Catastro solo ofrece 7 fotos de la manzana 34555.

## Plantas
134 cuerpos no coinciden entre el Catastro y la foto. Se aplicó la foto en 49 (foto propia, sin duda y una sola planta de diferencia). En los otros 85 manda el Catastro. Lista en `documental/plantas.json`.

## Entradas de comercios
En los bajos cuya foto solo muestra escaparate se añadió la hoja de vidrio de acceso; antes el local no tenía puerta. Su posición dentro del escaparate es aproximada.

## Traseras y patios
16 fachadas posteriores de 13 edificios, que estaban ciegas, tienen ahora huecos hacia su patio. Son **provisionales**: usan la tipología del edificio, sin foto. No se han comprobado accesos secundarios, plataformas ni muros interiores de patio.

## Monumentos
- **San Francisco**: contrastado con fotos frontales de Wikimedia Commons. La planta y las alturas ya eran correctas. Se añadieron contrafuertes, cuerpo saliente de la portada, arcosolios apuntados con reja, frontón de la ventana, y torre encalada con esquinales, pináculos y tejado de pizarra. Se quitaron dos pináculos de la fachada que no existen y un borde de tejado que la atravesaba. Pendiente: la escalinata real tiene dos tramos con descansillo y la del modelo, uno.
- **Santa María, Concepcionistas, Porta de Carlos V y Porta do Valado**: arquitectura sin cambios, revisada en render desde la calle. Sin nueva comparación con fotos.

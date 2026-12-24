# Auditoría de los personajes existentes

Revisado en `astra/0380-viveiro-autonomo` (9675472) y `claude/assets/tunicas-cofradia` (15ee68e). Solo lectura.

## Vecinos del juego (`figuras33.mjs`, `figuras35.js`, `escena35.js`)

| Observado | Consecuencia visible |
|---|---|
| Sin esqueleto: cajas, esferas y tubos instanciados | No admiten clips ni deformación de codos, rodillas o manos |
| Piernas y brazos movidos con senos | Balanceo idéntico en todos y aspecto robótico |
| El pie no se fija al suelo durante el apoyo | Deslizamiento, sobre todo al cambiar de velocidad |
| Sin manos articuladas ni puntos de agarre | Los objetos no pueden sujetarse |
| Transiciones por cambio directo de estado | Saltos entre andar, parar y conversar |

No hay nada que reaprovechar como esqueleto. La lógica de estados sí sirve tal cual: la guía asigna clips a cada uno.

## Túnicas de la Cofradía

Tienen esqueleto de 67 huesos y buena tela. Se conserva el modelo sin cambios y se reutilizan sus nombres de hueso, su pose de reposo y sus velocidades medidas en vídeo (0,525 m/s los penitentes, 0,325 m/s los portadores, ciclo de 1,6 s). Su marcha era de fórmula y resultaba rígida: `tunicas/` ofrece clips nuevos con la misma tela.

## Defectos propios encontrados y corregidos

- Las capturas sitúan la cadera unos 7–8 cm adelantada: todo el cuerpo se inclinaba hacia delante. Se corrige captura a captura.
- Manos que no llegaban al objeto (caja, bombo, abrazo, puerta, cruz). Se añadió el adelanto del hombro y se corrigieron las distancias.
- Dormir de lado con la pierna en el aire, barbilla alta en dos marchas y un pie que se movía al terminar de parar.

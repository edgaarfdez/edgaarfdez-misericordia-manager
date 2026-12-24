# Pruebas
| Prueba | Resultado |
|---|---|
| `npm test` | 153 de 153 |
| `npm run test:urbano` | 10 de 10 |
| `npm run test:grafico` | Cuatro diferencias con la referencia anterior, todas en zonas rehechas (Porta y puerto). Referencias renovadas para puente, Porta, jardín y puerto; esos lugares y la capilla pasan. No se repitió la pasada completa después |
| Recorridos a pie nuevos (`audit/fase2/ruta_*.json`) | Puente–jardín–conservatorio, Porta–Praza Maior–avenida, paso inferior–puerto y avenida este: todos los puntos alcanzados |
| Recorridos de la fase I | 47 de 47 |
| 64 cuadrículas (`audit/urbano/auditar.mjs`) | 719 inmuebles, ningún grado empeora; sin edificios enterrados ni flotantes |
| Cámara en tercera persona (`audit/mise41/camara.mjs`) | **No completada en esta fase**: se interrumpió |

Cambios en las pruebas: `Viveiro_fase2` sustituye a `Xardins_Noriega_Varela`; los controles M231 y M251 caen en el suelo nuevo; `protegida41_entrega.json` fija la orilla de la Misericordia y `protegida42.json`, el estado de la fase II.

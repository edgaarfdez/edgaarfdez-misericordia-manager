// Clasificación de cada puerta según su recorrido a pie (salida de accesos.mjs).
import {celda} from '../../atlas31.mjs'
export const estado=p=>p.nodo?'conectada':p.error==='sin apoyo'||p.z>893||p.x>500?'borde del mapa':p.error||!p.umbral?'ladera sin resolver':p.recinto>80?'sin red próxima':'patio o callejón cerrado'
export const clave=p=>p.id+'@'+Math.round(p.x)+','+Math.round(p.z)
export const puertasClasificadas=l=>l.map(p=>({id:p.id,celda:p.celda??celda(p.x,p.z),x:p.x,z:p.z,umbral:p.y,normal:[p.nx,p.nz],ancho:p.ancho,peldaño:p.salto??null,estado:estado(p),nodo:p.nodo??null,distancia:p.distancia??null,camino:p.camino,superficieLibre:p.recinto}))

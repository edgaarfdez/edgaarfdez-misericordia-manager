// Bordillos virtuales del paso 396237307. Esperar en los nodos de acera,
// un enlace ANTES de la primera posición compartida con vehículos.
export const oeste='calle:-59935:302480',este='calle:-56463:303057'
export function sentido(origen,destino){
 if(origen==='calle:-61500:302340'&&destino===oeste)return 1
 if(origen==='calle:-54557:303493'&&destino===este)return -1
 return 0
}
export function calzada(id){return id===oeste||id===este||id.startsWith('costa368:cruce:')}
// 0.44: el paso real (PP05: ortofoto PNOA y Street View, ago 2026) está 6 m al norte del eje OSM usado hasta ahora. Se conservan los
// identificadores y se sitúan sobre las franjas pintadas: [id, x, z, y]. Los coches paran en las líneas de detención LD01 y LD02.
export const PASO44=[-57.16,296.71],HOLGURA44=7.4
export const NODOS44=[
 ['calle:-61500:302340',-62.3,296.15,-1.183],[oeste,-60.2,296.36,-1.24],['costa368:cruce:1',-58.9,296.5,-1.241],['costa368:cruce:2',-57.16,296.71,-1.235],
 ['costa368:cruce:3',-55.5,296.89,-1.23],[este,-54.1,297.05,-1.226],['calle:-54557:303493',-52.2,297.28,-1.197]]
export const ENLACES44=[['calle:-54557:303493','calle:-47345:296638']]

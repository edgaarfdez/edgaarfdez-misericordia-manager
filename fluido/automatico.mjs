// Perfil automático. La resolución adaptable (grafico/ritmo.mjs) absorbe lo pasajero; esto decide el perfil cuando no basta.
// Baja si, ya con la resolución mínima, sigue faltando tiempo. Sube solo con margen medido en la GPU, y si el ascenso no se
// sostiene tarda cada vez más en repetirlo: no oscila. Módulo puro, con pruebas.
export function crearAutomatico({lento=24,ventana=90,margen=5.5,espera=20000}={}){
 let v=[],malas=0,desde=null,subir=espera,ascenso=-1e9,ultimo=-1e9
 return {
  medir(ahora,dt,seguido,{escala=1,minima=.62,gpu=null,nivel=1,tope=2,objetivo=16.67}={}){
   const f=objetivo/16.67
   if(!seguido||dt>500||dt<=0){v=[];return 0}
   v.push(dt);if(v.length<ventana)return 0
   const m=v.sort((a,b)=>a-b)[ventana>>1];v=[]
   if(m>lento*f&&escala<=minima+.01&&ahora-ultimo>3000){
    desde=null
    if(++malas<2||nivel<=0)return 0
    if(ahora-ascenso<30000)subir=Math.min(subir*3,3600000)
    malas=0;ultimo=ahora;return -1
   }
   if(m<=lento*f)malas=0
   if(gpu!==null&&gpu<margen*Math.min(1,f)&&escala===1&&m<17.6*f&&nivel<tope){desde??=ahora;if(ahora-desde>subir){desde=null;ultimo=ascenso=ahora;return 1}}
   else desde=null
   return 0
  }
 }
}

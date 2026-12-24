// Gobernador de calidad con histéresis: baja rápido, sube despacio y no oscila.
export function governor({niveles=4,inicial=niveles-1,objetivo=1000/60,ventana=90,esperaSubida=6}={}){
 let nivel=inicial,m=[],buenas=0,penal=1
 return {get nivel(){return nivel},muestra(dt){
  if(dt>250)return nivel            // pestaña oculta o carga puntual: se descarta
  m.push(dt);if(m.length<ventana)return nivel
  const s=m.sort((a,b)=>a-b),p50=s[s.length>>1],p90=s[Math.floor(s.length*.9)];m=[]
  if(p90>objetivo*1.35&&nivel>0){nivel--;buenas=0;penal=Math.min(penal*2,8)}
  else if(p50<objetivo*1.05&&p90<objetivo*1.15){if(++buenas>=esperaSubida*penal&&nivel<niveles-1){nivel++;buenas=0}}
  else buenas=0
  return nivel}}
}
if(process.argv[1]===import.meta.filename){
 const g=governor(),run=(dt,n)=>{for(let i=0;i<n;i++)g.muestra(dt)}
 run(40,90*3);if(g.nivel!==0)throw Error('no baja')
 run(16,90*5);if(g.nivel!==0)throw Error('sube demasiado pronto')
 run(16,90*200);if(g.nivel!==3)throw Error('no recupera');console.log('OK baja en 3 ventanas y recupera con espera')
}

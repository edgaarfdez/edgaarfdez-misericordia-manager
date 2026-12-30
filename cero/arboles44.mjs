// Avenida de Cervantes: dos hileras de magnolios a los lados del carril de adoquín (Street View, ago 2026; ortofoto PNOA).
// El inventario OSM los situaba en una sola hilera sobre el eje de la calle: se llevan a su alcorque y se añade la hilera oeste.
export const EJE_CERVANTES=[[56.4,558.2],[55.6,566],[55,576],[54.8,584],[55,592],[55.6,602.5],[56.6,611],[57.9,619],[59.4,627],[62,641],[64,652.5],[66.3,663.5],[69.9,675],[74.2,687],[78.2,698.5],[82,709.5],[84.7,718]]
const pareja=(x,z)=>{
 if(!(x>58&&x<86&&z>628&&z<713))return
 let m=9,r;for(let i=1;i<EJE_CERVANTES.length;i++){const [a,b]=EJE_CERVANTES[i-1],[c,d]=EJE_CERVANTES[i],L=Math.hypot(c-a,d-b),t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/L/L)),u=a+(c-a)*t,v=b+(d-b)*t,q=Math.hypot(x-u,z-v);if(q<m){m=q;r=[u,v,(d-b)/L,-(c-a)/L]}}
 return m<3.2&&[1,-1].map(s=>[+(r[0]+r[2]*2.6*s).toFixed(2),+(r[1]+r[3]*2.6*s).toFixed(2)])
}
/** Lista de árboles con la doble hilera; conserva el resto tal cual. */
export const arboles44=l=>l.flatMap(t=>pareja(t[0],t[1])||[t])
export const ALCORQUES44=l=>l.flatMap(t=>pareja(t[0],t[1])||[])

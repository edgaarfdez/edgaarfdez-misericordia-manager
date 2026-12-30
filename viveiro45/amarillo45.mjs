// Bordillos pintados de amarillo (0.45): los dos lados de la avenida de Ramón Canosa ante el supermercado y la esquina de la estación, cortados en los pasos
// de peatones y en los accesos (Street View, jun y ago 2026, solo consulta). Devuelve un tono desgastado, o null si ese tramo no va pintado.
const L=[[[212.8,547.3],[235,543.6],[255.1,540.6],[278.4,536.7]],[[284.4,535.6],[313.9,530.9]],[[216.3,557.1],[226.4,553.2],[243.7,550.7],[265.1,547.6]],[[270.5,546.6],[312.2,539.6]],[[168.1,533.1],[150.5,539.2]],[[180.2,536.2],[181.0,541.3]]]
const PASOS=[[244.4,541.8],[246.2,550.4]],TONO=[0xc99a2c,0xbf922f,0xd0a23a,0xb08a3c]
const d2=(x,z,[a,b],[c,d])=>{const u=c-a,w=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*w)/(u*u+w*w)));return Math.hypot(x-a-u*t,z-b-w*t)}
export function amarillo45(x,z){
 if(x<149||x>315||z<529||z>558)return null
 if(PASOS.some(([a,b])=>Math.hypot(x-a,z-b)<2.6)||!L.some(p=>p.slice(1).some((q,i)=>d2(x,z,p[i],q)<.7)))return null
 const h=Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1;return h<.09?null:TONO[Math.floor(h*97)%4]
}

// La geometría estática se crea una vez. Cambiar de backend requiere recargar el HTML.
// Mantener la canalización física para todas las GPU y los demás perfiles.
export let economico=false
export function seleccionarCPU(nombre,q){
 const software=/swiftshader|llvmpipe|softpipe|software rasterizer/i.test(nombre)
 economico=software&&q==='minimal'
 return software
}

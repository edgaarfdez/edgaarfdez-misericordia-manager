import fs from 'node:fs'
import productos from './productos.json' with {type:'json'}

// HTML autónomo. Los bloques inertes no crean imágenes ni decodifican WebP al arrancar.
export function interfaz(html){
  const webp=f=>'data:image/webp;base64,'+fs.readFileSync(f).toString('base64')
  const css=fs.readFileSync('interfaz/estilo.css','utf8').replace('@portada',webp('interfaz/portada.webp'))
  const arte=[...productos,{id:'bolsa',imagen:'interfaz/arte/bolsa.webp'}]
    .map(p=>'<script type="text/plain" id="arte-'+p.id+'">'+webp(p.imagen)+'</script>').join('')
  return html.replace('</head>',()=>'<style>'+css+'</style></head>').replace('<!--bloques-->',()=>arte+'<!--bloques-->')
}

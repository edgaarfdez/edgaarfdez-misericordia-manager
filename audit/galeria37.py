from pathlib import Path
import base64,sys
def imagen(k):
 f=Path('audit/'+k+'.jpg')
 if not f.exists():return '<p>Sin captura disponible</p>'
 return '<img loading="lazy" alt="'+k+'" src="data:image/jpeg;base64,'+base64.b64encode(f.read_bytes()).decode()+'">'
out="""<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Viveiro · Comparativa de 0.37.0 α1</title>
<style>body{background:#161217;color:#f5ebdb;font:16px/1.5 system-ui;max-width:1520px;margin:auto;padding:3vw}small,figcaption{color:#e2bf8c;letter-spacing:.09em}h1,h2{font:normal clamp(30px,4vw,55px) Georgia;margin:18px 0}h2{font-size:28px}article{display:grid;grid-template-columns:1fr 1fr;gap:14px}figure{margin:0}img{width:100%;max-height:80vh;object-fit:contain;display:block;margin:10px 0;background:#100e10}section{border-top:1px solid #765543;padding:12px 0 25px}p{max-width:85ch}nav{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:25px}a{color:#ffeac4;text-decoration:none;padding:7px 12px;border-radius:4px;background:#662338}button{background:#e2bf8c;color:#271723;border:0;border-radius:5px;font:inherit;padding:7px 12px;margin:5px 0}dialog{border:none;background:#171016;max-width:94vw}dialog img{max-height:84vh}dialog::backdrop{background:#000c}@media(max-width:720px){article{grid-template-columns:1fr}}</style>
<small>MISERICORDIA MANAGER　/　VIVEIRO　/　23.12.2026</small><h1>La Cofradía cobra vida</h1>
<p>Capturas reales de Chromium con SwiftShader. Pulsa una imagen para ampliarla. Las cámaras urbanas usan los mismos destinos, perfil bajo y fotogramas controlados a 880 × 560. El estado de la luz, los agentes y las cargas asíncronas puede variar. Las vistas de lluvia y noche se tomaron durante la transición.</p>
<nav><a href="#menu">Menú</a><a href="#puente">Puente</a><a href="#plaza">Casco histórico</a><a href="#muelle">Movilidad</a><a href="#interior">Interior</a><a href="#centro">Gestión</a></nav>"""
for k,t in [('menu','Menú principal'),('capilla','Capilla y controles'),('puente','Ponte da Misericordia'),('carlos','Puerta de Carlos V'),('plaza','Praza Maior'),('calle','Escalinata del casco histórico'),('jardines','Jardines de Noriega Varela'),('ria','Ría de Viveiro'),('muelle','Aparcamiento del muelle'),('estacion','Estación de autobuses'),('altar','Altar y patrimonio existente'),('noche','Cambio de hora'),('lluvia','Cambio de tiempo'),('interior','Apertura de la capilla · perfil de desarrollo')]:
 a,b=('base0','nueva0') if k=='interior' else ('previa-'+k,'alpha-'+k)
 if not any(Path('audit/'+q+'.jpg').exists() for q in (a,b)):continue
 out+=f'<section id="{k}"><h2>{t}</h2><article><figure><figcaption>0.36.12</figcaption>{imagen(a)}</figure><figure><figcaption>0.37.0 · ALFA</figcaption>{imagen(b)}</figure></article></section>'
out+='<section id="centro"><h2>Centro de gestión</h2><p>Recorrido de desarrollo a 1152 × 768 y prueba de diseño a 390 × 844. La simulación utiliza nombres ficticios. El perfil móvil es una emulación de ventana.</p><article>'
for k,t in [('centro37','Resumen'),('registro37','Registro'),('citas37','Agenda'),('cuentas37','Tesorería'),('movil37','Vista estrecha'),('menu37','Menú de escritorio')]:
 out+='<figure><figcaption>'+t+'</figcaption>'+imagen(k)+'</figure>'
out+='''</article></section><dialog><button onclick="this.parentNode.close()">Cerrar</button><img alt="Ampliación"></dialog><script>const d=document.querySelector('dialog');document.querySelectorAll('figure img').forEach(im=>{im.tabIndex=0;im.onclick=()=>{d.querySelector('img').src=im.src;d.showModal()};im.onkeydown=e=>{if(e.key==='Enter')im.click()}})</script></html>'''
Path(sys.argv[1]).write_text(out)

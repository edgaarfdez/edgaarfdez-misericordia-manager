"""Reúne Misericordia-0250.zip con el juego, los editables, las comparativas y las pruebas de la 0.25.0."""
import zipfile
FILES=['Misericordia-0.25.0.html','Patrimonio-Viveiro-0250.blend','Patrimonio-Viveiro-0250.glb','LEEME-0250.md','Pruebas-0.25.0.txt',
 'Comparativa-Concepcionistas-0250.jpg','Comparativa-Gruta-Lourdes-0250.jpg','Comparativa-Parque-Misericordia-0250.jpg','Comparativa-Urbano-0250.jpg','Comparativa-Noriega-Varela-0250.jpg',
 'Capturas-Claustros-0250.jpg','FUENTES.md','THREE-LICENSE.txt','LUCIDE-LICENSE.txt']
with zipfile.ZipFile('Misericordia-0250.zip','w',zipfile.ZIP_DEFLATED) as z:
 for f in FILES: z.write(f)
print('Misericordia-0250.zip')

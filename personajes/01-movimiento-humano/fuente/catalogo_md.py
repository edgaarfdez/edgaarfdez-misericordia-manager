# Escribe docs/CATALOGO.md a partir de animaciones/catalogo.json. python catalogo_md.py
import json, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); C = json.load(open(f"{R}/animaciones/catalogo.json"))["clips"]; o = ["# Catálogo de clips", "", "Duración, velocidad y zancada del cuerpo `hombre`; las de los demás están en `animaciones/catalogo.json`. Se genera con `fuente/catalogo_md.py`.", "", "- **Ciclo**: se repite sin salto. **Una vez**: se detiene en el último fotograma.", "- **Raíz**: el clip lleva el desplazamiento en el hueso `Root`; el resto se mueve a la velocidad indicada.", ""]
for f, t in (("desplazamiento", "Desplazamiento"), ("vida", "Vida cotidiana"), ("social", "Interacciones sociales"), ("religiosa", "Vida religiosa y procesional")):
    L = [(n, d) for n, d in C.items() if d["familia"] == f]; o += [f"## {t} ({len(L)})", "", "| Clip | Qué hace | Tipo | s | m/s | Útil |", "|---|---|---|---|---|---|"]
    for n, d in L:
        h = d["tallas"]["hombre"]; v = h.get("velocidad_m_s"); o.append(f"| `{n}` | {d['descripcion']} | {'ciclo' if d['ciclo'] else 'una vez'}{', raíz' if d['raiz'] else ''} | {str(round(h['duracion_s'], 2)).replace('.', ',')} | {str(round(v, 2)).replace('.', ',') if v else '—'} | {d.get('util', '—')} |")
    o.append("")
open(f"{R}/docs/CATALOGO.md", "w").write("\n".join(o)); print(len(C), "clips")

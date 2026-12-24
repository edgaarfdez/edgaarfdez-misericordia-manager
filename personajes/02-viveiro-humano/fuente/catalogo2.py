# Catálogo unificado (biblioteca 1.0 + 2.0) y docs/CATALOGO.md. python catalogo2.py
import json, os, re, collections
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."); V = os.path.join(A, "..", "01-movimiento-humano"); viejo = json.load(open(f"{V}/animaciones/catalogo.json")); D = json.load(open(f"{A}/animaciones/_crudo.json"))
PR = dict(desplazamiento=1, movimiento=1, posturas=0, gestos=2, social=2, vida=3, cotidiano=3, transporte=3, deporte=4, religiosa=3, culto=3); CODE = dict(desplazamiento="DES", vida="VID", social="SOC", religiosa="REL", movimiento="MOV", posturas="POS", gestos="GES", cotidiano="COT", transporte="TRA", deporte="DEP", culto="CUL")
CMU = dict(texto="CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), creada con financiación de NSF EIA-0196217", licencia="Uso libre, también en productos; no se pueden revender los datos por sí solos", coste="0 €")
PROPIO = dict(texto="Autoría propia para Misericordia Manager", licencia="Del proyecto", coste="0 €"); MIXTO = dict(CMU, texto="Autoría propia sobre captura " + CMU["texto"])
# margen de cada medida: por encima, el clip queda «con reserva» y se dice cuál
LIM = dict(desliza_mm_s=(50, "pies: deslizan {:.0f} mm/s"), hunde_mm=(25, "pies: entran {:.0f} mm en el suelo"), rodilla_max=(150, "rodilla: {:.0f}°"), codo_max=(150, "codo: {:.0f}°"), rodilla_inversa_mm=(15, "rodilla: se sale {:.0f} mm de su plano"), cierre_grados=(4.5, "ciclo: cierra con {:.1f}° de diferencia"))
PREVISTO = {("bajar_bordillo", "hunde_mm"), ("andar_irregular", "hunde_mm"), ("salto_aire", "hunde_mm")}      # el clip baja o pisa desnivel a propósito
CON = dict(asiento="caderas en asiento", borde_z="antebrazos o manos en un borde", barandilla_z="manos en barandilla", pared_lateral="hombro en pared", pasamanos="mano en pasamanos", manillar="manos en manillar", contacto_manos_z="manos en apoyo", palanca="mano en palanca", pomo="mano en pomo", balon="balón", bici="sillín, manillar y pedales", contacto="contacto con otra persona u objeto")
C, cont = {}, collections.Counter()
def tronco(n): return re.sub(r"_(b|c|d|e|f|izq|der|rapido|fuerte|largo|corto|sentado|sentada)$", "", n)
def alta(n, f, b):
    cont[f] += 1; C[n] = dict(id=f"MM-ANI-{CODE[f]}-{cont[f]:03d}", **b, prioridad=PR[f], esqueleto="mm-40"); return C[n]
for n, d in viejo["clips"].items():
    c = alta(n, f := d["familia"], d); base = d.get("captura_base", ""); c.update(biblioteca="1.0", procedencia=MIXTO if base else PROPIO, validacion=dict(estado="validado en 1.0", ver="../01-movimiento-humano/docs/ART_KNOWN_ISSUES.md"))
    p = ["pies en el suelo"] + [CON[k] for k in CON if d.get(k) not in (None, "")]; c["contactos"] = p
FU = collections.defaultdict(dict)
for t, X in D["medidas"].items():
    for n, m in X.items(): FU[n][t] = m
for n, r in D["reg"].items():
    por = {t: D["fichas"][t][n] for t in D["fichas"] if n in D["fichas"][t]}; F = next(iter(por.values())); com = {k: F[k] for k in F if k in CON or k in ("golpes_s", "eventos", "asiento", "util", "raiz", "enlaza")}
    fu = [m.get("fuente", "") for m in FU[n].values()][0]; c = alta(n, r["cat"], dict(familia=r["cat"], descripcion=r["desc"], ciclo=r["ciclo"], raiz=bool(F.get("raiz") or r.get("raiz")), **({"captura_base": fu} if fu else {})))
    for k, v in com.items():
        if k != "raiz": c[k] = v
    for k in ("util", "asiento", "enlaza", "sin_contrastar"):
        if r.get(k): c[k] = r[k]
    c.update(biblioteca="2.0", tallas=por, procedencia=MIXTO if fu else PROPIO, contactos=["pies en el suelo"] + [CON[k] for k in CON if c.get(k) not in (None, "")])
    fallos = []
    for k, (l, txt) in LIM.items():
        if (n, k) in PREVISTO: continue
        mal = {t: m[k] for t, m in FU[n].items() if m.get(k, 0) > l and not (k == "cierre_grados" and not r["ciclo"])}
        if mal: fallos.append(txt.format(max(mal.values())) + ("" if len(mal) == len(FU[n]) else " en " + ", ".join(mal)))
    c["validacion"] = dict(estado="sin contrastar con la Cofradía" if r.get("sin_contrastar") else "con reserva" if fallos else "medido", **({"fuera_de_margen": fallos} if fallos else {}))
g = collections.defaultdict(list)
for n in C: g[tronco(n)].append(n)
for L in g.values():
    if len(L) > 1:
        for n in L: C[n]["variantes"] = [x for x in L if x != n]
json.dump(dict(version="2.0", fps=30, unidades=viejo["unidades"], esqueletos={"mm-40": "personajes/01-movimiento-humano/docs/ESQUELETO.md"}, clips=C), open(f"{A}/animaciones/catalogo.json", "w"), ensure_ascii=False, separators=(",", ":"))
T = dict(desplazamiento="Desplazamiento (1.0)", vida="Vida cotidiana (1.0)", social="Interacciones sociales (1.0)", religiosa="Vida religiosa y procesional (1.0)", movimiento="Movimiento", posturas="Posturas", gestos="Gestos y trato", cotidiano="Vida cotidiana", transporte="Transporte", deporte="Deporte y ocio", culto="Culto y procesión"); es = lambda x: str(x).replace(".", ",")
o = [f"# Inventario de animaciones ({len(C)})", "", "Se genera con `fuente/catalogo2.py`; los datos completos, talla a talla, están en `animaciones/catalogo.json`. Duración y velocidad son las del cuerpo `hombre` (o la primera talla que lo tiene).", "", "**Estado.** *medido*: dentro de los márgenes de `catalogo2.py` en todas las tallas. *con reserva*: se puede usar, pero una medida se sale y se dice cuál. *sin contrastar*: gesto de la Cofradía hecho sin referencia comprobada; no es la forma real hasta que Edgar lo confirme. *1.0*: viene de la biblioteca anterior, con sus propias pruebas.", ""]
for f in T:
    L = [(n, d) for n, d in C.items() if d["familia"] == f]; o += [f"## {T[f]} ({len(L)})", "", "| Id | Clip | Qué hace | Tipo | s | m/s | Estado |", "|---|---|---|---|---|---|---|"]
    for n, d in L:
        h = d["tallas"].get("hombre") or next(iter(d["tallas"].values())); v = h.get("velocidad_m_s"); q = d["validacion"]; e = "1.0" if d["biblioteca"] == "1.0" else q["estado"].replace(" con la Cofradía", "") + ("" if not q.get("fuera_de_margen") else ": " + "; ".join(q["fuera_de_margen"]))
        o.append(f"| {d['id'][7:]} | `{n}` | {d['descripcion']} | {'ciclo' if d['ciclo'] else 'una vez'}{', raíz' if d.get('raiz') else ''} | {es(round(h['duracion_s'], 1))} | {es(round(v, 2)) if v else '—'} | {es(e)} |")
    o.append("")
os.makedirs(f"{A}/docs", exist_ok=True); open(f"{A}/docs/CATALOGO.md", "w").write("\n".join(o))
print(len(C), collections.Counter(d["validacion"]["estado"] for d in C.values())); [print(n, d["validacion"]["fuera_de_margen"]) for n, d in C.items() if d["validacion"].get("fuera_de_margen")]

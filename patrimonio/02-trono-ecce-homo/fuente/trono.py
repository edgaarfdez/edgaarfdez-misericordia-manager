"""Montaje completo del trono. QL (lib) fija el nivel: 0 maestro, 1-3 niveles de juego."""
import math, numpy as np, bpy
import lib as L
from mats import materiales
import canasto, moldu, enseres as E
from canasto import SF, SL, CY
LL, FY = 4.18, .30      # FY: retranqueo de los fanales
GRIS_AZ, GRANATE = ((.34, .56, .50), (.42, .62, .56), (.60, .54, .34)), ((.42, .16, .13), (.58, .42, .22), (.24, .34, .28))
def angeles(M, r):
    T, I = L.coll("Angeles", r), L.coll("Incensarios", r); d = .130; R = []
    # frontal y trasera: dos ángeles simétricos con el brazo tendido hacia la esquina (la trasera se deduce por simetría)
    for nm, sy in (("Frontal", None), ("Trasero", -1)):
        for lado, sx in (("Izq", 1), ("Der", -1)): R.append((f"Angel_{nm}_{lado}", "A", SF, .560, .322, d, sx, sy, (sx < 0) ^ (sy == -1), (.15, .10, .075), GRIS_AZ, (.96, .80, .48) if sx > 0 else (.80, .36, .24)))
    # costados: cuatro por lado, a ambos lados de la cartela central y junto a las esquinas
    for lado, sx in (("Izq", 1), ("Der", -1)):
        for k, (u, sy, p) in enumerate(((1.50, None, "A"), (.38, None, "B"), (.38, -1, "A"), (1.50, -1, "B"))):
            hacia = 1 if (k in (1, 3)) else -1; q = (sx > 0) ^ (sy == -1)
            R.append((f"Angel_Lateral_{lado}_{k+1}", p, SL, u, .318, d - .01, sx, sy, None, (.24, .16, .12), GRANATE, (.80, .70, .40)))
    for nm, p, S, u, z, dd, sx, sy, esp, pe, al, pa in R:
        if esp is None: ext = u > 1; esp = not ((sx > 0) ^ (sy == -1) ^ ext) if True else 0
        o, m = E.angel(M, T, nm, p, S, u, z, dd, sx, sy, esp, pe, al, pa); o["autor"] = "José Sanjuán, 1965-1970"; E.incensario(M, I, nm.replace("Angel", "Incensario"), m + np.array([0, 0, -.006]), .15)
def anclajes(r):
    T = L.coll("Anclajes", r); v = lambda n, l, rz=0, **k: E.vacio("ANCLA_" + n, l, rz, T, **k)
    v("Imagen_Ecce_Homo", (.0, 1.45, E.ZT), uso="Imagen titular del otro equipo: eje de la columna baja en la que se apoya"); v("Origen_Trono", (0, 0, 0)); v("Llamador", (.325, .125, .002))
    for i, (n, x, y) in enumerate((("Del_Izq", .885, FY), ("Del_Der", -.885, FY), ("Tras_Izq", .885, LL - FY), ("Tras_Der", -.885, LL - FY))): v("Fanal_" + n, (x, y, .666)); v("Luz_Fanal_" + n, (x, y, .666 + .214 + .30), tipo="punto", kelvin=1900, lumen=35, radio_m=.012)
    for n, s in (("Izquierdo", 1), ("Derecho", -1)):
        v("Candelabro_" + n, (s * .865, CY, .798), 90 * s)
        for i, (a, o, z) in enumerate(E.LUCES): v(f"Luz_Candelabro_{n}_{i+1}", (s * (.865 + o), CY + a * s, .798 + z + .035), tipo="punto", kelvin=2000, lumen=15, radio_m=.008)
    for n, l in (("Flores_Frontal", (0, .40, .84)), ("Flores_Trasera", (0, LL - .40, .84)), ("Columna_Mayor", (.44, 2.28, E.ZT)), ("Columna_Rota", (-.46, 3.20, E.ZT))): v(n, l)
    # 4 filas de 18-17-18-17 portadores = 70 (dato del responsable: 4 filas de 17 o 18). Separacion repartida a lo largo del trono: estimacion.
    for i, (x, n) in enumerate(zip((-1.135, -.36, .36, 1.135), (18, 17, 18, 17))):
        for j, y in enumerate(np.linspace(-.62, LL + .62, n)): v(f"Portador_V{i+1}_{j+1:02d}", (x, y, E.VZ0), uso="hombro del portador, bajo el varal; posicion en la fila estimada")
def construir(flores=True):
    M = materiales(); r = L.coll("Trono_Ecce_Homo"); canasto.construir(M, r); moldu.construir_moldu(M, r); T = L.coll("Cartelas", r)
    for n, (S, sx, sy, tx, es) in E.CARTELAS.items(): E.lamina(M, T, n, S, sx, sy, tx, es)
    angeles(M, r); T = L.coll("Tablero_y_Cajas", r); E.tablero(M, T); T = L.coll("Columnas", r); E.columna(M, T, "Columna_Mayor", (.44, 2.28, E.ZT), 2.15, .270, .185); E.columna(M, T, "Columna_Rota", (-.46, 3.20, E.ZT), 1.08, .225, .212, True, 0)
    T = L.coll("Iluminacion", r)
    for n, x, y in (("Del_Izq", .885, FY), ("Del_Der", -.885, FY), ("Tras_Izq", .885, LL - FY), ("Tras_Der", -.885, LL - FY)): E.fanal(M, T, "Fanal_" + n, (x, y, .666))
    E.candelabro(M, T, "Candelabro_Izquierdo", (.865, CY, .798), 90); E.candelabro(M, T, "Candelabro_Derecho", (-.865, CY, .798), -90)
    if flores: E.exorno(M, L.coll("Flores", r))
    E.andas(M, L.coll("Andas", r)); E.llamador(M, L.coll("Accesorios", r)); anclajes(r); return M, r

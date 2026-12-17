# Bancos v2: respaldo con calados de arco de medio punto (fotos), patas en tijera.
def pew(name, L, mat):
    bm = bmesh.new()
    B(bm, (0, 0, 0.45), (L, 0.38, 0.045)); B(bm, (0, -0.2, 0.94), (L, 0.08, 0.05)); B(bm, (0, -0.2, 0.55), (L, 0.04, 0.05))
    n = int(L / 0.14)
    for i in range(n + 1):
        x = -L / 2 + i * L / n
        B(bm, (x, -0.2, 0.73), (0.04, 0.03, 0.36))
        if i < n:
            xm = x + L / n / 2; w = L / n - 0.04
            T(bm, (xm, -0.2, 0.84), w / 2, 0.012, s=(1, 1, 1), seg=10, arc=pi, rx=pi / 2)    # arco del calado
            B(bm, (xm, -0.2, 0.9), (w, 0.03, 0.04))
    for s in (-1, 1):
        B(bm, (s * (L / 2 - 0.02), -0.05, 0.48), (0.05, 0.08, 0.96), rx=-0.12)
        B(bm, (s * (L / 2 - 0.02), 0.15, 0.22), (0.05, 0.06, 0.44))
        B(bm, (s * (L / 2 - 0.02), 0.05, 0.23), (0.04, 0.05, 0.5), rx=0.75)
        B(bm, (s * (L / 2 - 0.02), 0.05, 0.23), (0.04, 0.05, 0.5), rx=-0.75)
        B(bm, (s * (L / 2 - 0.02), 0.0, 0.03), (0.06, 0.4, 0.06))
    return mk(name, bm, mat, "INT_Bancos", uv=0.6)
pl = pew("banco_izq_00", 3.0, PEW_R); pr = pew("banco_der_00", 3.0, WOOD)
for i in range(10):
    y = 2.35 - i * 0.95
    if i == 0: pl.location = (-2.22, y, 0); pr.location = (2.22, y, 0); continue
    inst(pl, f"banco_izq_{i:02d}", (-2.22, y, 0)); inst(pr, f"banco_der_{i:02d}", (2.22, y, 0))

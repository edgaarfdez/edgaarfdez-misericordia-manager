# Reducciones de los escudos para los LOD.
import cv2, os
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "texturas")
for n in ("escudo_dorado", "escudo_rojo", "medalla"):
    for k in ("col", "nrm", "orm"):
        a = cv2.imread(f"{T}/{n}_{k}.png", -1)
        for s, h in (("0", 1024), ("1", 512), ("2", 128)): cv2.imwrite(f"{T}/{n}_{k}{s}.png", cv2.resize(a, (int(round(a.shape[1] * h / a.shape[0] / 4) * 4), h), interpolation=cv2.INTER_AREA))

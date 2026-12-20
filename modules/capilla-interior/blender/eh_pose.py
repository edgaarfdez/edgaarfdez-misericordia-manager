# Postura del Santísimo Ecce-Homo de la Misericordia (talla anónima del s. XVII).
# Documentada en las fotografías de la Cofradía (María Simón, 2026) y en las fotoesferas de la
# capilla (2018): Cristo sentado sobre una peña, el torso inclinado hacia delante y hacia su
# izquierda, los dos antebrazos cruzados y apoyados sobre una columna truncada de mármol negro
# veteado (el derecho encima), las muñecas atadas con un cordón dorado, la cabeza erguida y la
# mirada al frente.
import math

from mathutils import Vector

import mh

# Medidas relativas a la articulación de la cadera (origen de MakeHuman), en metros.
SEAT = dict(
    knee_R=Vector((-0.13, -0.44, -0.02)),
    foot_R=Vector((-0.17, -0.50, -0.50)),
    knee_L=Vector((0.30, -0.34, -0.05)),
    foot_L=Vector((0.40, -0.26, -0.52)),
)
COLUMN = dict(center=Vector((0.18, -0.35)), radius=0.14, top=0.29)  # top: z relativa a la cadera


def hip_center(A):
    return (mh.head_of(A, "upperleg01.L") + mh.head_of(A, "upperleg01.R")) / 2


def pose(arm):
    A = arm
    up, fwd, right = Vector((0, 0, 1)), Vector((0, -1, 0)), Vector((1, 0, 0))
    H = (mh.head_of(A, "upperleg01.L") + mh.head_of(A, "upperleg01.R")) / 2
    # --- piernas: sentado ---
    for s in ("R", "L"):
        mh.ik2(A, f"upperleg01.{s}", f"lowerleg01.{s}", H + SEAT[f"foot_{s}"],
               H + SEAT[f"knee_{s}"] * 1.8 + Vector((0, 0, 0.1)),
               upper2=f"upperleg02.{s}", lower2=f"lowerleg02.{s}")
        mh.aim(A, f"foot.{s}", Vector((0.08 if s == "L" else -0.08, -1, -0.35)))
    # --- tronco: inclinado hacia delante y hacia la columna (su izquierda, +X) ---
    mh.rotate(A, "spine05", right, 14)
    mh.rotate(A, "spine04", right, 10)
    mh.rotate(A, "spine03", right, 9)
    mh.rotate(A, "spine02", right, 6)
    mh.rotate(A, "spine04", fwd, -4)   # inclinación lateral hacia +X
    mh.rotate(A, "spine02", fwd, -4)
    mh.rotate(A, "spine03", up, 7)     # leve giro de hombros hacia la columna
    # cuello y cabeza: compensan la inclinación para mirar al frente; leve ladeo a su derecha
    mh.rotate(A, "neck01", right, -16)
    mh.rotate(A, "neck02", right, -12)
    mh.rotate(A, "head", right, -8)
    mh.rotate(A, "neck02", fwd, 5)
    mh.rotate(A, "head", fwd, 4)
    mh.rotate(A, "head", up, -6)
    # --- brazos sobre la columna ---
    c, top = COLUMN["center"] + H.to_2d(), COLUMN["top"] + H.z
    # muñeca izquierda (debajo): antebrazo izquierdo en diagonal sobre la columna hacia el centro
    wL = Vector((c.x - 0.09, c.y - 0.11, top + 0.035))
    wR = Vector((c.x + 0.03, c.y - 0.135, top + 0.08))
    mh.aim(A, "clavicle.L", mh.bone_dir(A, "clavicle.L") + Vector((0, -0.25, -0.12)))
    mh.aim(A, "clavicle.R", mh.bone_dir(A, "clavicle.R") + Vector((0, -0.3, -0.05)))
    mh.ik2(A, "upperarm01.L", "lowerarm01.L", wL, mh.head_of(A, "upperarm01.L") + Vector((0.9, 0.1, -0.35)),
           upper2="upperarm02.L", lower2="lowerarm02.L")
    mh.ik2(A, "upperarm01.R", "lowerarm01.R", wR, mh.head_of(A, "upperarm01.R") + Vector((-0.5, -0.1, -0.7)),
           upper2="upperarm02.R", lower2="lowerarm02.R")
    # manos: la izquierda cae por delante de la columna; la derecha descansa sobre la muñeca izquierda
    mh.aim(A, "wrist.L", Vector((-0.55, -0.55, -0.62)))
    mh.aim(A, "wrist.R", Vector((0.75, -0.35, -0.55)))
    mh.finger_curl(A, "L", (0, 0.25, 0.32, 0.38, 0.45), thumb=0.25)
    mh.finger_curl(A, "R", (0, 0.35, 0.42, 0.48, 0.55), thumb=0.15)
    # boca entreabierta
    if "jaw" in A.pose.bones:
        mh.rotate(A, "jaw", mh.bone_dir(A, "jaw").cross(up).normalized(), 7)

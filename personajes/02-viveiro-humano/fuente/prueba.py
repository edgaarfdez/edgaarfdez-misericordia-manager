# Láminas de trabajo directas desde Python (sin GLB): malla sencilla por cápsulas, para revisar poses deprisa.
import sys, fnmatch, numpy as np, cv2
from vh import *
def carga():
    import importlib
    for m in ("movimiento", "posturas", "gestos", "cotidiano", "transporte", "deporte", "culto"):
        try: importlib.import_module("clips_" + m)
        except ModuleNotFoundError as e:
            if "clips_" not in str(e): raise

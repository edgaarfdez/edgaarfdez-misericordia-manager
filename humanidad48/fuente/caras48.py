# Gestos de la cara: objetivos de MakeHuman (CC0). Mismos nombres que personajes/02-viveiro-humano/fuente/caras.py
FORMAS = {   # nombre -> [(objetivo de MakeHuman CC0, peso)]
    "parpado_izq": [("eye-left-closure", 1.)], "parpado_der": [("eye-right-closure", 1.)], "ojos_abiertos": [("eye-left-opened-up", 1.), ("eye-right-opened-up", 1.)], "ojos_entornados": [("eye-left-slit", 1.), ("eye-right-slit", 1.)],
    "ceja_izq_sube": [("eyebrows-left-up", 1.)], "ceja_der_sube": [("eyebrows-right-up", 1.)], "cejas_centro_sube": [("eyebrows-left-inner-up", 1.), ("eyebrows-right-inner-up", 1.)], "cejas_bajan": [("eyebrows-left-down", 1.), ("eyebrows-right-down", 1.)],
    "boca_abre": [("mouth-open", 1.)], "sonrisa": [("mouth-corner-puller", 1.)], "boca_triste": [("mouth-depression", 1.)], "labios_aprietan": [("mouth-compression", 1.)], "labios_redondos": [("mouth-pursing", .75), ("mouth-protusion", .45)], "labios_separan": [("mouth-part-later", 1.)], "boca_ancha": [("mouth-retraction", 1.)], "labio_sube": [("mouth-upward-retraction", 1.)],
    "nariz_arruga": [("nose-left-elevation", 1.), ("nose-right-elevation", 1.), ("nose-compression", .5)],
    "mira_izq": [], "mira_der": [], "mira_arriba": [("eye-left-opened-up", .45), ("eye-right-opened-up", .45)], "mira_abajo": [("eye-left-closure", .42), ("eye-right-closure", .42)]}

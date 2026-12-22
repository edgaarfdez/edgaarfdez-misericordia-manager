import os
from lib import material, TEX
t = lambda n: os.path.join(TEX, n) if os.path.exists(os.path.join(TEX, n)) else None
def materiales():
    m = material; O = (1., .98, .95); M = {}
    M["oro"] = m("TR_Oro_Talla", O, .30, 1, t("oro_talla_col.jpg"), t("oro_talla_nrm.jpg"), t("oro_talla_orm.jpg"), True, nk=.5, double=True)
    M["oro_liso"] = m("TR_Oro_Bruñido".replace("ñ", "n"), O, .24, 1, t("oro_liso_col.jpg"), t("oro_liso_nrm.jpg"), t("oro_liso_orm.jpg"), True, nk=.18)
    M["oro_mate"] = m("TR_Oro_Mate", (.90, .72, .38), .46, .9); M["fondo"] = m("TR_Fondo_Calado", (.13, .08, .05), .9, 0, double=True)
    M["laton"] = m("TR_Metal_Dorado", (.97, .80, .42), .16, 1, vcol=True, double=True); M["plata"] = m("TR_Plata", (.86, .86, .85), .22, 1, vcol=True)
    M["bronce"] = m("TR_Bronce_Patinado", (.42, .34, .18), .5, .8, vcol=True, double=True); M["cristal"] = m("TR_Cristal", (.55, .58, .60), .02, 0, alpha=.10, double=True)
    M["cera"] = m("TR_Cera_Roja", (.72, .07, .06), .38, 0, coat=.2); M["llama"] = m("TR_Llama", (1, .75, .4), .5, 0, emit=((1, .50, .16), 22)); M["mecha"] = m("TR_Mecha", (.05, .04, .04), .9, 0)
    M["marmol"] = m("TR_Marmolizado_Columnas", (.10, .12, .13), .30, 0, t("marmol_col.jpg"), None, None, coat=.25); M["tablero"] = m("TR_Marmolizado_Tablero", (.30, .32, .35), .36, 0, t("tablero_col.jpg"), coat=.15)
    M["poli"] = m("TR_Policromia", (1, 1, 1), .30, 0, vcol=True, coat=.45); M["ojo"] = m("TR_Ojos", (1, 1, 1), .08, 0, vcol=True, coat=1); M["estofado"] = m("TR_Estofado", (1, 1, 1), .34, .45, vcol=True, double=True)
    M["varal"] = m("TR_Varal_Negro", (.045, .04, .04), .62, 0); M["cuero"] = m("TR_Varal_Tapizado", (.16, .09, .08), .7, 0); M["hierro"] = m("TR_Herraje", (.35, .35, .36), .4, 1); M["goma"] = m("TR_Goma", (.05, .05, .05), .85, 0)
    M["petalo"] = m("TR_Rosa_Petalo", (1, 1, 1), .62, 0, vcol=True, double=True); M["hoja"] = m("TR_Rosa_Hoja", (1, 1, 1), .5, 0, vcol=True, double=True)
    return M

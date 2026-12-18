"""Operación Viveiro Altimetría · generación de la malla de elevaciones del juego.

Entrada (geo/altimetria/fuentes, recortes de los originales del CNIG/IGN, EPSG:25829, alturas ortométricas):
  1. MDT50CM-ETRS89-H29-0008-7-1-COB3-V1  (PNOA-LiDAR 3.ª cobertura, vuelo 2024, paso 0,5 m)  -> fuente principal
  2. MDT50CM-ETRS89-H29-0008-6-1-COB3-V1  (idem, hoja contigua al oeste)                       -> fuente principal
  3. MDT02-ETRS89-HU29-0008-2-COB2         (2.ª cobertura, 2015-2016, paso 2 m)               -> SOLO validación
     y relleno de celdas sin dato de la fuente principal (se registra en la máscara de fuentes).
Los originales completos no se redistribuyen: se recortan con recortar.py (sha256 en fuentes.json).

Salida:
  altimetria/terreno.bin   rejilla UTM alineada, paso 1 m, int16 en cm, filas de norte a sur,
                           codificada en diferencias por fila y comprimida con zlib.
  altimetria/terreno.json  metadatos (origen, paso, tamaño, Y0, fuentes, estadísticas).
"""
import json, zlib, hashlib, sys, os
import numpy as np, rasterio
from rasterio.enums import Resampling
from rasterio.warp import reproject

AQUI = os.path.dirname(os.path.abspath(__file__))
F = os.path.join(AQUI, 'fuentes')
E0, N1, PASO = 612600.0, 4835835.0, 1.0          # esquina noroeste de la rejilla
W, Hh = 955, 875                                  # 955 m x 875 m (mapa aprobado + 20-27 m de margen)
Y0 = 4.37                                         # y_juego = altitud ortométrica - Y0 (la lámina de agua del juego, y=-4.37, es el nivel medio del mar)
dst_t = rasterio.transform.from_origin(E0, N1, PASO, PASO)


def leer(nombre, metodo):
    p = os.path.join(F, nombre)
    if not os.path.exists(p):
        return None
    with rasterio.open(p) as d:
        out = np.full((Hh, W), np.nan, np.float32)
        src = d.read(1).astype(np.float32)
        nd = d.nodata
        if nd is not None:
            src[src == nd] = np.nan
        reproject(src, out, src_transform=d.transform, src_crs=d.crs, dst_transform=dst_t,
                  dst_crs='EPSG:25829', resampling=metodo, src_nodata=np.nan, dst_nodata=np.nan)
    return out


def main():
    principal = [n for n in ['MDT50CM-ETRS89-H29-0008-7-1-COB3-V1_recorte.tif',
                             'MDT50CM-ETRS89-H29-0008-6-1-COB3-V1_recorte.tif'] if os.path.exists(os.path.join(F, n))]
    z = np.full((Hh, W), np.nan, np.float32)
    fuente = np.zeros((Hh, W), np.uint8)
    for i, n in enumerate(principal):
        a = leer(n, Resampling.average)          # 2x2 celdas de 0,5 m -> 1 m (media: conserva taludes, quita ruido)
        m = np.isnan(z) & ~np.isnan(a)
        z[m] = a[m]; fuente[m] = 1
    mdt02 = leer('MDT02-ETRS89-HU29-0008-2-COB2_recorte.tif', Resampling.bilinear)
    # Control de la clasificación provisional NPC01 del MDT50cm: donde queda más de 1 m por encima del MDT02
    # (2.ª cobertura, clasificación definitiva) hay edificios, copas o vehículos tomados como suelo. Esas
    # celdas (ampliadas 2 m) se sustituyen por el MDT02. Excepción: el tablero del puente, que ambas
    # coberturas clasifican como suelo y coincide (ver LEEME-0280.md).
    from scipy.ndimage import binary_dilation
    d = z - mdt02
    art = binary_dilation(np.nan_to_num(d, nan=0) > 1.0, iterations=2) & ~np.isnan(mdt02)
    z[art] = mdt02[art]; fuente[art] = 4
    m = np.isnan(z) & ~np.isnan(mdt02)
    z[m] = mdt02[m]; fuente[m] = 2
    huecos = np.isnan(z)
    if huecos.any():   # vacíos LiDAR (lámina de agua): vecino válido más próximo, marcado como relleno
        from scipy.ndimage import distance_transform_edt
        _, (iy, ix) = distance_transform_edt(huecos, return_indices=True)
        z[huecos] = z[iy[huecos], ix[huecos]]; fuente[huecos] = 3
    cm = np.round(z * 100).astype(np.int16)
    d = np.diff(cm.astype(np.int32), axis=1, prepend=0).astype(np.int16)  # diferencias por fila
    blob = zlib.compress(d.tobytes(), 9)
    os.makedirs(os.path.join(AQUI, '..', '..', 'altimetria'), exist_ok=True)
    salida = os.path.join(AQUI, '..', '..', 'altimetria')
    open(os.path.join(salida, 'terreno.bin'), 'wb').write(blob)
    np.save(os.path.join(AQUI, 'fuente_mascara.npy'), fuente)
    meta = dict(
        crs='EPSG:25829', vertical='altitud ortométrica (REDNAP, nivel medio del mar en Alicante)',
        origen=[E0, N1], paso=PASO, ancho=W, alto=Hh, unidad='cm', codificacion='int16 diferencias por fila + zlib',
        Y0=Y0, juego='x = .362*dE + .93218*dN ; z = .93218*dE - .362*dN ; dE = E-612721.259 ; dN = N-4835578.943 ; y = altitud - Y0',
        fuentes={n: open(os.path.join(F, n), 'rb').read() and hashlib.sha256(open(os.path.join(F, n), 'rb').read()).hexdigest() for n in os.listdir(F) if n.endswith('.tif')},
        celdas={'mdt50cm': int((fuente == 1).sum()), 'mdt02_relleno': int((fuente == 2).sum()), 'vacio_rellenado': int((fuente == 3).sum()), 'artefacto_npc01_mdt02': int((fuente == 4).sum())},
        min=float(np.nanmin(z)), max=float(np.nanmax(z)), bytes=len(blob),
        licencia='MDT50cm-cob3 2022-2025 CC-BY 4.0 scne.es · MDT02-cob2 2015-2021 CC-BY 4.0 scne.es (derivado: remuestreo a 1 m)')
    json.dump(meta, open(os.path.join(salida, 'terreno.json'), 'w'), ensure_ascii=False, indent=1)
    print(json.dumps({k: meta[k] for k in ['celdas', 'min', 'max', 'bytes']}))


if __name__ == '__main__':
    main()

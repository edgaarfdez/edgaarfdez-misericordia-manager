// Parámetros dimensionales del interior de la Capilla de la Misericordia (Viveiro).
//
// Sistema de coordenadas: el mismo que usa model.js para la capilla en el juego.
//  - Origen: centro de la planta OSM 186001860 (E 612721,26 · N 4835578,94 aprox., EPSG:25829).
//  - Unidades: metros. Eje +Y arriba. Eje +Z hacia la fachada (portadas). Eje -Z hacia el altar.
//  - Mirando al altar (-Z), +X queda a la derecha (lado de la sacristía).
//  - Y = 0 en este módulo es el pavimento de la nave. En el juego el pavimento interior está
//    en Y = 0,30 (cara superior de la caja "floor" de model.js), de ahí ANCHOR.y.
//
// Cada valor indica su procedencia:
//  E = estimado a partir de las panorámicas 360º (fotogrametría angular manual, error típico ±0,3 m)
//  X = extraído del proyecto existente (planta.json / model.js)
//  S = supuesto constructivo razonable sin medición directa (documentado en el informe)
export const ANCHOR = { x: 0, y: 0.3, z: 0, rotationY: 0, scale: 1 }; // X

export const ENVELOPE = {
  // X: planta OSM regularizada (planta.json 186001860): 8,70 × 19,14 m
  xMin: -4.35, xMax: 4.35, zMin: -9.57, zMax: 9.58,
};

export const P = {
  nave: {
    halfWidth: 3.4, // E: anchura interior 6,8 m (cornisas izq./der. y umbral de la puerta de la sacristía)
    zRear: 7.95, // E: cara interior del hastial (vista trasera de la fotoesfera 1 con anchura 6,8 m).
    // El hueco de la portada izquierda queda así 0,6 m rehundido y el muro de la puerta mide ≈1,0 m
    // hasta la fachada de model.js, coherente con el exterior.
    zArch: 4.0, // E: eje del arco fajón intermedio (pilastras con apliques)
    zTriumph: -0.35, // E: cara de la nave del arco triunfal
    pilasterWidth: 0.8, // E
    pilasterProj: 0.25, // E
    plinthH: 0.45, // E: zócalo de granito visible tras los escaños
    corniceTop: 4.5, // E: cornisa (arranque inferior medido a 4,17–4,20 m con cámara a 1,22 m)
    corniceH: 0.32, // E
    vaultRise: 3.05, // E: clave de bóveda ≈ 7,55 m
    lunetteRise: 1.9, // E: clave de los formeros laterales ≈ 6,4 m
    archRise: 2.8, // E: arco fajón rebajado, intradós 0,25 m bajo la bóveda
    archDepth: 0.25,
  },
  triumph: {
    halfOpening: 2.5, // E: luz 5,0 m
    depth: 1.0, // S/E
    impost: 4.5, // E: alineada con la cornisa de la nave
  },
  presb: {
    halfWidth: 2.65, // E
    zFront: -1.35, // = zTriumph - depth
    zBack: -5.3, // E: profundidad ≈ 3,95 m hasta el muro del retablo
    floor: 0.15, // E: un peldaño en la línea de la reja
    altarStep: 0.15, // E: tarima del altar
    impost: 4.3, // E: arranque de la bóveda vaída
    arcosolio: { halfSpan: 1.3, depth: 0.5, spring: 2.2 }, // E
    plafondR: 1.25, // E: plafón pintado circular en la clave (≈2,5 m de diámetro)
  },
  apseWallBack: -6.3, // S: muro testero de 1,0 m
  reja: {
    zFront: -0.3, // E: frente recto contra los pilares del arco triunfal (luz 5,0 m medida)
    halfFront: 2.47, // E: antepechos de pilar a pilar
    gateHalf: 0.65, // E: cancela de dos hojas, 1,3 m
    parapetH: 0.58, // E: sobre el peldaño de 0,15 m (≈0,69 m desde la nave)
    topRail: 2.1, // E: ≈2,25 m desde el pavimento de la nave
    finial: 2.38, // E: ≈2,53 m desde la nave
    barPitch: 0.118, // E: separación entre ejes de balaustres
  },
  coro: {
    floor: 4.25, // E: cielo raso del coro a ≈4,0–4,15 m (vistas trasera y laterales de la fotoesfera 1)
    depth: 1.85, // E: frente del coro (jácena) a z≈6,1
    boxX0: 1.4, // E: cuerpo volado del lado de la sacristía
    boxExtra: 1.65, // E: el cuerpo volado llega a la cara trasera de la pilastra intermedia (z≈4,45)
    rail: 0.92, // S
  },
  windows: [
    { side: -1, z: 1.9, sill: 4.94, h: 1.25, w: 1.2, kind: "rect" }, // E: luneto tramo 1
    { side: -1, z: 6.5, sill: 5.0, h: 1.1, w: 1.05, kind: "rect" }, // E: luneto tramo 2 (sobre el coro)
  ],
  cams: {
    // E: posiciones estimadas de las dos panorámicas (para comparativas)
    pano1: { x: -0.25, y: 1.22, z: 3.0 }, // altura revisada: base de la reja y de los muros a 1,22 m bajo el horizonte
    pano2: { x: -0.17, y: 1.3, z: 1.48 }, // E: cancela de 1,3 m a 1,78 m; base de la reja 1,30 m bajo el horizonte
  },
};

export const STATUS = {
  V: "verificado", // forma y posición visibles con claridad en ambas panorámicas
  E: "estimado", // presente con seguridad; dimensiones o detalles estimados
  P: "pendiente", // presente, pero su forma no puede reconstruirse fielmente: volumen provisional
};

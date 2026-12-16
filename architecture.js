export function elements({ box, col, windowAt }) {
  const iron = 0x303438,
    paint = 0xe6e1d3;
  const rail = (x, y, z, w) => {
    for (let i = 0; i <= Math.ceil(w * 7); i++)
      box(
        x - w / 2 + (w * i) / Math.ceil(w * 7),
        y,
        z,
        0.025,
        0.84,
        0.025,
        iron,
      );
    for (let dy of [-0.35, 0.42]) box(x, y + dy, z, w, 0.045, 0.045, iron);
  };
  return {
    window: windowAt,
    railing: rail,
    grille: rail,
    stone: (x, y, z, w, h, d) => box(x, y, z, w, h, d, "stone"),
    gallery: (x, y, z, n) => {
      for (let j = 0; j < n; j++) windowAt(x + j * 1.14, y, z, 0.96, 1.76);
    },
    balcony: (x, y, z, w) => {
      box(x, y, z, w, 0.14, 0.86, "stone");
      rail(x, y + 0.51, z + 0.42, w);
    },
    shutter: (x, y, z) => {
      for (let j = 0; j < 15; j++)
        box(x, y + j * 0.096, z, 1.06, 0.092, 0.09, paint, 0.0);
    },
    door: (x, y, z) => {
      box(x, y, z, 1.28, 2.52, 0.11, 0x443028);
      for (let dx of [-0.3, 0.3])
        for (let dy of [-0.61, 0.61])
          box(x + dx, y + dy, z + 0.064, 0.52, 1.04, 0.05, 0x634936);
    },
    shop: (x, y, z, w) => {
      box(x, y, z, w, 2.5, 0.18, "glass");
      for (let s of [-1, 0, 1])
        box(x + (s * w) / 2, y, z + 0.12, 0.08, 2.52, 0.09, iron);
    },
    cornice: (x, y, z, w) => {
      for (let i = 0; i < 3; i++)
        box(x, y + i * 0.067, z, w, 0.064, 0.17 + i * 0.085, paint);
    },
    stair: (x, y, z, n) => {
      for (let i = 0; i < n; i++)
        box(x, y + i * 0.156, z - i * 0.32, 1.8, 0.156, 0.32, "stone");
    },
    drain: (x, y, z, h) => col(x, y, z, 0.05, h, 0x646157),
    chimney: (x, y, z) => {
      box(x, y, z, 0.55, 1, 0.52, paint);
      box(x, y + 0.51, z, 0.7, 0.12, 0.68, iron);
    },
    ornament: (x, y, z) => col(x, y, z, 0.12, 0.26, 0xbda381, 0.046),
    tile: (x, y, z, w, d, a) => box(x, y, z, w, 0.12, d, 0x965840, a),
  };
}

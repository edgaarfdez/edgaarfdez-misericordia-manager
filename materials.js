import * as T from "three";
export function finishes(mats, random) {
  const gen = (id, base, rows, count, variation, strength) => {
    let canvas = document.createElement("canvas"),
      relief = document.createElement("canvas");
    const N = 768;
    canvas.width = canvas.height = relief.width = relief.height = N;
    let ctx = canvas.getContext("2d"),
      h = relief.getContext("2d");
    function rect(x, y, w, d, k) {
      let col = base.map((v, i) =>
        Math.round(v + k + (random() - 0.5) * variation * 0.26),
      );
      let gradient = ctx.createLinearGradient(x, y, x + w * 0.25, y + d);
      gradient.addColorStop(0, "rgb(" + col.map((v) => v + 7) + ")");
      gradient.addColorStop(1, "rgb(" + col.map((v) => v - 6) + ")");
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, w, d);
      h.fillStyle = "#787878";
      h.fillRect(x, y, w, d);
      h.fillStyle = "#aaa";
      h.fillRect(x + 1, y + 1, w - 2, d - 2);
    }
    ctx.fillStyle = id === "stone" ? "#998773" : "#544f49";
    ctx.fillRect(0, 0, N, N);
    h.fillStyle = "#333";
    h.fillRect(0, 0, N, N);
    for (let row = 0; row < rows; row++) {
      let a = Array.from(
          { length: count },
          () => 1 + (random() - 0.5) * (id === "stone" ? 0.94 : 0.14),
        ),
        total = a.reduce((n, x) => n + x),
        x = row % 2 ? (-N / count) * 0.45 : 0;
      for (let l of a) {
        let w = (l / total) * N,
          k = (random() - 0.5) * variation;
        rect(x, (row * N) / rows, w - 1, N / rows - 1, k);
        if (x < 0) rect(x + N, (row * N) / rows, w - 1, N / rows - 1, k);
        x += w;
      }
    }
    let pix = ctx.getImageData(0, 0, N, N),
      dep = h.getImageData(0, 0, N, N);
    for (let i = 0; i < N * N; i++) {
      let x = i % N,
        y = (i / N) | 0,
        k =
          (random() - 0.5) * 45 +
          (random() < 0.032 ? -42 : 0) +
          4 * Math.sin(x * 0.14 + Math.cos(y * 0.18)) * Math.sin(y * 0.08) +
          3 * Math.sin(0.05 * x + 0.07 * y);
      for (let j = 0; j < 3; j++) {
        pix.data[i * 4 + j] += k;
        dep.data[i * 4 + j] += k * 0.28;
      }
    }
    ctx.putImageData(pix, 0, 0);
    h.putImageData(dep, 0, 0);
    let map = new T.CanvasTexture(canvas),
      bumpMap = new T.CanvasTexture(relief);
    for (let tex of [map, bumpMap]) {
      tex.wrapS = tex.wrapT = T.RepeatWrapping;
      tex.anisotropy = 4;
    }
    map.colorSpace = T.SRGBColorSpace;
    mats[id] = new T.MeshStandardMaterial({
      map,
      bumpMap,
      bumpScale: strength,
      roughness: 0.89,
    });
  };
  gen("stone", [190, 165, 136], 12, 6, 32, 0.14);
  gen("roof", [49, 55, 62], 23, 16, 16, 0.045);
  mats.roof.roughness=.97;
  gen("walk", [177, 169, 157], 13, 8, 19, 0.08);
  gen("floor", [158, 147, 136], 9, 9, 24, 0.08);
  for (let c of [0xd4a048, 0x966739, 0x9a7747])
    mats[c] = new T.MeshStandardMaterial({
      color: c,
      roughness: 0.39,
      metalness: 0.36,
    });
  mats.glow = new T.MeshStandardMaterial({
    color: 0xffe6bf,
    emissive: 0xffc475,
    emissiveIntensity: 1.55,
  });
  mats.glass = new T.MeshStandardMaterial({
    color: 0x233440,
    roughness: 0.2,
    metalness: 0.24,
  });
}

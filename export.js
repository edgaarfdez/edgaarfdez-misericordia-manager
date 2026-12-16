import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { Scene } from "three";
import { build } from "./model";
const scene = new Scene();
const groups = build(scene);
function save(href, name) {
  const link = document.createElement("a");
  link.download = name;
  link.href = href;
  link.click();
}
const seen = new Set();
for (const root of Object.values(groups))
  for (const item of root.children) {
    let m = item.material;
    if (seen.has(m)) continue;
    seen.add(m);
    for (const key of ["map", "bumpMap"])
      if (m[key]) save(m[key].image.toDataURL(), m.name + "-" + key + ".png");
  }
window.exportOne = async (name, keys) => {
  let sub = new Scene();
  for (let key of keys) {
    let g = groups[key].clone();
    g.visible = true;
    sub.add(g);
  }
  const file = await new GLTFExporter().parseAsync(sub, {
    binary: true,
    onlyVisible: false,
  });
  window.bytes=new Uint8Array(file);return file.byteLength;
};
window.allNames = Object.keys(groups);

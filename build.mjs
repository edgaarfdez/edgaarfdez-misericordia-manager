import {compactar} from './compactar.mjs'
import { build } from "esbuild";
import fs from "node:fs";
let result = await build({
  entryPoints: ["start.js"],
  bundle: true,
  plugins:[compactar],
  write: false,
  minify: true,
  legalComments: "inline",
  target: "es2021",
  loader: { ".bin": "binary" },
});
const read = (p) => fs.readFileSync(p, "utf8");
fs.writeFileSync(
  "Misericordia.html",
  read("template.html")
    .replace(
      "</body>",
      () =>
        "<!--\n" +
        read("node_modules/three/LICENSE") +
        "\n" +
        read("node_modules/lucide/LICENSE") +
        "\n" +
        read("node_modules/fflate/LICENSE") +
        "\n--></body>",
    )
    .replace("/*css*/", () => read("style.css"))
    .replace("/*bundle*/", () =>
      result.outputFiles[0].text.replaceAll("</script", "<\\/script"),
    ),
);

import {compactar} from './compactar.mjs'
import { build } from "esbuild";
import fs from "node:fs";
const locked=JSON.parse(fs.readFileSync('package-lock.json','utf8')).packages
for(const name of Object.keys(locked[''].dependencies)){
  const key='node_modules/'+name
  const v=JSON.parse(fs.readFileSync(key+'/package.json','utf8')).version
  if(v!==locked[key].version)throw Error('Ejecuta npm ci. '+name+' requiere '+locked[key].version+' y se encontró '+v)
  console.log(name,v)
}
const worker=await build({entryPoints:['textura3612.js'],bundle:true,write:false,minify:true,target:'es2021'})
let result = await build({
  entryPoints: ["start.js"],
  bundle: true,
  define:{TEXTURAS_3612:JSON.stringify(worker.outputFiles[0].text)},
  metafile: true,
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

for(const nombre of ['three','lucide','fflate']){
 if(!Object.keys(result.metafile.inputs).some(path=>path.includes('node_modules/'+nombre+'/')))throw Error(nombre+' ausente')
}

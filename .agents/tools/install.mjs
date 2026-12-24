// Instala en Claude Code solo las skills de un perfil. Uso: node tools/install.mjs <categoria|claude|astra|skill,...> [destino]
// Añade "--codex" para imprimir la configuración que desactiva el resto en Codex.
import fs from 'node:fs'
import path from 'node:path'
const raiz=path.resolve(import.meta.dirname,'..'),reg=JSON.parse(fs.readFileSync(path.join(raiz,'../skills-120/SKILLS_REGISTRY.json'))).skills
const codex=process.argv.includes('--codex'),[perfil,destino=path.join(raiz,'../.claude/skills')]=process.argv.slice(2).filter(a=>a!=='--codex')
if(!perfil){console.log('Perfiles:',[...new Set(reg.map(r=>r.category))].join(', '));process.exit(1)}
const q=perfil.split(','),sel=reg.filter(r=>!r.alias&&(q.includes(r.name)||q.includes(r.category)||q.includes(r.agent)))
if(!sel.length){console.error('Ninguna skill para',perfil);process.exit(1)}
if(codex){for(const r of reg.filter(r=>!sel.includes(r)))console.log(`[[skills.config]]\npath = "${path.join(raiz,'skills',r.name,'SKILL.md')}"\nenabled = false\n`)}
else{let n=0,saltadas=[];for(const r of sel){const d=path.join(destino,r.name);if(fs.existsSync(d)){saltadas.push(r.name);continue}fs.cpSync(path.join(raiz,'skills',r.name),d,{recursive:true,filter:s=>!s.includes('node_modules')});n++}
 console.log(`${n} instaladas en ${destino}`+(saltadas.length?`; ya existían (no se sobrescriben): ${saltadas.join(', ')}`:''))}

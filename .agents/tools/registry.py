"""Valida las 120 skills y genera registro, índice, asignaciones y compatibilidad. Uso: python tools/registry.py"""
import json, os, re, sys, ast, hashlib, subprocess, yaml
from catalog import C, O
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S = f'{A}/skills'; OUT = f'{A}/../skills-120'
os.makedirs(OUT, exist_ok=True)
third = {s: (c, a) for c, d in C.items() for a, v in d.items() for s in v.split()}
NOMBRE = {'rendimiento':'Rendimiento','animaciones':'Animaciones','arquitectura':'Arquitectura','patrimonio':'Patrimonio','trafico':'Tráfico','npc':'NPC','vida':'Simulación de vida','fisicas':'Físicas','cartografia':'Cartografía','iluminacion':'Iluminación','calidad':'Control de calidad','integracion':'Integración','interfaz':'Interfaz y motor Godot','audio':'Audio y texto'}
REQ = ['Objetivo y alcance','Cuándo activar','Dependencias','Fuentes oficiales','Licencias','Compatibilidad por agente']
reg, fallos, avisos, hashes = [], [], [], {}
names = sorted(os.listdir(S))
for n in names:
    d = f'{S}/{n}'; txt = open(f'{d}/SKILL.md', encoding='utf-8').read()
    fm = yaml.safe_load(txt.split('---')[1]); body = txt.split('---', 2)[2]
    if fm.get('name') != n: fallos.append(f'{n}: name distinto de la carpeta')
    if not fm.get('description'): fallos.append(f'{n}: sin descripción')
    propia = n.startswith('mm-'); up = os.path.exists(f'{d}/UPSTREAM.md')
    alias = 'Legacy entry point' in txt
    if propia:
        m = fm['metadata']; cat = O.get(n, m['category']); ag = m['agents'].split(','); agente = 'compartida' if len(ag) > 1 else ag[0]
        estado = m['status']; origen = 'proyecto'; lic = 'privada (proyecto)'
        for h in REQ:
            if f'## {h}' not in body: fallos.append(f'{n}: falta sección {h}')
        for grupo, pat in [('procedimiento', r'## (Procedimiento|Ampliación técnica)'), ('ejemplo o regla del proyecto', r'## Ejemplo en Misericordia Manager|## Reglas del proyecto'),
                           ('errores', r'## Errores habituales'), ('validación', r'## (Validación|Criterio de aceptación|Evidencia y aceptación)')]:
            if not re.search(pat, body): fallos.append(f'{n}: falta {grupo}')
        if len(fm['description']) > 500: fallos.append(f'{n}: descripción > 500')
    else:
        if n not in third: fallos.append(f'{n}: sin catalogar'); continue
        cat, agente = third[n]; estado = 'conservada (redirección)' if alias else 'conservada'
        if not up: fallos.append(f'{n}: sin UPSTREAM.md')
        src = re.search(r'github\.com/([\w.-]+/[\w.-]+)/tree/([0-9a-f]+)', open(f'{d}/UPSTREAM.md').read()); origen = f'{src[1]}@{src[2][:10]}' if src else '?'
        lf = [f for f in os.listdir(d) if re.match(r'(UPSTREAM-)?LICENSE', f)]
        if not lf: fallos.append(f'{n}: sin fichero de licencia')
        t = open(f'{d}/{lf[0]}').read() if lf else ''; lic = 'Apache-2.0' if 'Apache License' in t else 'MIT' if 'Permission is hereby granted' in t else 'ver fichero'
        if len(fm['description']) > 500: avisos.append(f'{n}: descripción de {len(fm["description"])} caracteres (Codex puede recortarla)')
    for l in re.findall(r'\]\(([^)#\s]+)\)', body):
        if re.match(r'(\.\./|references/|scripts/)', l) and not os.path.exists(os.path.join(d, l)): avisos.append(f'{n}: enlace roto {l}')
    scripts = []
    for r, _, fs in os.walk(d):
        for f in fs:
            p = os.path.join(r, f); rel = os.path.relpath(p, d)
            try:
                if f.endswith('.py'): ast.parse(open(p, encoding='utf-8').read()); scripts.append(rel)
                elif f.endswith(('.mjs', '.js')):
                    scripts.append(rel); c = subprocess.run(['node', '--check', p], capture_output=True, text=True)
                    if c.returncode: avisos.append(f'{n}: {rel} no pasa node --check')
                elif f.endswith('.json'): json.load(open(p, encoding='utf-8'))
            except Exception as e: fallos.append(f'{n}: {rel}: {str(e)[:80]}')
    h = hashlib.sha256(body.encode()).hexdigest()
    if h in hashes: fallos.append(f'{n}: cuerpo idéntico a {hashes[h]}')
    hashes[h] = n
    reg.append(dict(name=n, category=cat, agent=agente, status=estado, origin=origen, license=lic, alias=alias, scripts=sorted(scripts), description=' '.join(fm['description'].split()), sha256=hashlib.sha256(txt.encode()).hexdigest()))
if len(reg) != 120: fallos.append(f'total {len(reg)} != 120')
json.dump({'version': '2.0.0', 'total': len(reg), 'skills': reg}, open(f'{OUT}/SKILLS_REGISTRY.json', 'w'), ensure_ascii=False, indent=1)
corto = lambda t: (t[:110].rsplit(' ', 1)[0] + '…') if len(t) > 110 else t
order = {r['name']: i for i, r in enumerate(sorted(reg, key=lambda r: (not r['status'].startswith(('conservada', 'actualizada')), r['name'])), 1)}
def w(f, t): open(f'{OUT}/{f}', 'w').write(t)
idx = '# Índice de skills (120)\n\nLeer solo la categoría pertinente. Detalle en `SKILLS_REGISTRY.json`.\n'
for c, nom in NOMBRE.items():
    rs = [r for r in reg if r['category'] == c]
    idx += f'\n## {nom} ({len(rs)})\n' + ''.join(f"- `{r['name']}` [{r['agent']}] — {corto(r['description'])}\n" for r in rs)
w('SKILLS_INDEX.md', idx)
inv = '# Asignación e inventario numerado\n\n| Nº | Skill | Agente | Estado | Categoría |\n|---|---|---|---|---|\n' + ''.join(f"| {order[r['name']]} | `{r['name']}` | {r['agent']} | {r['status']} | {NOMBRE[r['category']]} |\n" for r in sorted(reg, key=lambda r: order[r['name']]))
cnt = {a: sum(r['agent'] == a for r in reg) for a in ('claude', 'astra', 'compartida')}
w('AGENT_ASSIGNMENTS.md', inv + f"\nTotales: Claude {cnt['claude']} · Astra {cnt['astra']} · compartidas {cnt['compartida']}.\n")
w('SKILLS_COMPATIBILITY.md', '''# Compatibilidad Claude / Astra

| Entorno | Dónde lee skills | Estado comprobado |
|---|---|---|
| Este entorno (Claude en la nube) | skills de la cuenta, no `.agents/` | Las `mm-` **no** están instaladas en la cuenta. Formato validado y scripts ejecutados. |
| Claude Code | `.claude/skills/` | No probado en un Claude Code real; `tools/install.mjs` copia allí. |
| Claude Web / Desktop | skills subidas por el usuario | No instalado. |
| Astra (GPT / Codex) | `.agents/skills/` (documentación de Codex) | **No verificado**: no hay acceso a Astra. |

Documentación: https://code.claude.com/docs/en/skills · https://developers.openai.com/codex/skills

## Matriz (formato SKILL.md válido en las 120; la columna indica responsable, no una prueba de activación)

| Skill | Claude | Astra | Licencia | Scripts |
|---|---|---|---|---|
''' + ''.join(f"| `{r['name']}` | {'principal' if r['agent']=='claude' else 'compartida' if r['agent']=='compartida' else 'consulta'} | {'principal' if r['agent']=='astra' else 'compartida' if r['agent']=='compartida' else 'consulta'} | {r['license']} | {len(r['scripts'])} |\n" for r in reg))
lic = {}
for r in reg: lic.setdefault((r['origin'].split('@')[0], r['license']), []).append(r['name'])
w('LICENSES.md', '# Licencias\n\nLos textos originales se conservan dentro de cada carpeta de tercero. Las propias son del proyecto y privadas; el repositorio es público, así que conviene que Edgar decida una licencia explícita.\n\n| Origen | Licencia | Skills |\n|---|---|---|\n' + ''.join(f'| {o} | {l} | {len(v)}: {", ".join(v)} |\n' for (o, l), v in sorted(lic.items())) + '\nLicencias de paquetes y herramientas: ver `DEPENDENCIES.md`.\n')
print(len(reg), 'skills;', len(fallos), 'fallos;', len(avisos), 'avisos;', cnt, 'alias', sum(r['alias'] for r in reg))
for x in fallos + avisos: print(' ', x)
os.makedirs(f'{A}/tools/out', exist_ok=True)
json.dump({'fallos': fallos, 'avisos': avisos}, open(f'{A}/tools/out/validacion.json', 'w'), ensure_ascii=False)
sys.exit(1 if fallos else 0)

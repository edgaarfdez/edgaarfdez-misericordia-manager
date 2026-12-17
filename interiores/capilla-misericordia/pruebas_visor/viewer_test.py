"""Prueba real del visor: Chrome headless con WebGL (SwiftShader).
Comprueba carga, render no vacío, rotación, zoom, cubierta, muros, coro, vestimenta y selección."""
import sys, time, threading, http.server, functools, json
import numpy as np
from io import BytesIO
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT, OUT = sys.argv[1], sys.argv[2]
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 8765), functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
res, errors = [], []

def shot(page, name):
    b = page.locator("#c").screenshot(); open(f"{OUT}/{name}.png", "wb").write(b)
    a = np.asarray(Image.open(BytesIO(b)).convert("RGB")).astype(float); return a

def check(name, ok, info=""):
    res.append((name, bool(ok), info)); print(("OK   " if ok else "FAIL ") + name, info)

with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True,
                           args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    page = br.new_page(viewport={"width": 1280, "height": 1000})
    page.on("console", lambda m: m.type in ("error",) and errors.append(m.text))
    page.on("pageerror", lambda e: errors.append(str(e)))
    t0 = time.time(); page.goto("http://127.0.0.1:8765/index.html")
    try:
        page.wait_for_selector("#load", state="detached", timeout=180000); loaded = True
    except Exception as e:
        loaded = False
    check("carga del modelo", loaded, f"{time.time() - t0:.1f}s")
    page.wait_for_timeout(1500)
    a = shot(page, "01_iso")
    check("render no vacío (isométrica)", a.std() > 12 and a.mean() > 15, f"media {a.mean():.0f}, desv {a.std():.0f}")
    box = page.locator("#c").bounding_box(); cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    page.mouse.move(cx, cy); page.mouse.down(); page.mouse.move(cx + 260, cy, steps=12); page.mouse.up(); page.wait_for_timeout(900)
    b = shot(page, "02_rotada"); check("rotación con ratón", np.abs(a - b).mean() > 4, f"dif {np.abs(a - b).mean():.1f}")
    page.mouse.move(cx, cy)
    for _ in range(6): page.mouse.wheel(0, -300); page.wait_for_timeout(120)
    page.wait_for_timeout(900); c = shot(page, "03_zoom"); check("zoom con rueda", np.abs(b - c).mean() > 4, f"dif {np.abs(b - c).mean():.1f}")
    page.click("[data-v=iso]"); page.wait_for_timeout(900); base = shot(page, "04_iso_sin_cubierta")
    page.click("#tRoof"); page.wait_for_timeout(900); r = shot(page, "05_con_cubierta")
    check("cubierta: mostrar/ocultar", np.abs(base - r).mean() > 3 and page.get_attribute("#tRoof", "aria-pressed") == "true", f"dif {np.abs(base - r).mean():.1f}")
    page.click("#tRoof"); page.wait_for_timeout(600)
    page.click("#tWalls"); page.wait_for_timeout(900); w = shot(page, "06_con_muros")
    check("muros oeste y pies: mostrar/ocultar", np.abs(base - w).mean() > 3, f"dif {np.abs(base - w).mean():.1f}")
    page.click("#tWalls"); page.wait_for_timeout(600)
    page.click("[data-v=presb]"); page.wait_for_timeout(900); pv = shot(page, "07_presbiterio")
    check("vista presbiterio", pv.std() > 12, f"desv {pv.std():.0f}")
    page.click("[data-v=retablo]"); page.wait_for_timeout(900); rv = shot(page, "07b_retablo")
    check("vista retablo", rv.std() > 12 and rv.mean() > 25, f"media {rv.mean():.0f}, desv {rv.std():.0f}")
    page.click("[data-v=ecce]"); page.wait_for_timeout(900); e1 = shot(page, "08_ecce_roja")
    page.click("#tVest"); page.wait_for_timeout(900); e2 = shot(page, "09_ecce_negra")
    check("vestimenta de la Dolorosa", np.abs(e1 - e2).mean() > 1.0, f"dif {np.abs(e1 - e2).mean():.2f}")
    page.click("#tVest"); page.wait_for_timeout(400)
    page.click("[data-v=presb]"); page.wait_for_timeout(900)
    found = []
    for fx, fy in ((0.5, 0.42), (0.5, 0.3), (0.5, 0.55), (0.45, 0.5), (0.55, 0.38)):
        page.mouse.click(box["x"] + box["width"] * fx, box["y"] + box["height"] * fy); page.wait_for_timeout(300)
        if page.is_visible("#tag"): found.append(page.inner_text("#tag"))
    check("selección de elementos patrimoniales", any("retablo" in f.lower() or "virgen" in f.lower() for f in found), " | ".join(found[:3]))
    shot(page, "10_seleccion"); page.screenshot(path=f"{OUT}/11_pagina_completa.png", full_page=True)
    check("sin errores de JavaScript", not errors, "; ".join(errors[:3]))
    br.close()
json.dump(res, open(f"{OUT}/resultado.json", "w"), ensure_ascii=False, indent=1)
print("RESUMEN", sum(r[1] for r in res), "/", len(res))

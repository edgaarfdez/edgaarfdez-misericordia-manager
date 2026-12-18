from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 p=b.new_page()
 p.goto(Path('Atlas-0.27.0.html').resolve().as_uri())
 print(p.evaluate('''()=>{for(const el of keys.children){el.click();if(!info.textContent.includes(el.textContent))throw Error(el.textContent)}return keys.children.length}'''))
 p.goto(Path('Fachadas-0270.html').resolve().as_uri())
 assert p.locator('article').count()==3
 assert p.locator('button').count()==45
 assert p.evaluate("Array.from(document.querySelectorAll('img[src]')).every(i=>i.naturalWidth>0)")
 print('3 vistas de calle y 45 enlaces de consulta. Disponibilidad externa variable.')

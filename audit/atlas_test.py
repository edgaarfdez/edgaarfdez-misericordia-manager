from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 p=b.new_page()
 p.goto(Path('../Atlas-0.10.0.html').resolve().as_uri())
 print(p.evaluate('''()=>{for(const el of keys.children){el.click();if(!info.textContent.includes(el.textContent))throw Error(el.textContent)}return keys.children.length}'''))

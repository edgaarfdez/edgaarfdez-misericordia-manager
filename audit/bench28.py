from pathlib import Path
src=Path('audit/sector28.py').read_text().replace('for row in views:',"for row in [r for r in views if r[0].endswith('iso')]:").replace('i<5','i<9').replace('slice(1)','slice(2)').replace("  p.screenshot(path=str(dest/(name+'.png')))","  pass")
exec(src)

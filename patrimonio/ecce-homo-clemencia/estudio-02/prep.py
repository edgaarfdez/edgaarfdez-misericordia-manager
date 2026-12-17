from pathlib import Path
from PIL import Image
Image.open('image(5).png').crop((50,261,274,529)).save('E/20.png')
s=Path('../../patr/controles.txt').read_text().split('\nC ')[0].splitlines()
a=Path('extra.txt').read_text().splitlines()
assert len(a)==len(s)-1
Path('controles.txt').write_text(s[0]+' 20\n'+'\n'.join(l+' '+q for l,q in zip(s[1:],a))+'\n'+Path('relieves.txt').read_text())

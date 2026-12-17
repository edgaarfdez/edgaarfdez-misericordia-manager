import math
def pt(u,v):
 x=613260+u/4-612721.259;y=4835740-v/4-4835578.943
 return [.362*x+.93218*y,.93218*x-.362*y]
def H(z):return max(0,z-540)*.08
def aerial(name,u,v,w):
 x,z=pt(u,v)
 return (name,x,z,.5,1.15,124,[x-.932*8,460,z+.362*8,x,0,z,2*math.degrees(math.atan(w/8*680/1060/460))])
def street(name,u,v,a,b,h):
 x,z=pt(u,v);X,Z=pt(a,b)
 return (name,x,z,1,1,60,[x,H(z)+1.85,z,X,H(Z)+h,Z,74])
views=[aerial('B7',368,346,657),aerial('B8',817,339,648),aerial('C8',825,743,657),aerial('Betania',589,389,490),street('Ramón',275,450,361,342,4),street('Residencia',570,553,555,420,7),street('Galceran',789,313,835,416,11),street('Rego',705,739,663,814,9),street('Bas',828,832,890,764,12),('Juego',293,640,2.4,.93,118)]

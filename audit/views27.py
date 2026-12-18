import math
def pt(u,v):
 x=613380+u/5-612721.259;y=4835860-v/5-4835578.943
 return [.362*x+.93218*y,.93218*x-.362*y]
def H(z):return max(0,z-540)*.08
def air(n,u,v,w):
 x,z=pt(u,v)
 return (n,x,z,1.3,1.1,100,[x-.932*8,460,z+.362*8,x,H(z),z,2*math.degrees(math.atan(w/10*680/1060/(460-H(z))))])
def street(n,u,v,a,b,h):
 x,z=pt(u,v);X,Z=pt(a,b)
 return (n,x,z,1,1,60,[x,H(z)+1.85,z,X,H(Z)+h,Z,83])
views=[]
for n,u,v in [('D8',432,2040),('E8',440,2546),('A8',414,517)]:
 x,z=pt(u,v);views.extend([air(n,u,v,930),(n+'iso',x,z,2.24,1.01,123)])
views += [street('D8calle',228,2028,310,2004,3.8),street('E8calle',530,2428,460,2496,6),street('A8calle',647,484,536,409,8),('General',0,445,2.36,1.18,810,[-935,1440,810,0,0,445,39])]

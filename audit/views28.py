import math
def pt(u,v):
 x=613145+u*300/950-612721.259;y=4835850-v*300/950-4835578.943
 return [.362*x+.93218*y,.93218*x-.362*y]
def H(z):return max(0,z-540)*.08
def air(n,u,v,w):
 x,z=pt(u,v)
 return (n,x,z,1.3,1.1,100,[x-.932*8,460,z+.362*8,x,H(z),z,2*math.degrees(math.atan(w/10*680/1060/(460-H(z))))])
def street(n,u,v,a,b,h):
 x,z=pt(u,v);X,Z=pt(a,b)
 return (n,x,z,1,1,60,[x,H(z)+1.85,z,X,H(Z)+h,Z,83])
views=[]
for n,u,v in [('A6',300,303),('A7',655,300),('B6',305,622)]:
 x,z=pt(u,v);views.extend([air(n,u,v,900),(n+'iso',x,z,-.75,1,145)])
views += [street('A6calle',229,518,225,426,4),street('A7calle',781,398,756,304,4),street('B6calle',475,849,411,792,4),('General',0,445,2.36,1.18,810,[-935,1440,810,0,0,445,39])]

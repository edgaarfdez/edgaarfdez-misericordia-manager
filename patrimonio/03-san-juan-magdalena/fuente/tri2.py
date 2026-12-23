from tri import *
f44=44/36*2352; c44=np.load('/tmp/c44.npy')
def pr2(k,p):
    if k=='44': v=R(*c44[:3])@(B@(np.array(p)-c44[3:])); return f44*v[:2]/max(v[2],.05)+c
    return pr(C[k],p)
def T2(ob,x0=(0,.8,1.8)):
    o=least_squares(lambda p:np.concatenate([pr2(k,p)-np.array(u) for k,u in ob.items()]),x0,loss='soft_l1',f_scale=6); return o.x*S+off
Q={'m_manoD':{'18':(546,1090),'20':(571.6,1097),'36':(488.5,1106),'44':(473,1290)},'m_pomo':{'36':(530.6,1152),'44':(565,1378)},'m_manoI':{'36':(531,1165),'44':(555,1436)},'m_cinto':{'44':(473,1409),'36':(500,1172)},
'm_menton':{'18':(557,1034),'20':(579.5,1040),'36':(498,1052),'44':(485,1177)},'m_ojo':{'18':(557,995),'20':(592,1001),'36':(504,1018),'44':(487.5,1092)},'m_bajo_f':{'44':(456,2050),'36':(470,1385)},
's_manoD':{'18':(909,1140),'20':(937,1122),'36':(785,1165)},'s_manoI':{'36':(877,1155),'44':(1347,1511),'18':(998,1113)},'s_cinto':{'36':(843,1197),'44':(1347,1615)},'s_perilla':{'18':(976,1057),'20':(1018.6,1054),'36':(843,1094),'44':(1239,1374)},'s_ojoD':{'18':(962.6,1028.5),'20':(1003.5,1026),'36':(832.5,1067),'44':(1199.6,1312)},'s_cuello':{'18':(987,1078),'20':(1025,1080),'36':(852,1112),'44':(1258,1427)},
's_codoI':{'18':(1108,1130),'36':(955,1147),'20':(1165,1115)},'v_menton':{'18':(752,1062),'20':(792,1068),'36':(645,1070)}}
Z={k:T2(v) for k,v in Q.items()}
dy=-.20   # desfase de profundidad: menton de la Virgen en el modelo existente
print('virgen',Z['v_menton'].round(3))
yaw={'m':40,'s':-50}
for w in 'ms':
    a=np.radians(-yaw[w]); Rz=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]]); o=Z['m_ojo' if w=='m' else 's_ojoD']
    for k,v in Z.items():
        if k[0]==w: print(k,'trono',v.round(3),'local rel. ojo dcho',(Rz@(v-o)).round(3))

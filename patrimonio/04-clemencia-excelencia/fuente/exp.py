from final import *
orm();rep={}
for lv in (0,1,2,'max'):
    hd=build_all(lv,cr=(lv=='max'));usa_orm();swaptex(sizes({'max':2048,0:2048,1:1024,2:512}[lv]));d_,t_=tris();rep[str(lv)]=dict(total=t_,**d_);f=f'{OUT}/modelos/clemencia-procesional-'+('maxima-calidad' if lv=='max' else f'LOD{lv}')+'.glb';export(f);print('EXP',lv,t_,round(os.path.getsize(f)/1e6,2),'MB',{k:v for k,v in d_.items() if not any(q in k for q in('oro','plata','CAN','RAF','REM'))} ,flush=True)
json.dump(rep,open('tris.json','w'))

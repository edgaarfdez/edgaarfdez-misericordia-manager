# Genera los pares [nuevo, anterior] que deshacen los cambios de la 0.39 en world.js y los antepone al contrato gráfico.
#   python3 audit/fluidez39/contrato.py <commit de partida>
import json,subprocess,sys,difflib
base=subprocess.run(['git','show',sys.argv[1]+':world.js'],capture_output=True,text=True,check=True).stdout
previos=json.loads(subprocess.run(['git','show',sys.argv[1]+':audit/grafico38/world-cambios.json'],capture_output=True,text=True,check=True).stdout)
nuevo=open('world.js').read();A=nuevo.splitlines(True);B=base.splitlines(True);pares=[];s=nuevo
ops=[o for o in difflib.SequenceMatcher(None,A,B,autojunk=False).get_opcodes() if o[0]!='equal']
for _,i,j,k,l in ops:
    n=0
    while True:                                   # contexto mínimo para que el trozo sea único
        x=''.join(A[max(0,i-n):j+n]);y=''.join(B[max(0,k-n):l+n])
        if x and s.count(x)==1:break
        n+=1
        assert n<40
    s=s.replace(x,y,1);pares.append([x,y])
    d=(l-k)-(j-i)
assert s==base,'no reconstruye'
json.dump(pares+previos,open('audit/grafico38/world-cambios.json','w'),ensure_ascii=False,indent=0);print(len(pares),'cambios')

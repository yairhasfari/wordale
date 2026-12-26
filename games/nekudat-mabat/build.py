# python3 build.py theme=puzzle.json theme=puzzle.json
import json,sys
P=[]
for a in sys.argv[1:]:
    t,f=a.split('=');P.append({'theme':t,**json.load(open(f))})
d=json.dumps(P,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{')
open('index.html','w').write(open('template.html').read().replace('/*DATA*/',d))

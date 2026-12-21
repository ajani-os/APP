# Builds dist/index.html from src/. Brand name lives in src/brand.json.
import json, os, re
s='src/'; os.makedirs('dist',exist_ok=True)
B=json.load(open(s+'brand.json'))
js=''.join(open(s+f).read()+'\n' for f in ['core.js','patient.js','staff.js','main.js'])
js=re.sub(r'/\*BRAND\*/.*?/\*END\*/','/*BRAND*/'+json.dumps(B)+'/*END*/',js,flags=re.S)
h=open(s+'index.html').read().replace('/*CSS*/',open(s+'style.css').read()).replace('/*JS*/',js).replace('<title>Docket',f'<title>{B["name"]}')
open('dist/index.html','w').write(h)
open('dist/vercel.json','w').write('{"cleanUrls":true}')
open('dist/_redirects','w').write('/* /index.html 200\n')
print('built', len(h)//1024, 'KB')

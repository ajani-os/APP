# Builds dist/index.html from src/. Brand name lives in src/brand.json.
import json, os, re
s='src/'; os.makedirs('dist',exist_ok=True)
B=json.load(open(s+'brand.json'))
js=''.join(open(s+f).read()+'\n' for f in ['core.js','patient.js','staff.js','inbox.js','billing.js','frontdesk.js','main.js'])
js=re.sub(r'/\*BRAND\*/.*?/\*END\*/','/*BRAND*/'+json.dumps(B)+'/*END*/',js,flags=re.S)
M=json.load(open(s+'mark.json'))
js=re.sub(r'/\*MARKP\*/.*?/\*END\*/','/*MARKP*/'+json.dumps(M['p'])+'/*END*/',js,flags=re.S)
splash=f'<svg class="mark" viewBox="{M["vb"]}" aria-label="MdSuite"><path class="m1" d="{M["p"][0]}"/><path class="m2" d="{M["p"][1]}"/><path class="m3" d="{M["p"][2]}"/></svg>'
h=open(s+'index.html').read().replace('<!--DEFS-->',M['defs']).replace('<!--SPLASH-->',splash).replace('<!--INTROMARK-->',splash.replace(' aria-label="MdSuite"','')).replace('/*CSS*/',open(s+'style.css').read()).replace('/*JS*/',js).replace('<title>Docket',f'<title>{B["name"]}')
open('dist/index.html','w').write(h)
import shutil
for f in os.listdir(s+'assets'): shutil.copy(s+'assets/'+f,'dist/'+f)
open('dist/manifest.webmanifest','w').write(json.dumps({'name':B['name'],'short_name':B['name'],'start_url':'/','display':'standalone','background_color':'#EDF3F0','theme_color':'#0B7D55','icons':[{'src':'/icon-512.png','sizes':'512x512','type':'image/png','purpose':'any'},{'src':'/apple-touch-icon.png','sizes':'180x180','type':'image/png'},{'src':'/icon.svg','sizes':'any','type':'image/svg+xml'}]}))
open('dist/vercel.json','w').write('{"cleanUrls":true}')
open('dist/_redirects','w').write('/* /index.html 200\n')
print('built', len(h)//1024, 'KB')

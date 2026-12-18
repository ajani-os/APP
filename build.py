# Builds the app into dist/. The brand name lives in src/brand.json: change it there and run this again.
import re, json, os
from PIL import Image, ImageDraw, ImageFont
ROOT=os.path.dirname(os.path.abspath(__file__)); src=ROOT+'/src/'; out=ROOT+'/dist/'
B=json.load(open(src+'brand.json'))
name=B['name']; letter=(name[:1] or 'L').upper()
base=open(src+'base.html').read().split('\n')
head='\n'.join(base[:431])
head=re.sub(r'<title>.*?</title>',f'<title>{name}: book beauty in Jamaica</title>\n<meta name="description" content="Book barbers, braiders, hairdressers, nail and lash techs across Jamaica. Real prices, live wait times, pros who keep time. Free for clients.">\n<meta name="theme-color" content="#F6F5F1">\n<link rel="icon" type="image/svg+xml" href="/brand/mark.svg"><link rel="alternate icon" href="/icons/icon-192.png">',head)
head=re.sub(r'<meta name="claude:search"[^>]*>\n','',head)
head=head.replace('<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">','<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&display=swap" rel="stylesheet">')
head=head.replace('<meta name="viewport" content="width=device-width, initial-scale=1">',f'<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<link rel="manifest" href="/manifest.webmanifest">\n<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="{name}">\n<meta name="apple-mobile-web-app-status-bar-style" content="default">')
head=re.sub(r'<header class="top">.*?</header>','<header class="appbar" id="appbar"></header>',head,flags=re.S)
head=head.replace('<main id="app"><p class="wrap" style="padding-block:60px">Loading barbers…</p></main>','<main id="app"><div class="loading" style="padding:120px 0"><span class="spin" aria-label="Loading"></span></div></main>\n<noscript><p class="wrap">This app needs JavaScript turned on.</p></noscript>')
js=open(src+'app.js').read()
v4=open(src+'v4.js').read()
v4=v4.replace("/*WORDMARK*/''/*END*/",'/*WORDMARK*/'+json.dumps(open(src+'brand/wordmark.path').read())+'/*END*/')
for nm in set(re.findall(r'(?m)^(?:async )?function (\w+)\(',v4)):
    js=re.sub(r'(?m)^((?:async )?function )'+nm+r'\(',r'\g<1>'+nm+'_old(',js)
k=js.index('/* ============ Start ============ */')
js=js[:k]+v4+'\n'+js[k:]
js=re.sub(r'/\*BRAND\*/.*?/\*END\*/','/*BRAND*/'+json.dumps(B)+'/*END*/',js,flags=re.S)
css=open(src+'extra.css').read()+open(src+'app.css').read()+open(src+'theme.css').read()+open(src+'v4.css').read()
html=head+'\n<style>'+css+'</style>\n<nav class="tabbar" id="tabbar" aria-label="Main"></nav>\n'
html+='<div class="toast" id="toast" role="status" aria-live="polite"></div>\n<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.js"></script>\n<script>\n'+js+'\n</script>\n'
html+="<script>if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))</script>\n</body>\n</html>\n"
os.makedirs(out+'icons',exist_ok=True)
open(out+'index.html','w').write(html)
open(out+'_redirects','w').write('/b/*  /index.html  200\n')
# app icons from the brand artwork in src/brand
import cairosvg, shutil
os.makedirs(out+'brand',exist_ok=True)
for f in ['logo.svg','logo-light.svg','mark.svg','app-icon.svg']: shutil.copy(src+'brand/'+f,out+'brand/'+f)
def png(svg,size,fn): cairosvg.svg2png(url=src+'brand/'+svg,write_to=out+'icons/'+fn,output_width=size,output_height=size)
png('app-icon.svg',192,'icon-192.png');png('app-icon.svg',512,'icon-512.png')
png('app-icon-maskable.svg',192,'maskable-192.png');png('app-icon-maskable.svg',512,'maskable-512.png');png('app-icon-maskable.svg',180,'apple-touch-icon.png')
png('app-icon.svg',1024,'app-store-1024.png');png('app-icon-maskable.svg',1024,'app-store-1024-square.png')
man={"name":name,"short_name":name[:12],"description":"Book barbers, braiders, hairdressers, nail and lash techs across Jamaica.","id":"/","start_url":"/?source=app#home","scope":"/","display":"standalone","orientation":"portrait","background_color":"#071816","theme_color":"#F6F5F1","categories":["lifestyle","beauty","business"],
 "icons":[{"src":"/icons/icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},{"src":"/icons/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},{"src":"/icons/maskable-192.png","sizes":"192x192","type":"image/png","purpose":"maskable"},{"src":"/icons/maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}],
 "shortcuts":[{"name":"Explore","url":"/#explore"},{"name":"My bookings","url":"/#bookings"},{"name":"Inbox","url":"/#inbox"},{"name":"Pro mode","url":"/#dashboard"}]}
json.dump(man,open(out+'manifest.webmanifest','w'),indent=2)
sw=open(out+'sw.js').read(); sw=re.sub(r"const VERSION='[^']*'","const VERSION='app-v5'",sw); open(out+'sw.js','w').write(sw)
print('built',name,len(html))
open('dist/vercel.json','w').write('{"rewrites":[{"source":"/b/:slug","destination":"/index.html"}],"headers":[{"source":"/sw.js","headers":[{"key":"Cache-Control","value":"no-cache"}]}]}')

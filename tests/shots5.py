import asyncio,re
exec(open('shots.py').read().split('async def main')[0])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def page(session,w=390,h=844):
      ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,is_mobile=w<500,has_touch=w<500)
      pg=await ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.add_init_script("window.__session="+("{user:{id:'u1',email:'ajani@test.com'}}" if session else "null"))
      async def h(r):
        u=r.request.url
        if u.endswith('/mock.js'):await r.fulfill(body=mock,content_type='text/javascript')
        elif u.startswith('https://app.test'):await r.fulfill(body=html,content_type='text/html')
        else:await r.fulfill(status=404,body='')
      await pg.route('**/*',h); return pg
    async def go(pg,hsh,n,clip=None,wait=800):
      await pg.goto('https://app.test/'+hsh);await pg.wait_for_timeout(wait);await pg.screenshot(path='b-'+n+'.png',clip=clip)
    pg=await page(False)
    await go(pg,'','landing'); await go(pg,'#login','login'); await go(pg,'#find','find'); await go(pg,'#d/p1','doctor')
    await pg.goto('https://app.test/#');await pg.wait_for_timeout(600)
    await pg.evaluate('window.scrollTo(0,document.body.scrollHeight)');await pg.wait_for_timeout(300);await pg.screenshot(path='b-footer.png')
    pg2=await page(True)
    await go(pg2,'#welcome','welcome'); await go(pg2,'#app/today','today')
    pg3=await page(True,1280,800)
    await go(pg3,'#app/today','desk'); await go(pg3,'#app/invoice/i1','invoice')
    # splash: block JS
    pg4=await page(False)
    await pg4.route('**/mock.js',lambda r:None)
    await pg4.goto('https://app.test/',wait_until='domcontentloaded');await pg4.wait_for_timeout(500);await pg4.screenshot(path='b-splash.png')
    await b.close()
asyncio.run(main()); print('ERRORS',errs)

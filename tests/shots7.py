import asyncio
exec(open('shots.py').read().split('async def main')[0])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def page(w,h,extra=''):
      ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1,is_mobile=w<500,has_touch=w<500)
      pg=await ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.add_init_script("window.__session={user:{id:'u1',email:'ajani@test.com'}};"+extra)
      async def h(r):
        u=r.request.url
        if u.endswith('/mock.js'):await r.fulfill(body=mock,content_type='text/javascript')
        elif u.startswith('https://app.test'):await r.fulfill(body=html,content_type='text/html')
        else:await r.fulfill(status=404,body='')
      await pg.route('**/*',h); return pg
    async def go(pg,hsh,n,wait=900):
      await pg.goto('https://app.test/'+hsh);await pg.wait_for_timeout(wait);await pg.screenshot(path='i-'+n+'.png')
    m=await page(390,844)
    await go(m,'#app/inbox','m-list'); await go(m,'#app/inbox/th1','m-wa'); await go(m,'#app/inbox/th2','m-email'); await go(m,'#app/inbox/th3','m-closed')
    await go(m,'#app/settings/channels','m-chan'); await go(m,'#app/today','m-today')
    await m.goto('https://app.test/#app/inbox');await m.wait_for_timeout(700);await m.click('[data-ibnew]');await m.wait_for_timeout(600);await m.screenshot(path='i-m-new.png')
    m2=await page(390,844,"window.__chan='off'")
    await go(m2,'#app/settings/channels','m-chan-off')
    d=await page(1280,820)
    await go(d,'#app/inbox/th1','d-wa'); await go(d,'#app/inbox/th2','d-email'); await go(d,'#app/settings/channels','d-chan'); await go(d,'#app/file/f2','d-file')
    await b.close()
asyncio.run(main()); print('ERRORS',errs)

import asyncio
exec(open('shots.py').read().split('async def main')[0])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def page(w,h,sess=True,extra=''):
      ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1,is_mobile=w<500,has_touch=w<500)
      pg=await ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.add_init_script("window.__session="+("{user:{id:'u1',email:'ajani@test.com'}}" if sess else "null")+";window.__pst='active';"+extra)
      async def h(r):
        u=r.request.url
        if u.endswith('/mock.js'):await r.fulfill(body=mock,content_type='text/javascript')
        elif u.startswith('https://app.test'):await r.fulfill(body=html,content_type='text/html')
        else:await r.fulfill(status=404,body='')
      await pg.route('**/*',h); return pg
    async def go(pg,hsh,n,full=False,wait=900):
      await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
      await pg.goto('https://app.test/'+hsh);await pg.wait_for_timeout(wait);await pg.screenshot(path='w-'+n+'.png',full_page=full)
    m=await page(390,844)
    await go(m,'#app/desk','m-desk',True)
    await m.fill('#fd-q','tam'); await m.wait_for_timeout(700); await m.screenshot(path='w-m-desk-search.png')
    await m.keyboard.press('Escape'); await m.goto('https://app.test/#app/desk'); await m.wait_for_timeout(800); await m.click('[data-fda="register"]'); await m.wait_for_timeout(500); await m.screenshot(path='w-m-register.png')
    await m.keyboard.press('Escape'); await m.wait_for_timeout(300); await m.goto('https://app.test/#app/desk'); await m.wait_for_timeout(800); await m.click('[data-fdmore] >> nth=0'); await m.wait_for_timeout(500); await m.screenshot(path='w-m-more.png')
    await go(m,'#app/more','m-more',True)
    await go(m,'#app/waitlist','m-waitlist')
    d=await page(1280,860)
    await go(d,'#app/desk','d-desk',True); await go(d,'#app/dashboard','d-dash'); await go(d,'#app/inbox','d-inbox')
    await d.click('[data-rq="rq2"]'); await d.wait_for_timeout(500); await d.click('#rq-offer'); await d.wait_for_timeout(500); await d.screenshot(path='w-d-request.png')
    await go(d,'#app/today','d-today',True); await go(d,'#app/settings','d-settings',True); await go(d,'#app/file/f2','d-file',True)
    await d.keyboard.press('Escape'); await d.goto('https://app.test/#app/settings'); await d.wait_for_timeout(700); await d.click('[data-import]'); await d.wait_for_timeout(400); await d.screenshot(path='w-d-import.png')
    pt=await page(390,844,False)
    await go(pt,'#c/portmore-family-medical-1136?src=qr','m-qr')
    await pt.click('[data-bk="walkin"]'); await pt.wait_for_timeout(400); await pt.screenshot(path='w-m-walkin1.png')
    await pt.click('[data-type] >> nth=0'); await pt.click('[data-bk="next"]'); await pt.wait_for_timeout(400); await pt.screenshot(path='w-m-walkin3.png')
    await go(pt,'#find','m-find')
    rq=await page(390,844,False,"window.__reqmode=1")
    await go(rq,'#c/portmore-family-medical-1136','m-request',True)
    await go(rq,'#d/p1','m-doc-req')
    await b.close()
asyncio.run(main()); print('ERRORS',errs)

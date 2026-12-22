import asyncio
exec(open('shots.py').read().split('async def main')[0])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def page(w,h,sess=True,extra=''):
      ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1,is_mobile=w<500,has_touch=w<500)
      pg=await ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.add_init_script("window.__session="+("{user:{id:'u1',email:'ajani@test.com'}}" if sess else "null")+";"+extra)
      async def h(r):
        u=r.request.url
        if u.endswith('/mock.js'):await r.fulfill(body=mock,content_type='text/javascript')
        elif u.startswith('https://app.test'):await r.fulfill(body=html,content_type='text/html')
        else:await r.fulfill(status=404,body='')
      await pg.route('**/*',h); return pg
    async def go(pg,hsh,n,full=False,wait=900):
      await pg.goto('https://app.test/'+hsh);await pg.wait_for_timeout(wait);await pg.screenshot(path='p-'+n+'.png',full_page=full)
    d=await page(1280,860,False); await go(d,'#pricing','d-pricing',True)
    m=await page(390,844,False); await go(m,'#pricing','m-pricing',True); await go(m,'#login?as=clinic&mode=up&tier=solo','m-signup')
    t=await page(1280,860); await go(t,'#app/today','d-today'); await go(t,'#app/plan','d-plan',True)
    await t.click('[data-buy="clinic"]'); await t.wait_for_timeout(500); await t.screenshot(path='p-d-pay.png')
    a=await page(1280,860,True,"window.__pst='active'"); await go(a,'#app/plan','d-plan-active',True); await go(a,'#app/admin','d-admin',True)
    x=await page(390,844,True,"window.__pst='expired';window.__tier='clinic'"); await go(x,'#app/today','m-paywall',True)
    s=await page(390,844,True,"window.__tier='solo';window.__pst='active'"); await go(s,'#app/settings/channels','m-solo-chan'); await go(s,'#app/team','m-solo-team',True); await go(s,'#app/dashboard','m-solo-dash')
    await b.close()
asyncio.run(main()); print('ERRORS',errs)

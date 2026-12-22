import asyncio
exec(open('shots.py').read().split('async def main')[0])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for w,h,tag in [(390,844,'m'),(1280,800,'d')]:
      ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=w<500)
      pg=await ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.add_init_script("window.__session=null")
      async def hd(r):
        u=r.request.url
        if u.endswith('/mock.js'):await r.fulfill(body=mock,content_type='text/javascript')
        elif u.startswith('https://app.test'):await r.fulfill(body=html,content_type='text/html')
        else:await r.fulfill(status=404,body='')
      await pg.route('**/*',hd)
      await pg.goto('https://app.test/',wait_until='commit')
      t=0
      for k,ms in enumerate([150,350,550,800,1050,1400,1900,2300,3300]):
        await pg.wait_for_timeout(ms-t); t=ms; await pg.screenshot(path=f'i-{tag}{k}.png')
      # second visit in the same session: no intro
      await pg.goto('https://app.test/#find'); await pg.wait_for_timeout(300); await pg.goto('https://app.test/'); await pg.wait_for_timeout(250); await pg.screenshot(path=f'i-{tag}again.png')
      await ctx.close()
    await b.close()
asyncio.run(main()); print('ERRORS',errs)

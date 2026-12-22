import asyncio
exec(open('shots.py').read().split('async def main')[0])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
    pg=await ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.add_init_script("window.__session=null")
    async def h(r):
      u=r.request.url
      if u.endswith('/mock.js'):await r.fulfill(body=mock,content_type='text/javascript')
      elif u.startswith('https://app.test'):await r.fulfill(body=html,content_type='text/html')
      else:await r.fulfill(status=404,body='')
    await pg.route('**/*',h)
    await pg.goto('https://app.test/#');await pg.wait_for_timeout(800)
    await pg.evaluate('window.scrollTo(0,900)');await pg.wait_for_timeout(500);await pg.screenshot(path='b-scroll.png')
    await pg.evaluate('window.scrollTo(0,document.body.scrollHeight)');await pg.wait_for_timeout(500);await pg.screenshot(path='b-footer.png')
    await b.close()
asyncio.run(main()); print('ERRORS',errs)

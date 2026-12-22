import asyncio
exec(open('shots.py').read().split('async def main')[0])
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,record_video_dir='vrec',record_video_size={'width':390,'height':844})
    pg=await ctx.new_page(); await pg.add_init_script("window.__session=null")
    async def hd(r):
      u=r.request.url
      if u.endswith('/mock.js'):await r.fulfill(body=mock,content_type='text/javascript')
      elif u.startswith('https://app.test'):await r.fulfill(body=html,content_type='text/html')
      else:await r.fulfill(status=404,body='')
    await pg.route('**/*',hd); await pg.goto('https://app.test/',wait_until='commit'); await pg.wait_for_timeout(4200)
    await ctx.close(); await b.close()
asyncio.run(main())

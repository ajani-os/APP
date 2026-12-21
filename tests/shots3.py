import asyncio,re
from playwright.async_api import async_playwright
html=open('../dist/index.html').read(); mock=open('mock.js').read()
html=re.sub(r'<script src="https://cdn[^>]*></script>','',html).replace('<div id="app"></div>','<div id="app"></div><script src="/mock.js"></script>')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def page(session):
      ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
      pg=await ctx.new_page(); await pg.add_init_script("window.__session="+("{user:{id:'u1',email:'ajani@test.com'}}" if session else "null"))
      async def h(r):
        u=r.request.url
        if u.endswith('/mock.js'):await r.fulfill(body=mock,content_type='text/javascript')
        elif u.startswith('https://app.test'):await r.fulfill(body=html,content_type='text/html')
        else:await r.fulfill(status=404,body='')
      await pg.route('**/*',h); return pg
    pg=await page(False)
    await pg.goto('https://app.test/#d/p1');await pg.wait_for_timeout(900);await pg.screenshot(path='t1.png')
    await pg.click('.time >> nth=1');await pg.wait_for_timeout(300);await pg.screenshot(path='t2.png')
    await pg.goto('https://app.test/#');await pg.wait_for_timeout(900);await pg.screenshot(path='t4.png')
    pg2=await page(True)
    await pg2.goto('https://app.test/#welcome');await pg2.wait_for_timeout(800);await pg2.screenshot(path='t3.png')
    await pg2.goto('https://app.test/#find');await pg2.wait_for_timeout(800);await pg2.screenshot(path='t5.png')
    await b.close()
asyncio.run(main())

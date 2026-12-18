import asyncio,re
from playwright.async_api import async_playwright
html=open('../dist/index.html').read()
mock=open('mock.js').read()
html=re.sub(r'<script src="https://cdn[^>]*></script>','<script src="/mock.js"></script>',html)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def page(session,welcomed=True,dark=False):
      ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,color_scheme='dark' if dark else 'light')
      pg=await ctx.new_page()
      await pg.add_init_script("window.__session="+("{user:{id:'u1',email:'ajani@test.com'}}" if session else "null")+(";localStorage.setItem('lineup.welcomed','1')" if welcomed else ";localStorage.clear()"))
      async def handle(route):
        u=route.request.url
        if u.endswith('/mock.js'):await route.fulfill(body=mock,content_type='text/javascript')
        elif u.startswith('https://app.test'):await route.fulfill(body=html,content_type='text/html')
        else:await route.fulfill(status=404,body='')
      await pg.route('**/*',handle)
      return pg
    pg=await page(False,False)
    await pg.goto('https://app.test/#home');await pg.wait_for_timeout(700);await pg.screenshot(path='v3-01-welcome.png')
    pg=await page(True)
    for h,n in [('#home','v3-02-home'),('#explore','v3-03-explore'),('#b-s1','v3-04-stylist'),('#inbox','v3-06-inbox'),('#t-th1','v3-07-chat'),('#dashboard','v3-08-today')]:
      await pg.goto('https://app.test/'+h);await pg.wait_for_timeout(900);await pg.screenshot(path=n+'.png')
    await pg.goto('https://app.test/#b-s1');await pg.wait_for_timeout(800);await pg.click('[data-booksvc="v3"]');await pg.wait_for_timeout(500);await pg.click('[data-var="Waist, medium"]');await pg.wait_for_timeout(500);await pg.click('[data-time]');await pg.wait_for_timeout(500);await pg.screenshot(path='v3-05-book.png')
    await pg.goto('https://app.test/#dashboard');await pg.wait_for_timeout(800);await pg.click('[data-ptab="inbox"]');await pg.wait_for_timeout(800);await pg.screenshot(path='v3-09-proinbox.png')
    pg=await page(True,True,True)
    await pg.goto('https://app.test/#home');await pg.wait_for_timeout(900);await pg.screenshot(path='v3-10-home-dark.png')
    await b.close()
asyncio.run(main())

import asyncio,re,sys
from playwright.async_api import async_playwright
html=open('../dist/index.html').read()
mock=open('mock.js').read()
html=re.sub(r'<script src="https://cdn[^>]*></script>','<script src="/mock.js"></script>',html)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def page(session,dark=False,extra=''):
      ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,color_scheme='dark' if dark else 'light')
      pg=await ctx.new_page()
      await pg.add_init_script("window.__session="+("{user:{id:'u1',email:'ajani@test.com'}}" if session else "null")+";localStorage.setItem('lineup.welcomed','1');"+extra)
      async def handle(route):
        u=route.request.url
        if u.endswith('/mock.js'):await route.fulfill(body=mock,content_type='text/javascript')
        elif u.startswith('https://app.test/brand/') or u.startswith('https://app.test/icons/'):
          import os;p='../dist'+u.split('app.test',1)[1].split('?')[0]
          await route.fulfill(path=p) if os.path.exists(p) else await route.fulfill(status=404,body='')
        elif u.startswith('https://app.test'):await route.fulfill(body=html,content_type='text/html')
        else:await route.fulfill(status=404,body='')
      await pg.route('**/*',handle)
      return pg
    async def shot(pg,n,full=False):await pg.wait_for_timeout(500);await pg.screenshot(path='v4-'+n+'.png',full_page=full)
    async def go(pg,h,n,wait=800,full=False):
        await pg.goto('https://app.test/'+h);await pg.wait_for_timeout(wait);await shot(pg,n,full)
    pg=await page(True,False,"window.__admin=1")
    for h,n in [('#home','a01-home'),('#explore','a02-explore'),('#b-s1','a03-pro'),('#s-demo-barbershop','a04-shop'),('#bookings','a05-bookings'),('#inbox','a06-inbox'),('#account','a07-account'),('#privacy','a08-privacy'),('#admin','a09-admin'),('#pricing','a10-pricing'),('#jointeam','a11-jointeam')]:
        await go(pg,h,n)
    await pg.goto('https://app.test/#b-s1');await pg.wait_for_timeout(800);await pg.click('[data-booksvc="v3"]');await pg.wait_for_timeout(500);await shot(pg,'a12-book1')
    await pg.goto('https://app.test/#account');await pg.wait_for_timeout(500);await pg.evaluate("window.scrollTo(0,document.body.scrollHeight)");await shot(pg,'a13-account-bottom')
    await pg.goto('https://app.test/#dashboard');await pg.wait_for_timeout(1000);await shot(pg,'b01-dash')
    for tab,n in [('cal','b02-cal'),('inbox','b03-inbox'),('more','b04-more')]:
        await pg.click(f'[data-ptab="{tab}"]');await pg.wait_for_timeout(700);await shot(pg,n)
    for tab,n in [('services','b05-services'),('team','b06-team'),('availability','b07-hours'),('profile','b08-profile'),('plan','b09-plan')]:
        await pg.click('[data-ptab="more"]');await pg.wait_for_timeout(400);await pg.click(f'[data-tab="{tab}"]');await pg.wait_for_timeout(700);await shot(pg,n)
    pg=await page(True,False,"window.__noShop=1")
    await go(pg,'#join','c01-join')
    pg=await page(False)
    await go(pg,'#account','c02-account-out');await go(pg,'#signup','c03-signup')
    pg=await page(True,True,"window.__admin=1")
    for h,n in [('#home','d01-home'),('#account','d02-account'),('#dashboard','d03-dash')]:
        await go(pg,h,n)
    await b.close()
asyncio.run(main())

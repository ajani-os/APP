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
    pg=await page(True)
    await pg.goto('https://app.test/#home');await pg.wait_for_timeout(900);await shot(pg,'01-home')
    await pg.goto('https://app.test/#account');await pg.wait_for_timeout(700);await shot(pg,'02-profile')
    await pg.goto('https://app.test/#b-s1');await pg.wait_for_timeout(800);await pg.click('[data-booksvc="v3"]');await pg.wait_for_timeout(500);await pg.click('[data-var="Waist, medium"]');await shot(pg,'03-book-1')
    await pg.click('.bfoot [data-bstep="2"]');await pg.wait_for_timeout(500);await pg.click('[data-time]');await shot(pg,'04-book-2')
    await pg.click('.bfoot [data-bstep="3"]');await shot(pg,'05-book-3')
    await pg.click('#confirm');await shot(pg,'06-book-done')
    await pg.goto('https://app.test/#dashboard');await pg.wait_for_timeout(1000);await shot(pg,'07-dashboard');await pg.screenshot(path='v4-07b-dashboard-full.png',full_page=True)
    await pg.click('[data-vstatus]');await shot(pg,'08-status')
    await pg.click('.vs-x');await pg.click('[data-ptab="cal"]');await pg.wait_for_timeout(700);await pg.click('[data-vcal="week"]');await shot(pg,'09-week')
    await pg.click('[data-ptab="more"]');await shot(pg,'10-more')
    await pg.click('[data-tab="team"]');await pg.wait_for_timeout(500);await pg.click('[data-vinvite="s2"]');await shot(pg,'11-invite')
    await pg.click('.vs-x');await pg.click('[data-ptab="more"]');await pg.wait_for_timeout(300);await pg.click('[data-tab="plan"]');await shot(pg,'12-plan');await pg.screenshot(path='v4-12b-plan-full.png',full_page=True)
    pg=await page(True,False,"window.__tier='free'")
    await pg.goto('https://app.test/#dashboard');await pg.wait_for_timeout(1200);await shot(pg,'13-paywall')
    pg=await page(True,False,"window.__noShop=1")
    await pg.goto('https://app.test/#join');await pg.wait_for_timeout(800);await shot(pg,'14-join-1')
    await pg.click('[data-jkind="shop"]');await pg.fill('#j-shop','Fresh Cuts Studio');await pg.fill('#j-name','Dwayne');await shot(pg,'15-join-2')
    pg=await page(False,False,"localStorage.removeItem('lineup.welcomed')")
    await pg.goto('https://app.test/#home');await pg.wait_for_timeout(800);await shot(pg,'00-welcome')
    pg=await page(False)
    await pg.goto('https://app.test/#signup');await pg.wait_for_timeout(700);await shot(pg,'18-signup')
    await pg.goto('https://app.test/#explore');await pg.wait_for_timeout(900);await shot(pg,'19-explore')
    pg=await page(True)
    await pg.goto('https://app.test/#dashboard');await pg.wait_for_timeout(900);await pg.click('[data-ptab="more"]');await pg.wait_for_timeout(400);await pg.click('[data-vsync]');await shot(pg,'20-sync')
    pg=await page(True,True)
    await pg.goto('https://app.test/#dashboard');await pg.wait_for_timeout(1000);await shot(pg,'16-dashboard-dark')
    await pg.goto('https://app.test/#home');await pg.wait_for_timeout(900);await shot(pg,'17-home-dark')
    await b.close()
asyncio.run(main())

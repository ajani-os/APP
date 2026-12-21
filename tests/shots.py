import asyncio,re,sys
from playwright.async_api import async_playwright
html=open('../dist/index.html').read()
mock=open('mock.js').read()
html=re.sub(r'<script src="https://cdn[^>]*></script>','',html).replace('<div id="app"></div>','<div id="app"></div><script src="/mock.js"></script>')
errs=[]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    async def page(session,w=390,h=844,extra=''):
      ctx=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if w<500 else 1,is_mobile=w<500,has_touch=w<500)
      pg=await ctx.new_page()
      pg.on('pageerror',lambda e:errs.append(str(e)))
      pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'Failed to load resource' not in m.text else None)
      await pg.add_init_script("window.__session="+("{user:{id:'u1',email:'ajani@test.com'}}" if session else "null")+";"+extra)
      async def handle(route):
        u=route.request.url
        if u.endswith('/mock.js'):await route.fulfill(body=mock,content_type='text/javascript')
        elif u.startswith('https://app.test'):await route.fulfill(body=html,content_type='text/html')
        else:await route.fulfill(status=404,body='')
      await pg.route('**/*',handle)
      return pg
    async def go(pg,h,n,full=False,wait=700):
      await pg.goto('https://app.test/'+h);await pg.wait_for_timeout(wait);await pg.screenshot(path='s-'+n+'.png',full_page=full)
    sel=sys.argv[1] if len(sys.argv)>1 else 'all'
    if sel in('all','patient'):
      pg=await page(False)
      await go(pg,'','p01-landing',True)
      await go(pg,'#find','p01b-find',True)
      await go(pg,'#d/p1','p01c-doctor',True)
      await go(pg,'#login','p01d-login')
      await go(pg,'#c/portmore-family-medical-1136','p02-clinic',True)
      await pg.click('[data-bk=start]');await pg.wait_for_timeout(300);await pg.click('[data-type=v1]');await pg.wait_for_timeout(200);await pg.click('[data-prov=p1]');await pg.wait_for_timeout(200);await pg.screenshot(path='s-p03-type.png')
      await pg.click('[data-bk=next]');await pg.wait_for_timeout(600);await pg.click('.day:not([disabled]) >> nth=1');await pg.wait_for_timeout(500);await pg.click('.time >> nth=2');await pg.wait_for_timeout(200);await pg.screenshot(path='s-p04-time.png')
      await pg.click('[data-bk=next]');await pg.wait_for_timeout(300)
      await pg.fill('#f-n','Andre Campbell');await pg.fill('#f-d','1988-03-14');await pg.fill('#f-p','876 555 1234');await pg.fill('#f-e','andre@mail.jm');await pg.screenshot(path='s-p05-details.png')
      await pg.click('[data-bk=next]');await pg.wait_for_timeout(300);await pg.fill('[data-a=reason]','Pain in lower back after lifting');await pg.screenshot(path='s-p06-form.png',full_page=True)
      await pg.click('[data-bk=next]');await pg.wait_for_timeout(300);await pg.check('#cn');await pg.fill('#sig','Andre Campbell');await pg.wait_for_timeout(200);await pg.screenshot(path='s-p07-sign.png',full_page=True)
      await pg.click('[data-bk=book]');await pg.wait_for_timeout(900);await pg.screenshot(path='s-p08-booked.png',full_page=True)
      await go(pg,'#me','p09-me',True)
      pg2=await page(False,extra="window.__vstatus='done'")
      await go(pg2,'#v/tok1','p10-receipt',True)
    if sel in('all','staff'):
      pg=await page(True)
      for h,n in [('#app/today','s01-today'),('#app/calendar','s02-calendar'),('#app/patients','s03-patients'),('#app/file/f2','s04-file'),('#app/dashboard','s06-dashboard'),('#app/more','s07-more'),('#app/team','s08-team'),('#app/settings','s09-settings'),('#app/forms','s10-forms'),('#app/activity','s11-log')]:
        await go(pg,h,n,full=n in('s01-today','s09-settings','s04-file'))
      await pg.goto('https://app.test/#app/file/f2');await pg.wait_for_timeout(600);await pg.click('[data-ftab=forms]');await pg.wait_for_timeout(500);await pg.screenshot(path='s-s05-forms.png',full_page=True)
      await pg.goto('https://app.test/#app/today');await pg.wait_for_timeout(700);await pg.click('[data-ttab=waiting]');await pg.wait_for_timeout(500);await pg.click('[data-co]');await pg.wait_for_timeout(500);await pg.screenshot(path='s-s12-checkout.png')
      await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);await pg.click('[data-new=book] >> nth=0');await pg.wait_for_timeout(700);await pg.screenshot(path='s-s13-book.png')
      pgd=await page(True,1366,860)
      for h,n in [('#app/today','d01-today'),('#find','d00-find'),('#app/patients','d03-patients'),('#app/file/f2','d04-file'),('#app/calendar','d02-cal')]:
        await go(pgd,h,n)
      await pgd.click('[data-cview=week]');await pgd.wait_for_timeout(500);await pgd.screenshot(path='s-d05-week.png')
      pgm=await page(True,extra="window.__match=1")
      await go(pgm,'#app/file/f2','s14-match')
    await b.close()
asyncio.run(main())
print('ERRORS:',errs[:10])

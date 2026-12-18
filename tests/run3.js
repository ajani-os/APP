const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../dist/index.html','utf8').replace(/<script src="https:\/\/cdn[^>]*><\/script>/,'<script>'+fs.readFileSync(__dirname+'/mock.js','utf8')+'</script>');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function boot(session,hash='',pre=''){
  const errs=[];
  const dom=new JSDOM(html,{url:'https://app.test/'+hash,runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){
    w.__session=session;w.scrollTo=()=>{};w.prompt=()=>'ok';w.navigator.clipboard={writeText:async()=>{}};w.URL.createObjectURL=()=>'blob:x';w.URL.revokeObjectURL=()=>{};
    w.navigator.geolocation={getCurrentPosition:(ok)=>ok({coords:{latitude:18,longitude:-76.7}})};
    if(pre)w.localStorage.setItem('lineup.welcomed','1');
    w.addEventListener('error',e=>errs.push(e.message));}});
  const w=dom.window;w.console.error=(...a)=>errs.push(a.join(' '));
  await sleep(200);return {w,d:w.document,errs,go:async h=>{w.location.hash=h;await sleep(200)},click:async sel=>{const el=typeof sel==='string'?w.document.querySelector(sel):sel;if(!el)throw new Error('missing '+sel);el.click();await sleep(180)},text:()=>w.document.getElementById('app').textContent.replace(/\s+/g,' ')};
}
const ok=(c,m)=>{console.log(c?'ok  ':'FAIL:',m);if(!c)process.exitCode=1};
(async()=>{
  let A=await boot(null);
  ok(A.text().includes('the fair way')&&A.d.getElementById('getstarted'),'first open shows the welcome screen');
  await A.click('#getstarted');ok(A.text().includes('Find the perfect stylist'),'Get started goes to marketplace home');
  ok(A.d.querySelectorAll('.cat').length===10,'10 categories');ok(A.d.querySelectorAll('#tabbar a').length===5,'5 tabs in the pill bar');
  await sleep(200);ok(A.d.querySelector('.bento2')&&A.text().includes('Verified'),'recommended bento card with verified');
  ok(A.text().includes('2 waiting'),'live wait strip');
  await A.click('[data-hcat="braids"]');await sleep(150);ok(A.w.location.hash==='#explore'&&A.w.CALLS.filter(c=>c[1]==='discover').pop()[2].p_category==='braids','category opens explore filtered');
  ok(A.text().includes('On time 95%')&&A.text().includes('Running 15 min behind'),'cards show on-time score and running late');
  await A.click('[data-flt="verified"]');ok(A.d.querySelectorAll('#cards .bc').length===1,'verified filter');
  await A.go('#b-s1');await sleep(200);ok(A.d.querySelector('.dhero')&&A.text().includes('On-Time Promise')&&A.text().includes('Get a quote'),'stylist page with hero, promise and quote');
  ok(A.text().includes('From J$8,000'),'service from price with options');
  await A.click('[data-booksvc="v3"]');ok(A.d.getElementById('bsheet').classList.contains('open')&&A.text().includes('Length and size'),'booking a service with options asks for length');
  ok(!A.d.getElementById('slots'),'no times until an option is picked');
  await A.click('[data-var="Waist, medium"]');await sleep(150);ok(A.w.CALLS.some(c=>c[1]==='get_slots'&&c[2].p_variant==='Waist, medium'),'slots use the chosen option');
  await A.click('[data-time]');ok(A.text().includes('J$12,500')&&A.text().includes('Bring 6 packs'),'details show locked price and prep checklist');
  A.d.getElementById('cp').value='8765551234';await A.click('#confirm');await sleep(150);
  ok(A.w.CALLS.some(c=>c[1]==='book_as_guest'&&c[2].p_variant==='Waist, medium'),'guest booking sends option');ok(A.text().includes("You're booked"),'booked');
  await A.go('#s-demo-barbershop');await sleep(200);ok(A.text().includes("Who's in today")&&A.text().includes('Prices'),'shop page with team and prices');
  await A.go('#quote-b1');ok(A.text().includes('Sign in first'),'quotes need sign-in');
  await A.go('#inbox');ok(A.text().includes('Sign in'),'inbox signed out');
  ok(A.errs.length===0,'no errors (client signed out) '+A.errs.join(' | '));

  let B=await boot({user:{id:'u1',email:'ajani@test.com'}},'#home');await sleep(300);
  ok(B.text().includes('Hello, Ajani')&&B.text().includes('running about 20 min behind')&&B.text().includes('in credit')&&B.text().includes('Your quote is ready'),'signed-in home: late alert, credit, quote ready');
  ok(B.d.querySelector('#tabbar .dotn'),'unread dot on inbox tab');
  await B.go('#inbox');await sleep(200);ok(B.text().includes('Alerts')&&B.text().includes('Goddess locs')&&B.text().includes('Demo Barbershop'),'inbox: alerts, quotes, threads');
  ok(B.w.CALLS.some(c=>c[1]==='mark_notifications_read'),'alerts marked read');
  await B.go('#t-th1');await sleep(300);ok(B.d.querySelector('.quotec')&&B.text().includes('Book at this price')&&B.d.querySelector('.msg img'),'chat shows quote card and photos');
  B.d.getElementById('chatin').value='See you Saturday';B.d.getElementById('composer').dispatchEvent(new B.w.Event('submit',{bubbles:true,cancelable:true}));await sleep(150);
  ok(B.w.CALLS.some(c=>c[1]==='send_message'&&c[2].p_body==='See you Saturday'),'send message');
  await B.go('#q-qr1');await sleep(250);ok(B.text().includes('Locked price')&&B.text().includes('J$15,000'),'quote page');
  await B.click('[data-qtime]');await B.click('#qbook');await sleep(150);ok(B.w.CALLS.some(c=>c[1]==='book_quote'),'book quote at locked price');
  await B.go('#quote-b1~s1');await sleep(200);ok(!!B.d.getElementById('qf-what'),'quote form');
  B.d.getElementById('qf-what').value='Boho braids';await B.click('[data-qlen="Waist"]');await B.click('#qf-send');await sleep(150);
  ok(B.w.CALLS.some(c=>c[1]==='request_quote'&&c[2].p_length==='Waist'&&c[2].p_service_hint==='Boho braids'),'quote request sent');
  await B.go('#bookings');await sleep(250);ok(B.text().includes('On-Time Promise credit')&&B.text().includes('running about 20 min behind'),'bookings: credit and late notice');
  await B.go('#b-s1');await sleep(250);await B.click('#msgpro');await sleep(150);ok(B.w.location.hash==='#t-th1','Message opens thread');

  await B.go('#dashboard');await sleep(300);ok(B.d.querySelectorAll('[data-ptab]').length===5&&B.text().includes('Running late?'),'pro mode: 5 tabs and running late control');
  await B.click('[data-late="20"]');ok(B.w.CALLS.some(c=>c[1]==='set_running_late'&&c[2].p_min===20),'set running late');
  ok(B.text().includes('J$500 credit'),'client credit shown on appointment');
  const st=B.d.querySelector('[data-start]');if(st){await B.click(st);ok(B.w.CALLS.some(c=>c[1]==='start_service'),'start service')}
  await B.go('#dashboard');await sleep(300);const cr=B.d.querySelector('[data-credit]');if(cr){await B.click(cr);ok(B.w.CALLS.some(c=>c[1]==='apply_credit'),'apply credit')}
  await B.click('[data-ptab="inbox"]');await sleep(250);ok(B.text().includes('Quote requests')&&B.text().includes('Boho braids'),'pro inbox shows quote requests');
  B.d.getElementById('qp-qr2').value='14000';await B.click('[data-sendq="qr2"]');ok(B.w.CALLS.some(c=>c[1]==='send_quote'&&c[2].p_price===14000),'send quote');
  await B.click('[data-ptab="more"]');await sleep(150);await B.click('[data-tab="services"]');await sleep(200);ok(B.text().includes('3 on your menu')||B.text().includes('options'),'services list');
  await B.click('[data-editsvc="v3"]');await sleep(100);ok(B.d.querySelectorAll('[data-vl]').length===2,'service editor shows options');
  await B.click('#se-addvar');const vl=B.d.querySelectorAll('[data-vl]');vl[2].value='Mid-back, small';B.d.querySelectorAll('[data-vp]')[2].value='14000';
  await B.click('#se-save');await sleep(100);ok(B.w.CALLS.some(c=>c[1]==='services'&&c[2]==='update'&&c[3].variants.length===3&&c[3].prep),'service saved with 3 options and prep');
  await B.click('[data-ptab="more"]');await sleep(150);await B.click('[data-tab="profile"]');await sleep(200);ok(B.text().includes('On-Time Promise')&&B.text().includes('Verified badge'),'profile: promise and verified');
  await B.click('[data-bcat="nails"]');await B.click('#saveshop');ok(B.w.CALLS.some(c=>c[1]==='businesses'&&c[2]==='update'&&c[3].categories.includes('nails')&&c[3].ontime_promise===true),'shop saved with categories and promise');
  ok(B.errs.length===0,'no errors (signed in) '+B.errs.join(' | '));
})();

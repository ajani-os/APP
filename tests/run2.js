const {JSDOM}=require('jsdom');const fs=require('fs');
const html=fs.readFileSync(__dirname+'/../dist/index.html','utf8').replace(/<script src="https:\/\/cdn[^>]*><\/script>/,'<script>window.__noShop=1;'+fs.readFileSync(__dirname+'/mock.js','utf8')+'</script>');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const ok=(c,m)=>{console.log(c?'ok  ':'FAIL:',m);if(!c)process.exitCode=1};
(async()=>{
  const errs=[];const dom=new JSDOM(html,{url:'https://lineup.test/?ref=AB12CD#join',runScripts:'dangerously',beforeParse(w){w.__session={user:{id:'u1',email:'n@x.co'}};w.scrollTo=()=>{};w.addEventListener('error',e=>errs.push(e.message));w.navigator.geolocation={getCurrentPosition:ok=>ok({coords:{latitude:18.01,longitude:-76.74}})}}});
  const w=dom.window,d=w.document;await sleep(250);
  const set=(id,v)=>{const e=d.getElementById(id);e.value=v;e.dispatchEvent(new w.Event('input',{bubbles:true}));e.dispatchEvent(new w.Event('change',{bubbles:true}))};
  ok(d.querySelectorAll('#tabbar a').length===4,'tab bar for a new user');
  ok(!!d.getElementById('j-shop'),'step 1 shows');ok(d.getElementById('j-ref').value==='AB12CD','referral code prefilled from link');
  d.getElementById('jnext').click();await sleep(50);ok(d.getElementById('jerr').textContent.includes('shop name'),'validation');
  set('j-shop','Clean Cuts');set('j-name','Andre');set('j-phone','876 555 0101');set('j-area','Mona');d.getElementById('jloc').click();await sleep(30);
  d.querySelector('[data-jcat="nails"]').click();await sleep(30);
  d.getElementById('jnext').click();await sleep(50);ok(d.querySelectorAll('[data-sn]').length===3&&d.querySelector('[data-sn]').value==='Gel manicure','step 2 with nails presets');
  d.getElementById('jnext').click();await sleep(50);ok(!!d.getElementById('publish'),'step 3');
  d.getElementById('publish').click();await sleep(400);
  const c=w.CALLS.find(x=>x[1]==='create_business');ok(c&&c[2].p_category==='nails'&&c[2].p_referral_code==='AB12CD'&&c[2].p_lat===18.01&&c[2].p_hours.length===5,'create_business called with everything');
  ok(errs.length===0,'no errors '+errs.join('|'));
})();

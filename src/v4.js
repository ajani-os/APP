/* ================= v4: teal brand, light/dark switch, onboarding, team, availability, booking flow, dashboard, subscription ================= */
const SUBTABS=['services','profile','plan','team','availability'];
const PRICE={month:24.99,year:249.90,founding:19.99};
const usd=n=>'US$'+Number(n).toFixed(2);
IC.dash=IC.earnings;IC.cal=IC.schedule;
const V4I={
 bolt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
 users:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M17 14.5c2.4 0 4 1.5 4.6 4"/></svg>',
 cash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6L12 16.8 6.6 19.6l1.1-6L3.2 9.4l6.1-.8z"/></svg>',
 userplus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="10" cy="8" r="4"/><path d="M2.5 21c.9-4 4-6.5 7.5-6.5 1.6 0 3 .4 4.2 1.2M19 14v6M16 17h6"/></svg>',
 noshow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 8.5 7 7M15.5 8.5l-7 7"/></svg>',
 up:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16l6-6 4 4 6-6M14 8h6v6"/></svg>',
 down:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8l6 6 4-4 6 6M14 16h6v-6"/></svg>',
 check:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
 sun:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
 moon:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>',
 auto:'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>',
 qr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20v1M20 14v1"/></svg>',
 gift:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8S10.5 3 8 3.5 7 8 12 8zM12 8s1.5-5 4-4.5S17 8 12 8z"/></svg>',
 crown:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z"/></svg>',
 shop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3M9 20v-5h6v5"/></svg>',
 me:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.2 4.2-6.5 8-6.5s7 2.3 8 6.5"/></svg>',
 key:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="8" cy="15" r="4.5"/><path d="m11.5 11.5 9-9M17 6l3 3M15 8l2 2"/></svg>',
 phone:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>',
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>'};
const XI='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const PIN='<svg class="pin" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.6-7-12a7 7 0 0 1 14 0c0 5.4-7 12-7 12z"/><circle cx="12" cy="9" r="2.6"/></svg>';
const WORDPATH=/*WORDMARK*/''/*END*/;
const MARK=(h=28)=>`<img class="bmark" src="/brand/mark.svg" alt="" width="${Math.round(h*233/216)}" height="${h}">`;
const WORD=(h=22)=>WORDPATH?`<svg class="bword" viewBox="276 38 666 170" height="${h}" width="${Math.round(h*666/170)}" fill="currentColor" role="img" aria-label="${esc(BRAND.name)}"><path d="${WORDPATH}"/></svg>`:`<b>${esc(BRAND.name)}</b>`;
const GRID='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></svg>';
const sv18=(s,w=18)=>s.replace('<svg','<svg width="'+w+'" height="'+w+'"');

/* ---------- Light / dark / system ---------- */
const MQ=new WeakMap();
function applyTheme(mode){
  mode=mode||LS.get('lineup.theme','system');
  try{for(const ss of document.styleSheets){let R;try{R=ss.cssRules}catch(e){continue}
    for(const r of R){if(!r.media||!r.cssRules)continue;if(!MQ.has(r))MQ.set(r,r.media.mediaText);const o=MQ.get(r);if(!/prefers-color-scheme:\s*dark/.test(o))continue;
      r.media.mediaText=mode==='dark'?'all':mode==='light'?'not all':o}}}catch(e){}
  document.documentElement.dataset.theme=mode;
  const dark=mode==='dark'||(mode==='system'&&window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content',dark?'#0E1312':'#F6F5F1');
}
const themeSeg=()=>{const cur=LS.get('lineup.theme','system');return `<div class="seg3" role="group" aria-label="Appearance">${[['system','Auto',V4I.auto],['light','Light',V4I.sun],['dark','Dark',V4I.moon]].map(([v,n,i])=>`<button data-theme-set="${v}" aria-pressed="${cur===v}">${i}<span>${n}</span></button>`).join('')}</div>`};
applyTheme();

/* ---------- Generic bottom sheet (used for every pop-up: one card, one main button) ---------- */
function vsheet(html,cls=''){
  closeV();const d=document.createElement('div');d.className='vs '+cls;
  d.innerHTML=`<div class="vs-bg" data-vclose></div><div class="vs-card" role="dialog" aria-modal="true"><div class="grab"></div><button class="vs-x" data-vclose aria-label="Close">${XI}</button><div class="vs-in">${html}</div></div>`;
  document.body.appendChild(d);document.body.classList.add('sheet-open');requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('open')));buzz();return d;
}
function closeV(){document.querySelectorAll('.vs').forEach(x=>x.remove());if(!document.getElementById('bsheet')?.classList.contains('open'))document.body.classList.remove('sheet-open')}

/* ---------- Availability status ---------- */
const STATUS={open:['Available now','ok'],walkins:['Walk-ins welcome','ok'],busy:['With a client','busy'],break:['On a break','busy'],closed:['Off today','off'],away:['Away','off']};
function effStatus(s){let v=s?.live_status||'open';if(s?.status_until&&new Date(s.status_until)<Date.now()&&['busy','break','away','closed'].includes(v))v='open';return v}
function statusTxt(waiting,late,status,open,until){
  if(late)return `Running ${late} min behind`;
  const u=until&&new Date(until)>Date.now()?until:null;
  if(status==='away')return u?'Away until '+dayLabel(ymd(u)):'Away';
  if(!open||status==='closed')return u&&status==='closed'?'Off today, back '+dayLabel(ymd(u)).toLowerCase():'Closed now';
  if(status==='break')return u?'On a break, back at '+tl(u):'On a break';
  if(status==='busy')return waiting?`With a client · ${waiting} waiting`:u?'With a client until '+tl(u):'With a client';
  if(waiting)return `${waiting} in the queue`;
  return status==='walkins'?'Walk-ins welcome':'Available now';
}
const stDot=v=>`<span class="sdot ${STATUS[v]?.[1]||'ok'}"></span>`;
function statusSheet(){
  const me=S.staff.find(x=>x.id===chair());if(!me){toast('Pick a team member first.');return}
  const cur=effStatus(me),late=me.running_late_at&&Date.now()-new Date(me.running_late_at)<3*36e5?me.running_late_min:0;
  const opt=(v,sub,extra='')=>`<button class="stopt${cur===v?' on':''}" data-vst="${v}" ${extra}>${stDot(v)}<span><b>${STATUS[v][0]}</b><small>${sub}</small></span>${cur===v?V4I.check:''}</button>`;
  vsheet(`<h2>${esc(firstName(me.display_name))}'s status</h2><p class="note" style="margin:-4px 0 14px">Clients see this on your profile and in search.</p>
   <div class="stlist">${opt('open','Taking bookings and walk-ins')}${opt('walkins','Prefer walk-ins right now')}${opt('busy','Shows your queue, clears in 1 hour','data-min="60"')}</div>
   <p class="vlabel">On a break</p><div class="pillrow">${[15,30,45,60].map(n=>`<button data-vst="break" data-min="${n}">${n} min</button>`).join('')}</div>
   <p class="vlabel">Running late</p><div class="pillrow">${[0,10,20,30,45].map(n=>`<button data-late="${n}" data-vlate="1" aria-pressed="${late===n||(!late&&!n)}">${n?n+' min':'On time'}</button>`).join('')}</div><p class="note small" style="margin:6px 0 0">Clients booked in the next 4 hours are told right away.</p>
   <div class="stlist" style="margin-top:16px">${opt('closed','No online bookings for the rest of today','data-min="eod"')}</div>
   <p class="vlabel">Away (vacation, sick day, course)</p><div class="awayrow"><input type="date" id="vaway" min="${ymd()}" value="${ymd(dayAt(3))}" aria-label="Away until"><button class="pri" data-vst="away">Set away</button></div>
   <p class="note small" style="margin:6px 0 0">Blocks your calendar until that date. Existing bookings stay, so message clients if you need to move them.</p>`);
}
async function setStatus(v,minArg,btn){
  const me=S.staff.find(x=>x.id===chair());if(!me)return;
  let min=minArg?+minArg:null,note=null;
  if(minArg==='eod'){const p=jp(Date.now());min=Math.max(5,(23-p.h)*60+(60-p.mi))}
  if(v==='away'){const d=document.getElementById('vaway').value;if(!d||d<ymd()){toast('Pick the date you\'re back.');return}
    const end=new Date(new Date(iso(d,'00:00')).getTime()+864e5);min=Math.ceil((end-Date.now())/6e4);
    await q(sb.from('time_off').insert({staff_id:me.id,starts_at:new Date().toISOString(),ends_at:end.toISOString(),reason:'Away'}));}
  busy(btn,true);
  await rpc('set_my_status',{p_staff:me.id,p_status:v,p_minutes:min,p_note:note});
  me.live_status=v;me.status_until=min?new Date(Date.now()+min*6e4).toISOString():null;me.accepts_walkins=v!=='closed'&&v!=='away';
  closeV();buzz();toast('Clients now see: '+statusTxt(0,0,v,true,me.status_until));pane();
}

/* ---------- Get the app card (device aware, benefit led) ---------- */
function installCard(){return ''}

function howInstall(){
  const ios=isIOS();
  const steps=ios?[[V4I.share,'Tap the Share button','At the bottom of Safari (or top right on iPad).'],[V4I.plus,'Tap "Add to Home Screen"','Scroll down the list a little to find it.'],[V4I.check,'Tap "Add"','The '+BRAND.name+' icon appears on your home screen.']]
   :[[IC.more.replace('<svg','<svg style="transform:rotate(90deg)"'),'Open your browser menu','The three dots at the top right in Chrome.'],[V4I.phone,'Tap "Install app" or "Add to Home screen"','The wording depends on your phone.'],[V4I.check,'Confirm','The '+BRAND.name+' icon appears with your other apps.']];
  vsheet(`<div class="ga-icon big"><img src="/icons/icon-192.png" alt=""></div><h2 class="center">Add ${esc(BRAND.name)} to your home screen</h2>
   <ol class="howlist">${steps.map(([i,t,s],n)=>`<li><span class="hn">${n+1}</span><span class="hi">${sv18(i,22)}</span><div><b>${t}</b><small>${s}</small></div></li>`).join('')}</ol>
   ${ios&&!/safari/i.test(navigator.userAgent)||/crios|fxios/i.test(navigator.userAgent)?'<p class="note small center">On iPhone this works in Safari. Open this page in Safari first.</p>':''}
   <button class="pri wide" data-vclose>Got it</button>`);
}

/* ---------- Account (Profile tab) ---------- */
async function accountView(){
  const legalRows=`<a class="rowlink" href="#pricing"><span><b>Pricing for businesses</b></span>${IC.chev}</a><a class="rowlink" href="#privacy"><span><b>Privacy</b></span>${IC.chev}</a><a class="rowlink" href="#terms"><span><b>Terms</b></span>${IC.chev}</a>`;
  const bizCard=`<div class="group" style="margin-top:22px"><a class="rowlink" href="#join"><span class="mic">${sv18(V4I.shop,20)}</span><span><b>Do hair, nails or lashes?</b><span class="note small">List your business on ${esc(BRAND.name)}</span></span>${IC.chev}</a><a class="rowlink" href="#jointeam"><span class="mic">${sv18(V4I.key,20)}</span><span><b>Join the shop you work at</b><span class="note small">Use the code from your shop owner</span></span>${IC.chev}</a></div>`;
  const looks=`<h2 class="sh">Appearance</h2>${themeSeg()}`;
  if(!S.session){
    app.innerHTML=`<section class="view wrap"><div class="signcard"><h2>Sign in to ${esc(BRAND.name)}</h2><p class="note">Keep your bookings in one place, save your favourite pros and message them.</p><div class="row"><a class="btn pri" href="#signin">Sign in</a><a class="btn" href="#signup">Create account</a></div></div>
     <div data-install-slot="card">${installCard('card')}</div>${looks}${bizCard}
     ${FOOT()}</section>`;return;
  }
  const pr=S.profile||{};
  app.innerHTML=`<section class="view wrap">
   <div class="me-card"><span class="av">${avatar(pr.full_name||S.session.user.email,pr.photo_url,uid())}</span><div><b>${esc(pr.full_name||'Your account')}</b><span class="note small">${esc(S.session.user.email)}</span></div></div>
   <div data-install-slot="card">${installCard('card')}</div>
   ${S.shops?.length?`<a class="rowlink pro" href="#dashboard"><span class="ic">${IC.dash}</span><span><b>Business mode</b><span class="note small">${esc(S.shops.map(x=>x.shop.name).join(', '))}</span></span>${IC.chev}</a>`:''}
   <h2 class="sh">Your details</h2><div class="box" style="margin-top:0"><div class="two"><div><label for="s-name" style="margin-top:0">Full name</label><input id="s-name" value="${esc(pr.full_name||'')}" autocomplete="name"></div><div><label for="s-phone" style="margin-top:0">WhatsApp number</label><input id="s-phone" inputmode="tel" value="${esc(pr.phone||'')}" autocomplete="tel"></div>
    <div><label for="s-area">Your area</label><select id="s-area"><option value="">Not set</option>${AREAS.map(a=>`<option ${pr.home_area===a?'selected':''}>${a}</option>`).join('')}</select></div></div>
    <button class="pri" id="saveme" style="margin-top:16px">Save</button></div>
   ${looks}
   <h2 class="sh">Notifications</h2><div class="box" style="margin-top:0;padding-block:6px">${[['notif_reminders','Booking reminders','Before each booking'],['notif_due_cut','Time to rebook','A nudge when you\'re usually due, at most once a cycle'],['notif_open_chair','Open slot alerts','When a pro you saved has a gap today'],['notif_marketing','News and offers','Off unless you turn it on']].map(([k,l,s])=>`<div class="setrow"><div><b>${l}</b><span class="note">${s}</span></div><label class="sw"><input type="checkbox" data-pref="${k}" ${pr[k]?'checked':''} aria-label="${l}"><span></span></label></div>`).join('')}</div>
   ${S.shops?.length?'':bizCard}
   ${S.profile?.role==='admin'?`<div class="group" style="margin-top:22px"><a class="rowlink" href="#admin"><span class="mic">${sv18(V4I.key,20)}</span><span><b>Admin</b><span class="note small">Businesses, badges and subscriptions</span></span>${IC.chev}</a></div>`:''}
   <h2 class="sh">Your data</h2><div class="group"><button class="rowlink" id="export"><span><b>Download my data</b></span>${IC.chev}</button><button class="rowlink" id="signout"><span><b>Sign out</b></span></button><button class="rowlink" id="delacct"><span><b style="color:var(--warn)">Delete my account</b></span></button></div>
   ${FOOT()}</section>`;
}

/* ---------- Business set-up wizard: one topic per screen, live preview ---------- */
J.kind=J.kind||'shop';
const JSTEPS=['Get started','About you','Where to find you','Services','Hours'];
function join(){
  if(!S.session){UI.authNext='#join';app.innerHTML=`<section class="view wrap"><div class="onb-intro"><div class="ga-icon big"><img src="/icons/icon-192.png" alt=""></div><h1>Open your business on ${esc(BRAND.name)}.</h1><p class="lead">Create your free account first. Then set up takes about 3 minutes, and your first 7 days are free.</p><a class="btn pri wide" href="#signup">Create account</a><a class="btn wide" href="#signin" style="margin-top:10px">I already have an account</a></div></section>`;return}
  if(S.shops?.length&&!UI.another){location.hash='#dashboard';return}
  if(!J.name&&S.profile?.full_name)J.name=S.profile.full_name;if(!J.phone&&S.profile?.phone)J.phone=S.profile.phone;
  const ref=new URLSearchParams(location.search).get('ref');if(ref&&!J.ref)J.ref=ref;
  if(!UI.jstep||UI.jstep>5)UI.jstep=1;
  app.innerHTML=`<section class="view wrap onb"><div class="onb-prog"><div class="pbar"><i id="jbar"></i></div><span id="jlbl"></span></div>
   <div class="build"><div class="form onb-form"><div id="jbody"></div></div><div class="side"><p class="note" style="margin:0 0 10px">How clients will see you</p><div id="prev"></div></div></div></section>`;
  jbody();preview();
}
function jbody(){
  const st=UI.jstep,el=document.getElementById('jbody');if(!el)return;
  document.getElementById('jbar').style.width=(st/5*100)+'%';document.getElementById('jlbl').textContent=`Step ${st} of 5 · ${JSTEPS[st-1]}`;
  document.querySelector('.onb .side').style.display=st===1?'none':'';
  const solo=J.kind==='solo';
  if(st===1)el.innerHTML=`<h1 class="onb-h">How do you work?</h1><p class="lead">You can add a team later.</p>
    <div class="kindlist">
     <button class="kindopt" data-jkind="shop" aria-pressed="${J.kind==='shop'}"><i>${V4I.shop}</i><span><b>I own a shop or salon</b><small>Add your team. Each person gets their own calendar and login.</small></span></button>
     <button class="kindopt" data-jkind="solo" aria-pressed="${J.kind==='solo'}"><i>${V4I.me}</i><span><b>I work for myself</b><small>From home, a rented chair, or I go to clients.</small></span></button>
     <a class="kindopt" href="#jointeam"><i>${V4I.key}</i><span><b>I work at a shop</b><small>Got an invite code from the owner? Join their team.</small></span></a></div>`;
  if(st===2)el.innerHTML=`<h1 class="onb-h">${solo?'Tell clients about you':'Tell clients about your shop'}</h1><p class="lead">Pick everything you offer. The first one is your main type.</p>
    <div class="catgrid">${CATS.map(([v,n])=>`<button type="button" data-jcat="${v}" aria-pressed="${(J.cats||[J.cat]).includes(v)}" class="${J.cat===v?'main':''}"><i>${CAT_IC[v]||''}</i>${n}</button>`).join('')}</div>
    <label for="j-shop">${solo?'Business name (or just your name)':'Shop or salon name'}</label><input id="j-shop" data-j="shop" value="${esc(J.shop)}" placeholder="${solo?'Braids by Shanice':'Fresh Cuts Studio'}">
    <label for="j-name">Your name (what clients see)</label><input id="j-name" data-j="name" value="${esc(J.name)}" autocomplete="name" placeholder="Shanice">`;
  if(st===3)el.innerHTML=`<h1 class="onb-h">Where can clients find you?</h1><p class="lead">Your number stays private until someone books.</p>
    <label for="j-phone">WhatsApp number</label><input id="j-phone" data-j="phone" inputmode="tel" value="${esc(J.phone)}" placeholder="876 555 0123">
    <label for="j-area">Area</label><select id="j-area" data-j="area"><option value="">Pick your area</option>${AREAS.map(a=>`<option ${a===J.area?'selected':''}>${a}</option>`).join('')}</select>
    <label for="j-addr">Address <span class="note">(optional)</span></label><input id="j-addr" data-j="addr" value="${esc(J.addr)}" placeholder="Shop 6, Papine Square">
    <div class="row" style="margin-top:12px"><button type="button" class="mini" id="jloc">${PIN}${J.lat?'Location saved':'Use my location'}</button><span class="note small" id="jlocmsg">Helps people nearby find you.</span></div>
    <div class="setrow"><div><b>I also go to clients</b><span class="note">House calls, hotels and events</span></div><label class="sw"><input type="checkbox" id="j-mobile" ${J.mobile?'checked':''} aria-label="I also go to clients"><span></span></label></div>
    <label for="j-ref">Referral code <span class="note">(optional)</span></label><input id="j-ref" data-j="ref" value="${esc(J.ref)}" placeholder="From the shop that sent you" style="text-transform:uppercase">`;
  if(st===4)el.innerHTML=`<h1 class="onb-h">Your services and prices</h1><p class="lead">We filled in common ones for ${esc((CATS.find(c=>c[0]===J.cat)||['',''])[1].toLowerCase())}. Edit, remove or add your own. Add length and size options later.</p>${SVH}<div id="svs">${svRow(J.services)}</div><button type="button" id="addsv" class="mini" style="margin-top:10px">+ Add a service</button>`;
  if(st===5)el.innerHTML=`<h1 class="onb-h">When do you work?</h1><p class="lead">Clients can only book inside these hours. Add breaks and days off any time.</p>
    <label>Working days</label>${dayChips(J.days,'data-wd')}
    <div class="two"><div><label for="j-open">Opens</label><input id="j-open" type="time" step="1800" data-j="open" value="${J.open}"></div><div><label for="j-close">Closes</label><input id="j-close" type="time" step="1800" data-j="close" value="${J.close}"></div></div>
    <div class="trialnote">${sv18(V4I.gift,22)}<div><b>Your first 7 days are free.</b><span>Everything included. Finish your profile for 7 more free days.${IOS_APP?'':` Then ${usd(PRICE.month)}/month, or keep your account and stop any time.`}</span></div></div>`;
  el.innerHTML+=`<p class="err" id="jerr" role="alert"></p><div class="navb">${st>1?'<button type="button" id="jback">Back</button>':'<span></span>'}${st<5?`<button class="pri" type="button" id="jnext"${st===1&&!J.kindSet?' disabled':''}>Continue</button>`:'<button class="pri" type="button" id="publish">Open my business</button>'}</div>`;
  el.classList.remove('reveal');void el.offsetWidth;el.classList.add('reveal');window.scrollTo({top:0,behavior:'instant'});
}
function preview(){const el=document.getElementById('prev');if(!el)return;const sv=cleanSv(J.services),cat=(CATS.find(c=>c[0]===J.cat)||['',''])[1];
  el.innerHTML=`<div class="pvcard"><div class="pv-hero">${art(J.name||J.shop||'You','preview')}<span class="pv-st">${stDot('open')}${J.days.length?'Available now':'Add working days'}</span></div>
   <div class="pv-body"><span class="note small">${esc(J.shop.trim()||(J.kind==='solo'?'Your business':'Your shop'))}${J.area?' · '+esc(J.area):''}</span><h3>${esc(J.name.trim()||'Your name')}</h3>
   <div class="pv-tags"><span>${esc(cat.replace(/s$/,''))}</span>${J.mobile?'<span>Comes to you</span>':''}<span>New</span></div>
   ${sv.slice(0,3).map(s=>`<div class="pv-sv"><span>${esc(s.n)}</span><b>${money(s.p)}</b></div>`).join('')}${sv.length>3?`<p class="note small" style="margin:6px 0 0">+${sv.length-3} more</p>`:''}
   <div class="pv-btn">Book</div></div></div>`}
function jcheck(){
  const err=document.getElementById('jerr'),f=m=>{err.textContent=m;return false};
  if(UI.jstep===1&&!J.kindSet)return f('Pick one to continue.');
  if(UI.jstep===2){if(J.shop.trim().length<2)return f(J.kind==='solo'?'Add a business name, or just your name.':'Add your shop name.');if(J.name.trim().length<2)return f('Add your name as clients will see it.')}
  if(UI.jstep===3){if(J.phone.replace(/\D/g,'').length<7)return f('Add your WhatsApp number.');if(!J.area&&!J.lat)return f('Pick your area so clients can find you.')}
  if(UI.jstep===4){if(!cleanSv(J.services).length)return f('Add at least one service with a price.')}
  if(UI.jstep===5){if(!J.days.length)return f('Pick at least one working day.');if(J.close<=J.open)return f('Closing time must be after opening time.')}
  return true;
}
async function publish(btn){
  if(!jcheck())return;busy(btn,true);
  try{
    const id=await rpc('create_business',{p_name:J.shop.trim(),p_category:J.cat,p_display_name:J.name.trim(),p_phone:J.phone.replace(/\D/g,''),p_area:J.area||null,p_parish:null,p_address:J.addr.trim()||null,p_lat:J.lat,p_lng:J.lng,
      p_services:cleanSv(J.services).map(s=>({name:s.n,price_jmd:s.p,duration_min:s.d})),p_hours:J.days.map(d=>({weekday:d,start:J.open,end:J.close})),p_referral_code:J.ref.trim()||null,p_mobile_service:J.mobile});
    const extra=(J.cats||[]).filter(c=>c!==J.cat);
    await q(sb.from('businesses').update({kind:J.kind,categories:extra}).eq('id',id)).catch(()=>{});
    UI.another=false;await loadMe();await loadShop(id);UI.tab='home';UI.jstep=1;UI.justOpened=1;
    location.hash='#dashboard';
  }catch(e){document.getElementById('jerr').textContent=e.message;busy(btn,false)}
}
function openedSheet(){
  const solo=S.shop.kind==='solo';
  vsheet(`<div class="party">${V4I.check.replace('width="18" height="18"','width="34" height="34"')}</div><h2 class="center">You're open for bookings.</h2>
   <p class="note center">Your free week has started. Three things get your first clients in fast:</p>
   <div class="nextsteps">
    <button data-vqr><i>${sv18(V4I.qr,22)}</i><span><b>Print your QR poster</b><small>Clients scan it at your station and book</small></span>${IC.chev}</button>
    <button id="copyshop"><i>${sv18(V4I.share,22)}</i><span><b>Share your booking link</b><small>Instagram bio and WhatsApp status</small></span>${IC.chev}</button>
    ${solo?`<button data-tab="profile" data-vclose><i>${sv18(I2.camera,22)}</i><span><b>Add your photo and bio</b><small>Profiles with photos get far more bookings</small></span>${IC.chev}</button>`:`<button data-tab="team" data-vclose><i>${sv18(V4I.users,22)}</i><span><b>Invite your team</b><small>Each person gets their own login and calendar</small></span>${IC.chev}</button>`}
   </div><button class="pri wide" data-vclose>Go to my dashboard</button>`);
}

/* ---------- Join a team with an invite code ---------- */
async function joinTeamView(code){
  code=(code||'').toUpperCase();
  if(!S.session){UI.authNext='#jointeam'+(code?'-'+code:'');app.innerHTML=`<section class="view wrap"><div class="onb-intro"><div class="ga-icon big"><i>${V4I.key}</i></div><h1>Join your team.</h1><p class="lead">Sign in or create a free account, then enter the code your shop owner sent you.</p><a class="btn pri wide" href="#signup">Create account</a><a class="btn wide" href="#signin" style="margin-top:10px">I already have an account</a></div></section>`;return}
  app.innerHTML=`<section class="view wrap"><div class="onb-intro" style="text-align:left"><h1 class="onb-h">Join your team</h1><p class="lead">Enter the 6-letter code from your shop owner.</p>
   <div class="codebox"><input id="jt-code" maxlength="6" autocomplete="one-time-code" placeholder="ABC123" value="${esc(code)}" aria-label="Invite code"><button class="pri" data-vcheckcode>Check</button></div><div id="jt-out"></div></div></section>`;
  if(code.length===6)document.querySelector('[data-vcheckcode]').click();
}
async function checkCode(btn){
  const code=document.getElementById('jt-code').value.trim().toUpperCase(),out=document.getElementById('jt-out');
  if(code.length<6){out.innerHTML='<p class="err">Codes have 6 letters and numbers.</p>';return}
  busy(btn,true);const I=await rpc('invite_info',{p_code:code}).catch(e=>({err:e.message}));busy(btn,false);
  if(!I||I.err){out.innerHTML=`<p class="err">${esc(I?.err||'That code wasn\'t found. Check it with your shop owner.')}</p>`;return}
  if(!I.valid){out.innerHTML='<p class="err">That code has been used or has expired. Ask your shop owner for a new one.</p>';return}
  out.innerHTML=`<div class="invcard reveal"><span class="note small">You're joining</span><h2>${esc(I.business)}</h2><span class="note">${esc([I.area,(CATS.find(c=>c[0]===I.category)||['',''])[1]].filter(Boolean).join(' · '))}</span>
   ${I.staff_name?`<p style="margin:14px 0 0">Your spot: <b>${esc(I.staff_name)}</b>. Your calendar and bookings are already there.</p>`:`<label for="jt-name">Your name (what clients see)</label><input id="jt-name" value="${esc(S.profile?.full_name||'')}" placeholder="Shanice">`}
   <label for="jt-title">Your title <span class="note">(optional)</span></label><input id="jt-title" value="${esc(I.title||'')}" placeholder="e.g. Braider and loctician">
   <button class="pri wide" data-vjoin="${esc(code)}" style="margin-top:16px">Join ${esc(I.business)}</button><p class="err" id="jt-err"></p></div>`;
}
async function acceptCode(code,btn){
  busy(btn,true);
  try{const bid=await rpc('accept_staff_invite',{p_code:code,p_display_name:document.getElementById('jt-name')?.value||null,p_title:document.getElementById('jt-title').value||null});
    await loadMe();await loadShop(bid);UI.tab='home';toast('Welcome to the team.');location.hash='#dashboard'}
  catch(e){document.getElementById('jt-err').textContent=e.message;busy(btn,false)}
}

/* ---------- Team (owner) ---------- */
async function pTeam(){
  const owner=S.role==='owner'||S.role==='manager';
  return `<div class="teamhead"><div><h2 style="margin:0">Your team</h2><p class="note" style="margin:2px 0 0">${S.staff.filter(s=>s.active).length} on the team. Everyone is included in your plan.</p></div>${owner?`<button class="pri mini" data-vinvite>${sv18(V4I.userplus,16)} Invite</button>`:''}</div>
   <div class="group">${S.staff.map(s=>`<div class="tmrow"><span class="av">${avatar(s.display_name,s.photo_url,s.id)}</span><div><b>${esc(s.display_name)}</b><span class="note small">${esc(s.title||'Team member')} · ${stDot(effStatus(s))}${esc(STATUS[effStatus(s)][0])}</span></div>
     ${s.user_id?`<span class="tag ok">Has login</span>`:owner?`<button class="mini" data-vinvite="${s.id}">Send login</button>`:'<span class="tag">No login</span>'}</div>`).join('')}</div>
   ${owner?`<div class="box"><h3>Add someone</h3><p class="note">Add them now and send a login code. Or press Invite and let them set up their own profile.</p>
    <div class="two"><div><label for="tm-name">Name</label><input id="tm-name" placeholder="Kerry-Ann"></div><div><label for="tm-title">Title</label><input id="tm-title" placeholder="Stylist"></div></div>
    <button class="pri" data-vaddstaff style="margin-top:14px">Add to team</button></div>`:''}
   <p class="note small" style="margin-top:14px">Team members can manage their own calendar, status and messages. Only owners see the whole shop's money.</p>`;
}
async function inviteSheet(staffId,btn){
  busy(btn,true);let code;
  try{code=await rpc('create_staff_invite',{p_business:S.shop.id,p_staff:staffId||null,p_title:null})}catch(e){toast(e.message);busy(btn,false);return}
  busy(btn,false);const link=location.origin+'/#jointeam-'+code,who=staffId?S.staff.find(s=>s.id===staffId)?.display_name:'';
  const msg=`${who?'Hi '+firstName(who)+', ':''}join ${S.shop.name} on ${BRAND.name} so you can manage your own bookings. Open ${link} or enter code ${code}.`;
  vsheet(`<h2>${who?'Login for '+esc(firstName(who)):'Invite a team member'}</h2><p class="note">Send this code. It works once and lasts 14 days.</p>
   <div class="bigcode">${code.split('').map(c=>`<span>${c}</span>`).join('')}</div>
   <a class="btn pri wide wa" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Send on WhatsApp</a>
   <button class="btn wide" data-vcopy="${esc(link)}" style="margin-top:10px">Copy invite link</button>`);
}

/* ---------- Pro dashboard (stat cards, trend chips, busy hours chart) ---------- */
function rangeDates(r){const t=ymd();
  if(r==='today')return {from:t,to:t,pf:ymd(dayAt(-7)),pt:ymd(dayAt(-7)),lbl:'vs last '+WD[dow(t)]};
  if(r==='month')return {from:ymd(dayAt(-29)),to:t,pf:ymd(dayAt(-59)),pt:ymd(dayAt(-30)),lbl:'vs previous 30 days'};
  return {from:ymd(dayAt(-6)),to:t,pf:ymd(dayAt(-13)),pt:ymd(dayAt(-7)),lbl:'vs previous week'};}
const trend=(a,b,bad)=>{if(!b&&!a)return '';const p=b?Math.round((a-b)/b*100):100;const good=bad?p<=0:p>=0;return `<span class="tchip ${good?'up':'dn'}">${p>=0?V4I.up:V4I.down}${Math.abs(p)}%</span>`};
const fmtK=n=>n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,'')+'M':n>=1e4?Math.round(n/1e3)+'K':n>=1e3?(n/1e3).toFixed(1).replace(/\.0$/,'')+'K':String(n);
async function billing(){try{return UI.bill=await rpc('billing_info',{p_business:S.shop.id})}catch(e){return UI.bill={tier:S.tier,status:S.shop.subscription_status,trial_ends:S.shop.trial_ends,days_left:Math.max(0,Math.ceil((new Date(S.shop.trial_ends)-Date.now())/864e5)),founding:false,checklist:{},bonus_claimed:true,earned:0,bookings:0,is_owner:S.role==='owner'}}}
async function pHome(){
  const r=UI.hr||'week',D=rangeDates(r),staff=UI.view||null;
  const now=new Date().toISOString();
  let nx=sb.from('appointments').select('id, starts_at, service_name, price_jmd, status, client:clients(name), staff:staff(display_name)').eq('business_id',S.shop.id).gte('starts_at',new Date(Date.now()-30*6e4).toISOString()).in('status',['pending','booked','arrived']).order('starts_at').limit(3);
  if(staff)nx=nx.eq('staff_id',staff);
  const [cur,prev,B,N,T,Qs]=await Promise.all([rpc('earnings_summary',{p_business:S.shop.id,p_from:D.from,p_to:D.to,p_staff:staff}),rpc('earnings_summary',{p_business:S.shop.id,p_from:D.pf,p_to:D.pt,p_staff:staff}),billing(),q(nx).catch(()=>[]),rpc('shop_threads',{p_business:S.shop.id}).catch(()=>[]),rpc('shop_quotes',{p_business:S.shop.id}).catch(()=>[])]);
  UI.proUnread=(T||[]).reduce((s,t)=>s+(t.unread||0),0);tabbar('dashboard');
  const me=S.staff.find(x=>x.id===chair()),stv=effStatus(me),late=me&&me.running_late_at&&Date.now()-new Date(me.running_late_at)<3*36e5?me.running_late_min:0;
  const hr=jp(Date.now()).h,greet=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
  const locked=S.tier!=='pro';
  const cards=[[V4I.cash,'Revenue',money(cur.revenue),trend(cur.revenue,prev.revenue),'c1'],[IC.bookings,'Clients served',cur.cuts,trend(cur.cuts,prev.cuts),'c2'],[V4I.userplus,'New clients',cur.new_clients,trend(cur.new_clients,prev.new_clients),'c3'],[V4I.noshow,'No-shows',cur.noshows,trend(cur.noshows,prev.noshows,1),'c4']];
  const H=cur.by_hour||{},hrs=[];for(let h=7;h<=21;h++)hrs.push([h,+(H[h]||0)]);const mx=Math.max(1,...hrs.map(x=>x[1])),top=hrs.reduce((a,b)=>b[1]>a[1]?b:a,[0,0]);
  const hl=h=>(h%12||12)+(h>=12?'pm':'am');
  const tot=me?me.ontime_count+me.late_count+me.pro_late_cancel_count:0,ontime=tot>=5?Math.round(100*me.ontime_count/tot):null;
  const openQ=(Qs||[]).filter(x=>x.status==='open').length,pend=(N||[]).filter(x=>x.status==='pending').length;
  const ck=B.checklist||{},ckItems=[['cover','Add a cover photo of your space'],['photo','Add a profile photo'],['bio','Write a short bio (20+ letters)'],['services','List at least 3 services'],['location','Set your area'],['hours','Set your hours']],ckDone=ckItems.filter(([k])=>ck[k]).length;
  const trialBox=B.status==='trialing'&&!locked?`<div class="trialbar"><div class="tb-top"><span>${sv18(V4I.gift,18)} <b>${B.days_left} day${B.days_left===1?'':'s'} left</b> in your free trial</span><button class="mini" data-tab="plan">See plan</button></div><div class="pbar"><i style="width:${Math.max(6,100-Math.min(100,B.days_left/7*100))}%"></i></div>
     ${B.is_owner&&!B.bonus_claimed?`<details class="bonus"><summary><b>Get 7 more days free</b><span>${ckDone} of ${ckItems.length} done</span></summary><ul>${ckItems.map(([k,t])=>`<li class="${ck[k]?'dn':''}">${ck[k]?V4I.check:'<i></i>'}${t}</li>`).join('')}</ul>${ckDone===ckItems.length?'<button class="pri wide" data-vbonus>Add my 7 free days</button>':'<button class="wide" data-tab="profile">Finish my profile</button>'}</details>`:''}</div>`:'';
  return `<div class="dhead"><div><span class="note">${greet}, ${esc(firstName(S.profile?.full_name||me?.display_name||'there'))}</span><h1>${esc(S.shop.name)}</h1></div>
    ${me?`<button class="stpill" data-vstatus>${stDot(late?'busy':stv)}<span>${late?'Running '+late+' min late':esc(STATUS[stv][0])}</span>${IC.chev.replace('<svg','<svg width="14" height="14" style="transform:rotate(90deg)"')}</button>`:''}</div>
   ${trialBox}
   <div class="rangehead"><h2>Overview</h2><div class="rangeseg" role="group">${[['today','Today'],['week','Week'],['month','Month']].map(([v,n])=>`<button data-hr="${v}" aria-pressed="${r===v}">${n}</button>`).join('')}</div></div>
   <div class="${locked?'lockwrap':''}">
   <div class="kgrid">${cards.map(([i,l,v,t,c])=>`<div class="kcard"><div class="kc-top"><i class="${c}">${i}</i>${t}</div><span class="kc-l">${l}</span><b class="kc-v">${typeof v==='number'?fmtK(v):v}</b></div>`).join('')}</div>
   <p class="note small" style="margin:8px 2px 0">${esc(D.lbl)}</p>
   <div class="chartcard"><div class="cc-h"><h3>Busy hours</h3>${top[1]?`<span class="tchip up">Peak ${hl(top[0])}</span>`:''}</div>
    <div class="bars" id="bars">${hrs.map(([h,n])=>`<button class="bcol" data-bar="${hl(h)} · ${n} client${n===1?'':'s'}" aria-label="${hl(h)}: ${n}"><span class="track"><span class="fill" style="height:${n?Math.max(8,n/mx*100):0}%"></span></span><small>${h%3===1?hl(h):''}</small></button>`).join('')}<div class="btip" id="btip" hidden></div></div>
    ${cur.cuts?'':'<p class="note small" style="margin:8px 0 0">Your chart fills in as you mark appointments Done.</p>'}</div>
   ${locked?`<div class="lockcard">${sv18(V4I.crown,28)}<h3>Your free trial has ended</h3><p>Subscribe to see your numbers, take new online bookings and stay listed in search.</p>${IOS_APP?'':`<button class="pri" data-vupgrade>See plan · ${usd(B.founding?PRICE.founding:PRICE.month)}/mo</button>`}</div>`:''}</div>
   ${(N||[]).length?`<h2 class="sh">Next up</h2>${N.slice(0,1).map(a=>`<button class="nextup" data-ptab2="today"><div><span class="note">${esc(dayLabel(ymd(a.starts_at)))}, ${tl(a.starts_at)}${!UI.view&&a.staff?' · '+esc(a.staff.display_name):''}</span><b>${esc(a.client?.name||'Client')}</b><span>${esc(a.service_name)} · ${money(a.price_jmd)}</span></div>${IC.chev}</button>`).join('')}`:''}
   ${UI.proUnread||openQ||pend?`<h2 class="sh">Needs you</h2><div class="group">${pend?`<button class="rowlink" data-ptab2="today"><span><b>${pend} booking${pend>1?'s':''} to confirm</b></span>${IC.chev}</button>`:''}${openQ?`<button class="rowlink" data-ptab2="inbox"><span><b>${openQ} photo quote${openQ>1?'s':''} waiting</b><span class="note small">Clients waiting for a price</span></span>${IC.chev}</button>`:''}${UI.proUnread?`<button class="rowlink" data-ptab2="inbox"><span><b>${UI.proUnread} unread message${UI.proUnread>1?'s':''}</b></span>${IC.chev}</button>`:''}</div>`:''}
   <div class="minigrid"><div class="mcard"><span class="note small">On-time score</span><b>${ontime!=null?ontime+'%':'New'}</b><span class="note small">${ontime!=null?'Clients see this on your profile':'Shows after 5 appointments'}</span></div><div class="mcard"><span class="note small">Average ticket</span><b>${money(cur.avg_ticket)}</b><span class="note small">${cur.returning_clients||0} returning client${cur.returning_clients===1?'':'s'}</span></div></div>
   ${(cur.top_services||[]).length?`<h2 class="sh">Top services</h2><div class="group">${cur.top_services.slice(0,4).map((s,i)=>`<div class="tsrow"><em>${i+1}</em><span><b>${esc(s.name)}</b><span class="note small">${s.cuts} done</span></span><b>${money(s.revenue)}</b></div>`).join('')}</div>`:''}`;
}

/* ---------- Calendar: Day (operations) and Week ---------- */
function statusStrip(me,late){const v=effStatus(me);return `<button class="stpill wide" data-vstatus style="margin-bottom:14px">${stDot(late?'busy':v)}<span>${esc(me.display_name)}: <b>${late?'Running '+late+' min late':esc(STATUS[v][0])}</b></span><span class="note small">Change</span></button>`}
async function pCalendar(){
  const seg=`<div class="rangeseg calseg" role="group">${[['day','Day'],['week','Week']].map(([v,n])=>`<button data-vcal="${v}" aria-pressed="${(UI.cal||'day')===v}">${n}</button>`).join('')}</div>`;
  return seg+(UI.cal==='week'?await pWeek():await pToday());
}
async function pWeek(){
  const off=UI.wkoff||0,start=ymd(dayAt(off*7)),days=Array.from({length:7},(_,i)=>ymd(dayAt(off*7+i)));
  const from=iso(start,'00:00'),to=new Date(new Date(iso(days[6],'00:00')).getTime()+864e5).toISOString();
  let a=sb.from('appointments').select('id, staff_id, service_name, price_jmd, duration_min, starts_at, status, client:clients(name), staff:staff(display_name)').eq('business_id',S.shop.id).gte('starts_at',from).lt('starts_at',to).neq('status','cancelled').order('starts_at');
  if(UI.view)a=a.eq('staff_id',UI.view);
  const A=await q(a),by={};A.forEach(x=>(by[ymd(x.starts_at)]=by[ymd(x.starts_at)]||[]).push(x));
  const mx=Math.max(1,...days.map(d=>(by[d]||[]).length));
  return `<div class="wknav"><button class="mini" data-vwk="-1" ${off<=0?'disabled':''} aria-label="Previous week">‹</button><b>${esc(dayLabel(days[0]))} to ${esc(dayLabel(days[6]))}</b><button class="mini" data-vwk="1" aria-label="Next week">›</button></div>
   <div class="wkstrip">${days.map(d=>{const L=by[d]||[];return `<button data-vday="${d}"><span>${WD[dow(d)]}</span><b>${dnum(d)}</b><i style="height:${L.length/mx*34}px"></i><small>${L.length||''}</small></button>`}).join('')}</div>
   <p class="note" style="margin:10px 2px 14px">${A.length} booking${A.length===1?'':'s'} · ${money(A.filter(x=>x.status!=='noshow').reduce((s,x)=>s+x.price_jmd,0))} expected</p>
   ${days.map(d=>{const L=by[d]||[];return `<div class="wkday"><h3>${esc(dayLabel(d))}<span class="note small">${L.length?L.length+' booked':'Free'}</span></h3>${L.map(x=>`<button class="wkappt s-${x.status}" data-vday="${d}"><span class="t">${tl(x.starts_at)}</span><span><b>${esc(x.client?.name||'Client')}</b><small>${esc(x.service_name)}${!UI.view&&x.staff?' · '+esc(x.staff.display_name):''}</small></span><span class="p">${money(x.price_jmd)}</span></button>`).join('')||'<p class="note small" style="margin:0">No bookings</p>'}</div>`}).join('')}`;
}

/* ---------- More ---------- */
function pMore(){
  const sh=S.shop,B=UI.bill,trial=sh.subscription_status==='trialing'&&new Date(sh.trial_ends)>Date.now(),owner=S.role==='owner';
  const row=(tab,ic,t,s)=>`<button class="rowlink" data-tab="${tab}"><span class="mic">${sv18(ic,20)}</span><span><b>${t}</b><span class="note small">${s}</span></span>${IC.chev}</button>`;
  const plan=S.tier!=='pro'?'Trial ended · Subscribe to stay listed':trial?`Free trial · ${Math.max(0,Math.ceil((new Date(sh.trial_ends)-Date.now())/864e5))} days left`:'Pro · Active';
  return `${owner?`<button class="plancard" data-tab="plan"><span>${sv18(V4I.crown,22)}</span><span><b>${esc(BRAND.name)} Pro</b><small>${plan}</small></span>${IC.chev}</button>`:''}
   <h2 class="sh">Business</h2><div class="group">${row('services',IC.bookings,'Services and prices',S.services.filter(s=>s.active).length+' on your menu')}${row('team',V4I.users,'Team',S.staff.filter(s=>s.active).length+' member'+(S.staff.length===1?'':'s')+' · invites and logins')}${row('availability',IC.schedule,'Hours and time off','Working days, breaks, days away')}${row('profile',V4I.star,'Profile and shop','Photos, verified badge, On-Time Promise')}</div>
   <h2 class="sh">Calendar</h2><div class="group"><button class="rowlink" data-vsync><span class="mic">${sv18(IC.bookings,20)}</span><span><b>Sync to my phone's calendar</b><span class="note small">Google, Apple or Outlook</span></span>${IC.chev}</button></div>
   <h2 class="sh">Get more clients</h2><div class="group"><button class="rowlink" data-vqr><span class="mic">${sv18(V4I.qr,20)}</span><span><b>QR poster for your shop</b><span class="note small">Print it. Clients scan and book.</span></span>${IC.chev}</button><button class="rowlink" id="copyshop"><span class="mic">${sv18(V4I.share,20)}</span><span><b>Copy booking link</b><span class="note small">${esc(shopLink(sh.slug))}</span></span></button><a class="rowlink" href="/b/${esc(sh.slug)}" target="_blank" rel="noopener"><span class="mic">${sv18(IC.explore,20)}</span><span><b>See my page as clients do</b></span>${IC.chev}</a></div>
   ${S.shops.length>1?`<h2 class="sh">Switch business</h2><select id="shopsel" aria-label="Switch business">${S.shops.map(x=>`<option value="${x.shop.id}" ${x.shop.id===sh.id?'selected':''}>${esc(x.shop.name)}</option>`).join('')}</select>`:''}
   <h2 class="sh">Appearance</h2>${themeSeg()}
   <div class="group" style="margin-top:22px"><a class="rowlink" href="#home" id="toclient"><span><b>Switch to client mode</b><span class="note small">Book your own appointments</span></span>${IC.chev}</a></div>`;
}

/* ---------- Plan: the value pack ---------- */
const FEATS=[[IC.bookings,'Unlimited bookings and calendar'],[V4I.users,'Your whole team, each with a login'],[V4I.bolt,'Live queue and availability status'],[I2.chat,'Messages and photo quotes'],[IC.earnings,'Dashboard and busy-hour insights'],[I2.clock,'Reminders and the On-Time Promise'],[I2.check,'Verified badge eligibility'],[IC.explore,'Listed in search across Jamaica']];
async function pPlan(){
  const B=await billing(),sh=S.shop,yr=UI.billcycle==='year',f=B.founding;
  const code=await rpc('my_referral_code',{p_business:sh.id}).catch(()=>null);UI.refcode=code;
  const mo=f?PRICE.founding:PRICE.month,y=f?+(PRICE.founding*10).toFixed(2):PRICE.year;
  const st=B.tier!=='pro'?'<span class="pl-st warn">Trial ended</span>':B.status==='trialing'?`<span class="pl-st">${B.days_left} day${B.days_left===1?'':'s'} left in your trial</span>`:'<span class="pl-st ok">Active</span>';
  return `<div class="planhero">${st}<h1>One plan for your whole business.</h1><p>No commission and no booking fees. Everyone on your team is included.</p>
    <div class="cycle" role="group"><button data-vcycle="month" aria-pressed="${!yr}">Monthly</button><button data-vcycle="year" aria-pressed="${yr}">Yearly <em>2 months free</em></button></div>
    <div class="pl-price">${f&&!yr?`<s>${usd(PRICE.month)}</s>`:''}<b>${usd(yr?y:mo)}</b><span>/${yr?'year':'month'}</span></div>
    ${f?`<span class="founding">${sv18(V4I.star,14)} Founding shop price, locked in for life</span>`:''}
    ${B.status==='active'&&B.tier==='pro'?'':B.requested?'<div class="reqd">Request received. We\'ll WhatsApp you within 24 hours to switch you on.</div>':B.is_owner?`<button class="pri wide" data-vsub>Subscribe · ${usd(yr?y:mo)}/${yr?'yr':'mo'}</button>`:'<p class="note">Ask your shop owner to subscribe.</p>'}</div>
   ${+B.earned||+B.bookings?`<div class="earned"><span class="note small">With ${esc(BRAND.name)} so far</span><div><b>${money(B.earned)}</b><small>earned</small></div><div><b>${B.bookings}</b><small>online bookings</small></div><div><b>${B.clients||0}</b><small>clients</small></div></div>`:''}
   <h2 class="sh">What's included</h2><div class="featgrid">${FEATS.map(([i,t])=>`<div><i>${sv18(i,20)}</i><span>${t}</span></div>`).join('')}</div>
   <h2 class="sh">Launch offers</h2><div class="offers">
    <div class="offer"><i>${sv18(V4I.star,20)}</i><div><b>Founding shop price</b><small>The first 50 businesses pay ${usd(PRICE.founding)}/month for life.${f?' You have it.':''}</small></div></div>
    <div class="offer"><i>${sv18(IC.bookings,20)}</i><div><b>Pay yearly, get 2 months free</b><small>${usd(PRICE.year)} a year instead of ${usd(PRICE.month*12)}.</small></div></div>
    <div class="offer"><i>${sv18(V4I.users,20)}</i><div><b>Free setup help</b><small>We'll set up your services, photos and team with you on WhatsApp.</small></div></div>
    <button class="offer" data-vqr><i>${sv18(V4I.qr,20)}</i><div><b>Free QR poster</b><small>Print it for your wall. Clients scan and book.</small></div>${IC.chev}</button>
    <div class="offer"><i>${sv18(V4I.gift,20)}</i><div><b>Refer a business, get a free month</b><small>They get one too. Your code: <b>${esc(code||'')}</b></small></div><button class="mini" id="copyref">Copy</button></div></div>
   <p class="note small" style="margin-top:16px">Card payments in the app are coming soon. Until then we switch you on the same day by bank transfer or Lynk. Cancel any time. If you stop, your account and data stay; your page is just hidden from search.</p>`;
}
function paywallSheet(){
  const B=UI.bill||{},f=B.founding;
  vsheet(`<div class="pw-ic">${sv18(V4I.crown,30)}</div><h2 class="center">Your free trial has ended</h2>
   <p class="note center">${+B.earned?`You made <b>${money(B.earned)}</b> with ${esc(BRAND.name)}. Keep it going.`:'Keep your bookings, team and page running.'}</p>
   <div class="pw-price"><b>${usd(f?PRICE.founding:PRICE.month)}</b><span>/month${f?' · founding price':''}</span></div>
   <ul class="pw-list"><li>${V4I.check}Stay listed in search</li><li>${V4I.check}Take new online bookings</li><li>${V4I.check}Dashboard, team and messages</li></ul>
   ${B.is_owner!==false?'<button class="pri wide" data-vsub>Subscribe</button>':''}<button class="wide ghostb" data-vclose>Not now</button>
   <p class="note small center">Existing bookings are kept. Walk-ins and your calendar still work.</p>`);
}
async function subscribe(btn){
  busy(btn,true);
  const link=UI.billcycle==='year'?BRAND.stripeYearly:BRAND.stripeMonthly;
  if(link){try{await rpc('request_subscription',{p_business:S.shop.id,p_billing:UI.billcycle==='year'?'year':'month'})}catch(e){}
    const u=new URL(link);u.searchParams.set('client_reference_id',S.shop.id);if(S.session?.user?.email)u.searchParams.set('prefilled_email',S.session.user.email);location.href=u.toString();return}
  try{await rpc('request_subscription',{p_business:S.shop.id,p_billing:UI.billcycle==='year'?'year':'month'});
    const msg=encodeURIComponent(`Hi ${BRAND.name}, I'd like to subscribe ${S.shop.name} (${S.shop.slug}) to Pro, ${UI.billcycle==='year'?'yearly':'monthly'}.`);
    vsheet(`<div class="party">${V4I.check.replace('width="18" height="18"','width="34" height="34"')}</div><h2 class="center">Request received</h2><p class="note center">We'll WhatsApp you within 24 hours to take payment by bank transfer or Lynk, then switch you on. Nothing is charged until then.</p>
     ${SUPPORT_WHATSAPP?`<a class="btn pri wide wa" href="https://wa.me/${SUPPORT_WHATSAPP}?text=${msg}" target="_blank" rel="noopener">Message us now</a>`:''}<button class="wide ghostb" data-vclose>Done</button>`);
    if(UI.tab==='plan')pane();
  }catch(e){toast(e.message);busy(btn,false)}
}

/* ---------- QR poster (opens a print-ready page) ---------- */
let QRLIB=null;
async function qrPoster(){
  const url=shopLink(S.shop.slug);
  if(!QRLIB)QRLIB=await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';s.onload=()=>res(window.qrcode);s.onerror=()=>rej(new Error('Could not load the QR maker. Check your connection.'));document.head.appendChild(s)});
  const qr=QRLIB(0,'M');qr.addData(url);qr.make();const svg=qr.createSvgTag({cellSize:8,margin:0,scalable:true});
  const w=window.open('','_blank');if(!w){toast('Allow pop-ups to open your poster.');return}
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(S.shop.name)} poster</title><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&display=swap" rel="stylesheet"><style>
   @page{size:A4;margin:0}body{margin:0;font-family:Outfit,sans-serif;background:#F6F5F1;color:#171615;display:grid;place-items:center;min-height:100vh}
   .p{width:min(190mm,94vw);aspect-ratio:210/297;background:#1F8A84;color:#fff;border-radius:22px;padding:7% 8%;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;text-align:center}
   .b{font-size:clamp(18px,3.4vw,26px);font-weight:600;letter-spacing:-.02em;opacity:.9}.h{font-size:clamp(34px,7.4vw,58px);line-height:1.02;font-weight:500;letter-spacing:-.04em;margin:5% 0 3%}
   .q{background:#fff;border-radius:22px;padding:5%;width:62%;margin:2% 0 4%}.q svg{width:100%;height:auto;display:block}.q svg path,.q svg rect{fill:#171615}
   .s{font-size:clamp(16px,3vw,22px);opacity:.92}.u{margin-top:auto;font-size:clamp(13px,2.2vw,16px);opacity:.8;word-break:break-all}.btn{margin:18px;font:inherit;padding:12px 22px;border-radius:99px;border:0;background:#171615;color:#fff;font-size:16px}
   @media print{.btn{display:none}body{background:#fff}.p{border-radius:0;width:210mm;height:297mm}}</style></head><body><div>
   <div class="p"><div class="b">${esc(BRAND.name)}</div><div class="h">Book ${esc(S.shop.name)}<br>in 3 taps.</div><div class="q">${svg}</div><div class="s">Scan with your phone camera.<br>See prices, live wait times and open slots.</div><div class="u">${esc(url)}</div></div>
   <center><button class="btn" onclick="print()">Print poster</button></center></div></body></html>`);w.document.close();
}

/* ---------- Public pricing page ---------- */
function pricing(){
  app.innerHTML=`<section class="view wrap"><div class="planhero" style="margin-top:4px"><span class="pl-st">For salons, barbers and beauty pros</span><h1>One plan for your whole business.</h1><p>Clients book for free. You pay one flat price and keep what you charge.</p>
    <div class="pl-price"><b>${usd(PRICE.month)}</b><span>/month</span></div><span class="founding">${sv18(V4I.star,14)} First 50 businesses: ${usd(PRICE.founding)}/month for life</span>
    <a class="btn pri wide" href="#join">Start your 7-day free trial</a><span class="note small" style="display:block;margin-top:8px;color:rgba(255,255,255,.8)">No card needed to start.</span></div>
   <h2 class="sh">What's included</h2><div class="featgrid">${FEATS.map(([i,t])=>`<div><i>${sv18(i,20)}</i><span>${t}</span></div>`).join('')}</div>
   <div class="faq"><h2>Questions</h2>${[['Do clients pay to use '+BRAND.name+'?','No. Booking is free for clients. They pay you at your shop as usual.'],['What happens after the 7-day trial?','Subscribe to keep taking online bookings and stay listed. If you don\'t, your account and data are kept and existing bookings still happen. Your page is just hidden from search until you subscribe.'],['Can I get more free days?','Yes. Finish your profile (photos, bio, 3+ services, hours) for 7 more days. Refer another business and you both get a free month.'],['Is my whole team included?','Yes. One price covers everyone at your shop, each with their own login and calendar.'],['How do I pay?','Card payments in the app are coming soon. For now, tap Subscribe and we\'ll WhatsApp you to pay by bank transfer or Lynk.']].map(x=>`<details><summary>${x[0]}</summary><p>${x[1]}</p></details>`).join('')}</div>${FOOT()}</section>`;
}

/* ---------- Booking sheet: 3 clear steps, sticky summary ---------- */
async function bookPanel(staffId,reveal){
  const BK=UI.bk[staffId],P=BK?.P,p=document.getElementById('bookp');if(!p||!P)return;
  const s=P.staff,b=P.business,first=firstName(s.display_name);
  const R=UI.resched&&UI.resched.staff_id===staffId?UI.resched:null;
  if(BK.done){
    const a=BK.done,sv=P.services.find(x=>x.id===BK.svc),pend=a.status==='pending';
    p.innerHTML=`<div class="bdone reveal"><div class="check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
     <h2>${pend?'Request sent':a.moved?'Time changed':'You\'re booked'}</h2><p class="note">${pend?esc(first)+' will confirm shortly. You\'ll get a message.':'We\'ll remind you before your appointment.'}</p>
     <div class="ticket"><div class="tk-who"><span class="av">${avatar(s.display_name,s.photo_url,s.id)}</span><div><b>${esc(s.display_name)}</b><span class="note small">${esc(b.name)}</span></div></div>
      <div class="tk-row"><span>When</span><b>${esc(dayLabel(ymd(a.starts_at)))}, ${tl(a.starts_at)}</b></div><div class="tk-row"><span>Service</span><b>${esc(a.service)}</b></div><div class="tk-row"><span>Time needed</span><b>${dLabel(a.duration_min)}</b></div>
      <div class="tk-row tot2"><span>Price (locked)</span><b>${money(a.price_jmd)}</b></div><div class="tk-row"><span>Where</span><b>${esc([b.address,b.area].filter(Boolean).join(', ')||'Ask the shop')}</b></div></div>
     <div class="bactions"><button data-vaddcal>${sv18(IC.bookings,20)}<span>Calendar</span></button><a href="${esc(mapUrl(b))}" target="_blank" rel="noopener">${sv18(IC.explore,20)}<span>Directions</span></a>${S.session?`<button id="msgpro" data-biz="${esc(b.id)}">${sv18(I2.chat,20)}<span>Message</span></button>`:''}</div>
     <div style="text-align:left">${prepList(sv?.prep)}${b.deposit_note?`<div class="banner">${esc(b.deposit_note)}</div>`:''}</div>
     ${a.token?`<p class="note small">Save your booking link to change or cancel: <a href="#g-${esc(a.token)}">open it</a>. It's also kept on this phone.</p><a class="btn wide" href="#signup">Create a free account to track bookings</a>`:`<a class="btn wide" href="#bookings">View my bookings</a>`}
     <button class="wide ghostb" id="again">Book another time</button></div>`;return;
  }
  if(!P.services.length){p.innerHTML=`<h2>Not taking online bookings yet</h2><p class="note">${esc(first)} hasn't added services yet. You can message them or ask for a quote.</p>`;return}
  const sv=P.services.find(x=>x.id===BK.svc)||P.services[0];BK.svc=sv.id;
  const vars=sv.variants||[];if(!vars.some(v=>v.label===BK.variant))BK.variant=null;
  const vSel=vars.find(v=>v.label===BK.variant),price=vSel?+vSel.price_jmd:sv.price_jmd,dur=vSel?+vSel.duration_min:sv.duration_min,svcOK=!vars.length||!!vSel;
  if(!BK.step)BK.step=R?2:1;if(BK.step>1&&!svcOK)BK.step=1;if(BK.step>2&&!BK.time)BK.step=2;
  const stv=effStatus(s),late=P.wait.running_late_min||0;
  const multi=P.team.length>1&&!R;
  const head=`<div class="bhead">${multi?'':`<span class="av">${avatar(s.display_name,s.photo_url,s.id)}</span>`}<div><span class="bh-shop">${esc(b.name)}</span><b>${esc(s.display_name)}</b><span class="note small">${stDot(late?'busy':stv)}${esc(statusTxt(P.wait.waiting,late,stv,P.openNow,s.status_until))}</span></div></div>
   ${multi?`<div class="whorow">${P.team.map(x=>`<a href="#b-${esc(x.id)}" class="${x.id===s.id?'on':''}" data-vswitch="${esc(x.id)}"><span class="av">${avatar(x.display_name,x.photo_url,x.id)}</span><small>${esc(firstName(x.display_name))}</small></a>`).join('')}</div>`:''}
   <div class="bsteps slim">${['Service','Time','Confirm'].map((n,i)=>`<button data-bstep="${i+1}" class="${BK.step===i+1?'on':BK.step>i+1?'dn':''}" ${i+1>BK.step||(R&&i===0)?'disabled':''}><span>${i+1}. ${n}</span></button>`).join('')}</div>
   ${R?`<div class="banner" style="margin:10px 0">Changing your ${esc(R.service)} on ${esc(when(R.starts_at))}. <button class="mini" id="stopres" style="margin-left:6px">Keep current time</button></div>`:''}`;
  const foot=(l1,l2,btn)=>`<div class="bfoot"><div><b>${l1}</b><span class="note small">${l2}</span></div>${btn}</div>`;
  if(BK.step===1){
    p.innerHTML=`${head}<h2 class="bh">What are you booking?</h2><div class="svlist">${P.services.map(x=>{const on=x.id===sv.id,vv=x.variants||[];return `<div class="svitem${on?' on':''}"><button data-svc="${x.id}" aria-pressed="${on}"><span class="rad"></span><span class="sv-t"><b>${esc(x.name)}</b><small>${dLabel(x.duration_min)}${vv.length?' · '+vv.length+' options':''}${x.description?' · '+esc(x.description):''}</small></span><span class="sv-p">${vv.length?'from ':''}${money(fromPrice(x))}</span></button>
      ${on&&vv.length?`<div class="svvars"><p class="note small">Pick length and size. The price you pick is the price you pay.</p><div class="varrow">${vv.map(v=>`<button data-var="${esc(v.label)}" aria-pressed="${BK.variant===v.label}">${esc(v.label)}<small>${money(v.price_jmd)} · ${dLabel(+v.duration_min)}</small></button>`).join('')}</div></div>`:''}</div>`}).join('')}</div>
     ${foot(esc(sv.name)+(BK.variant?' · '+esc(BK.variant):''),svcOK?money(price)+' · '+dLabel(dur):'Pick a length and size',`<button class="pri" data-bstep="2" ${svcOK?'':'disabled'}>Choose a time</button>`)}`;
    return;
  }
  if(BK.step===2){
    const workDays=new Set(P.hours.map(h=>h.weekday)),days=Array.from({length:21},(_,i)=>ymd(dayAt(i)));
    if(!BK.day||!days.includes(BK.day))BK.day=days.find(d=>workDays.has(dow(d)))||days[0];
    p.innerHTML=`${head}<h2 class="bh">When works for you?</h2>
     <div class="dstrip">${days.map((d,i)=>{const on=workDays.has(dow(d));return `<button data-day="${d}" aria-pressed="${BK.day===d}" ${on?'':'disabled'}><span>${i===0?'Today':i===1?'Tmrw':WD[dow(d)]}</span><b>${dnum(d)}</b><small>${on?MO[+d.slice(5,7)-1]:'Off'}</small></button>`}).join('')}</div>
     <div id="slots">${loading()}</div>
     ${foot(esc(sv.name)+(BK.variant?' · '+esc(BK.variant):''),BK.time?esc(dayLabel(BK.day))+' at '+tl(BK.time)+' · '+money(price):'Pick a time',`<button class="pri" data-bstep="3" ${BK.time?'':'disabled'}>Continue</button>`)}`;
    {const ds=p.querySelector('.dstrip'),sel=ds?.querySelector('[aria-pressed=true]');if(ds&&sel)ds.scrollLeft=Math.max(0,sel.offsetLeft-ds.offsetLeft-12)}
    let L;try{L=await slotsFor(staffId,sv.id,BK.day,R?.id,BK.variant)}catch(e){document.getElementById('slots').innerHTML=errBox(e.message,true);return}
    if(document.getElementById('bookp')!==p||BK.step!==2)return;
    if(BK.time&&!L.includes(BK.time))BK.time=null;
    const grp=[['Morning',x=>jp(x).h<12],['Afternoon',x=>jp(x).h>=12&&jp(x).h<17],['Evening',x=>jp(x).h>=17]];
    document.getElementById('slots').innerHTML=L.length?grp.map(([n,f])=>{const G=L.filter(f);return G.length?`<div class="sgrp"><p class="vlabel">${n} <span>${G.length} open</span></p><div class="slots">${G.map(t=>`<button data-time="${t}" aria-pressed="${BK.time===t}">${tl(t)}</button>`).join('')}</div></div>`:''}).join('')
      :`<div class="noslots"><b>Fully booked ${esc(onDay(BK.day))}</b><span class="note small">Try another day, or message ${esc(first)} to ask about a gap.</span></div>`;
    return;
  }
  const signedIn=!!S.session;
  const who=signedIn?`<div class="who"><span class="av">${esc(initials(S.profile?.full_name||S.session.user.email))}</span><div><b>Booking as ${esc(S.profile?.full_name||S.session.user.email)}</b><div class="note">${esc(S.profile?.phone?'WhatsApp '+S.profile.phone:S.session.user.email)}</div></div></div>`
   :`<div class="seg" role="group" aria-label="How to book"><button data-mode="guest" aria-pressed="${BK.mode==='guest'}">Book as guest</button><button data-mode="acct" aria-pressed="${BK.mode==='acct'}">Sign in</button></div>
     ${BK.mode==='guest'?`<div class="two"><div><label for="cn">First name</label><input id="cn" autocomplete="given-name" placeholder="e.g. Andre" value="${esc(LS.get('lineup.guestname',''))}"></div><div><label for="cp">WhatsApp number</label><input id="cp" inputmode="tel" autocomplete="tel" placeholder="876 555 0123" value="${esc(LS.get('lineup.guestphone',''))}"></div></div><p class="note small">No account needed. ${esc(first)} only uses your number for this booking.</p>`
     :`<p class="note" style="margin-top:14px">Sign in to keep your bookings in one place, message pros and earn perks.</p><button class="btn wide" data-go="signin">Sign in or create account</button>`}`;
  const can=R||signedIn||BK.mode==='guest';
  p.innerHTML=`${head}<h2 class="bh">${R?'Confirm the new time':'Check and confirm'}</h2>
   <div class="ticket"><div class="tk-row"><span>Service</span><b>${esc(sv.name)}${BK.variant?' · '+esc(BK.variant):''}</b><button class="tk-ed" data-bstep="1" ${R?'hidden':''}>Edit</button></div>
    <div class="tk-row"><span>When</span><b>${esc(dayLabel(BK.day))}, ${tl(BK.time)}</b><button class="tk-ed" data-bstep="2">Edit</button></div>
    <div class="tk-row"><span>Time needed</span><b>${dLabel(dur)}</b></div><div class="tk-row"><span>With</span><b>${esc(s.display_name)}, ${esc(b.name)}</b></div>
    <div class="tk-row tot2"><span>Total</span><b>${money(price)}</b></div><p class="note small" style="margin:4px 0 0">Price locked. Pay at the shop.</p></div>
   <div class="trust">${b.ontime_promise?`<div>${sv18(I2.shield,20)}<span><b>On-Time Promise</b>Start over 15 min late or a late cancel by the shop gets you ${money(b.promise_credit_jmd)} off next time.</span></div>`:''}
    <div>${sv18(I2.clock,20)}<span><b>Free cancelling</b>${b.cancel_window_hours?'Up to '+b.cancel_window_hours+' hours before.':'Any time before your appointment.'}</span></div>
    ${b.verified?`<div>${sv18(I2.check,20)}<span><b>Verified business</b>ID and shop checked by ${esc(BRAND.name)}.</span></div>`:''}</div>
   ${prepList(sv.prep)}${b.deposit_note?`<div class="banner">${esc(b.deposit_note)}</div>`:''}
   ${R?'':`<h2 class="bh" style="margin-top:20px">Your details</h2>${who}`}<p class="err" id="err" role="alert"></p>
   ${foot(money(price),esc(dayLabel(BK.day))+' at '+tl(BK.time),can?`<button class="pri" id="confirm">${R?'Change time':'Confirm booking'}</button>`:'<button class="pri" disabled>Confirm</button>')}`;
}

/* ---------- Pane, routing and tabs ---------- */
async function pane(){
  const el=document.getElementById('pane');if(!el)return;
  const f={home:pHome,insights:pHome,today:pCalendar,inbox:pInbox,services:pServices,availability:pAvail,profile:pProfile,plan:pPlan,more:pMore,team:pTeam}[UI.tab]||pHome;
  try{const html=await f();if(document.getElementById('pane')===el){el.innerHTML=`<div class="pane">${['home','today','availability','insights'].includes(UI.tab)?staffChips():''}${html}</div>`;window.scrollTo({top:0,behavior:'instant'})}}
  catch(e){el.innerHTML=errBox(e.message,true)}
}
async function dash(){
  if(!S.session){UI.authNext='#dashboard';location.hash='#signin';return}
  if(!S.shops)await loadMe();
  if(!S.shops.length){location.hash='#join';return}
  if(!S.shop)await loadShop();
  if(!['home','today','inbox','more',...SUBTABS].includes(UI.tab))UI.tab='home';
  shellFor('dashboard');
  app.innerHTML=`<section class="view wrap">${S.shop.status!=='approved'?'<div class="banner warn" style="margin-top:0">Your business is waiting for a quick check before clients can find it. Set everything up in the meantime.</div>':''}<div id="pane">${loading()}</div></section>`;
  await pane();
  if(UI.justOpened){UI.justOpened=0;openedSheet()}
  else if(S.tier!=='pro'&&!UI.pwShown&&(S.role==='owner')){UI.pwShown=1;if(!UI.bill)await billing();paywallSheet()}
}
async function route(){
  const path=location.pathname.match(/^\/b\/([\w-]+)/);
  if(path&&!location.hash){history.replaceState(null,'','/#s-'+path[1]);}
  let h=location.hash.slice(1)||'home';
  navDepth++;
  closeSheet(true);closeV();stopRT();document.getElementById('svcdlg')?.remove();
  if(h==='dashboard')S.mode='pro';else if(ROOTS[h])S.mode='client';
  if(UI.resched&&h!=='b-'+UI.resched.staff_id)UI.resched=null;
  document.body.classList.remove('nochrome');document.body.classList.toggle('home',h==='home');
  shellFor(h.startsWith('jointeam')?'jointeam':h);
  const push=!ROOTS[h]&&h!=='dashboard'&&h!=='welcome';
  if(h.startsWith('b-'))await profileView(h.slice(2));
  else if(h.startsWith('s-')){await shopView(h.slice(2));ownerBar(h.slice(2))}
  else if(h.startsWith('g-'))await guestView(h.slice(2));
  else if(h==='explore')explore();
  else if(h==='bookings')await bookingsView();
  else if(h==='inbox')await inboxView();
  else if(h.startsWith('t-'))await threadView(h.slice(2));
  else if(h.startsWith('q-'))await quoteView(h.slice(2));
  else if(h.startsWith('quote-'))await quoteForm(h.slice(6));
  else if(h==='welcome')welcome();
  else if(h==='pricing')pricing();
  else if(h==='join')join();
  else if(h.startsWith('jointeam'))await joinTeamView(h.slice(9));
  else if(h==='admin')await adminView();
  else if(h==='signin')authView('signin');
  else if(h==='signup')authView('signup');
  else if(h==='account')await accountView();
  else if(h==='dashboard')await dash();
  else if(h==='privacy'||h==='terms')legal(h);
  else if(h==='delete-account')deletePage();
  else home();
  const v=app.firstElementChild;if(v){v.classList.remove('enter','push');void v.offsetWidth;v.classList.add(push?'push':'enter')}
  window.scrollTo({top:0,behavior:'instant'});
}

/* ---------- v4 events (pop-up sheets live outside #app, so listen on the document) ---------- */
document.addEventListener('click',async e=>{
  const t=e.target.closest('button,a');if(!t)return;const d=t.dataset;
  try{
  if(d.vclose!==undefined&&!d.tab){e.preventDefault();closeV();return}
  if(d.themeSet){LS.set('lineup.theme',d.themeSet);applyTheme(d.themeSet);document.querySelectorAll('[data-theme-set]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.themeSet===d.themeSet));buzz();return}
  if(d.vhowinstall!==undefined){howInstall();return}
  if(d.jkind){J.kind=d.jkind;J.kindSet=1;UI.jstep=2;jbody();preview();return}
  if(d.jcat&&UI.jstep===2){const prev=J.mainCat||J.cats?.[0]||d.jcat;J.cats=J.cats||[prev];
    if(d.jcat===prev&&J.cats.length>1&&J.cats.includes(d.jcat)){J.cats=J.cats.filter(c=>c!==d.jcat);J.cat=J.cats[0];J.services=PRESETS[J.cat].map(([n,p,du])=>({n,p,d:du}))}
    else{J.cats=[d.jcat,...J.cats.filter(c=>c!==d.jcat)]}
    J.mainCat=J.cat;
    document.querySelectorAll('[data-jcat]').forEach(x=>{const i=J.cats.indexOf(x.dataset.jcat);x.setAttribute('aria-pressed',i>=0);x.classList.toggle('main',i===0)});preview();return}
  if(d.vcheckcode!==undefined){checkCode(t);return}
  if(d.vjoin){acceptCode(d.vjoin,t);return}
  if(d.vstatus!==undefined){statusSheet();return}
  if(d.vst){setStatus(d.vst,d.min,t);return}
  if(d.vlate){const n=+d.late,me=S.staff.find(x=>x.id===chair());busy(t,true);const c=await rpc('set_running_late',{p_staff:me.id,p_min:n});me.running_late_min=n;me.running_late_at=n?new Date().toISOString():null;closeV();toast(n?(c?`Told ${c} client${c>1?'s':''} you're running ${n} min behind.`:`Set to ${n} min behind.`):'Back on time.');pane();return}
  if(d.hr){UI.hr=d.hr;pane();return}
  if(d.vcal){UI.cal=d.vcal;pane();return}
  if(d.vwk){UI.wkoff=Math.max(0,(UI.wkoff||0)+ +d.vwk);pane();return}
  if(d.vday){UI.cal='day';UI.dash=d.vday;pane();return}
  if(d.bar){const tip=document.getElementById('btip'),r=t.getBoundingClientRect(),pr=t.parentElement.getBoundingClientRect();tip.textContent=d.bar;tip.hidden=false;tip.style.left=(r.left-pr.left+r.width/2)+'px';document.querySelectorAll('.bcol').forEach(x=>x.classList.toggle('on',x===t));return}
  if(d.vinvite!==undefined){inviteSheet(d.vinvite||null,t);return}
  if(d.vaddstaff!==undefined){const n=document.getElementById('tm-name').value.trim();if(n.length<2){toast('Add their name.');return}busy(t,true);const id=await rpc('add_staff',{p_business:S.shop.id,p_name:n,p_title:document.getElementById('tm-title').value.trim()||'Stylist'});await loadShop(S.shop.id);toast(n+' added. Send them a login code.');await pane();document.querySelector(`[data-vinvite="${id}"]`)?.click();return}
  if(d.vcopy){await navigator.clipboard.writeText(d.vcopy).catch(()=>{});toast('Link copied.');return}
  if(d.vbonus!==undefined){busy(t,true);try{await rpc('claim_profile_bonus',{p_business:S.shop.id});S.shop.trial_ends=new Date(new Date(S.shop.trial_ends).getTime()+7*864e5).toISOString();toast('7 more free days added.');pane()}catch(x){toast(x.message);busy(t,false)}return}
  if(d.vupgrade!==undefined){if(!UI.bill)await billing();paywallSheet();return}
  if(d.vsub!==undefined){subscribe(t);return}
  if(d.vcycle){UI.billcycle=d.vcycle;pane();return}
  if(d.vqr!==undefined){closeV();busy(t,true);try{await qrPoster()}finally{busy(t,false)}return}
  if(d.vswitch){const st=curStaff(),cur=st&&UI.bk[st];if(cur&&d.vswitch!==st){UI.bk[d.vswitch]={svc:cur.svc,variant:cur.variant,day:cur.day,time:null,done:null,mode:cur.mode,slots:{},open:1,step:1}}return}
  if(d.bstep){const st=curStaff();if(st&&UI.bk[st]){UI.bk[st].step=+d.bstep;bookPanel(st);document.querySelector('.bs-card')?.scrollTo({top:0})}return}
  if(d.booksvc){const st=curStaff();if(st&&UI.bk[st]){const sv=UI.bk[st].P.services.find(x=>x.id===d.booksvc);UI.bk[st].step=(sv?.variants||[]).length?1:2;bookPanel(st)}return}
  if(t.id==='openbook'){const st=curStaff();if(st&&UI.bk[st]&&!UI.bk[st].done&&!UI.bk[st].step){UI.bk[st].step=1;bookPanel(st)}return}
  if(t.id==='again'){const st=curStaff();if(st&&UI.bk[st]){UI.bk[st].step=1;bookPanel(st)}return}
  if(d.tab&&t.closest('.vs')){closeV();UI.tab=d.tab;shellFor('dashboard');pane();return}
  if(t.id==='copyshop'&&t.closest('.vs')){await navigator.clipboard.writeText(shopLink(S.shop.slug)).catch(()=>{});toast('Booking link copied.');return}
  }catch(x){toast(x.message||'Something went wrong. Try again.');if(t.querySelector?.('.spin'))busy(t,false)}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeV()});

/* ---------- Sign in: Google, Microsoft, Facebook, email. Pick "book" or "business" when signing up ---------- */
const OAUTH={apple:['Apple','<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M16.4 12.7c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.7-1-2.7-4.1zM13.9 5c.7-.9 1.2-2 1-3.2-1 0-2.3.7-3 1.6-.7.8-1.2 2-1.1 3.1 1.2.1 2.3-.6 3.1-1.5z"/></svg>'],google:['Google','<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1 .7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.9z"/><path fill="#EA4335" d="M12 4.8c1.7 0 3.3.6 4.5 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"/></svg>'],
 azure:['Microsoft','<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path fill="#F25022" d="M1 1h10.5v10.5H1z"/><path fill="#7FBA00" d="M12.5 1H23v10.5H12.5z"/><path fill="#00A4EF" d="M1 12.5h10.5V23H1z"/><path fill="#FFB900" d="M12.5 12.5H23V23H12.5z"/></svg>'],
 facebook:['Facebook','<svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877F2"/><path fill="#fff" d="M15.4 15.5l.5-3.5h-3.3V9.8c0-1 .5-1.9 2-1.9h1.5v-3s-1.4-.2-2.7-.2c-2.8 0-4.6 1.7-4.6 4.7V12H5.7v3.5h3.1V24a12.4 12.4 0 0 0 3.8 0v-8.5z"/></svg>']};
let PROVIDERS=null;
async function providers(){if(PROVIDERS)return PROVIDERS;try{const r=await fetch(SB_URL+'/auth/v1/settings',{headers:{apikey:SB_KEY}});PROVIDERS=(await r.json()).external||{}}catch(e){PROVIDERS={}}return PROVIDERS}
function authView(mode){
  if(S.session){location.hash=UI.authNext||'#account';return}
  UI.authMode=mode;const up=mode==='signup',biz=UI.upkind==='biz'||/join/.test(UI.authNext||'');
  app.innerHTML=`<section class="view wrap"><div class="auth"><h1>${up?'Create your account':'Welcome back'}</h1><p class="lead">${up?(biz?'Set up your business after this. Your first 7 days are free.':'Keep your bookings in one place and message your pros.'):'Sign in to see your bookings and your business.'}</p>
   ${up?`<div class="seg upkind" role="group" aria-label="I'm here to"><button type="button" data-upkind="client" aria-pressed="${!biz}">I'm booking</button><button type="button" data-upkind="biz" aria-pressed="${biz}">I run a business</button></div>`:''}
   <div class="oauth">${Object.entries(OAUTH).map(([k,[n,i]])=>`<button type="button" class="oabtn" data-oauth="${k}">${i}<span>Continue with ${n}</span></button>`).join('')}</div>
   <div class="or">or use email</div>
   <form class="form" id="authf" novalidate>
   ${up?`<label for="u-name" style="margin-top:0">Full name</label><input id="u-name" autocomplete="name" placeholder="Your name" required>
   <label for="u-phone">WhatsApp number</label><input id="u-phone" inputmode="tel" autocomplete="tel" placeholder="876 555 0123">`:''}
   <label for="u-email" ${up?'':'style="margin-top:0"'}>Email</label><input id="u-email" type="email" autocomplete="email" placeholder="you@example.com" required>
   <label for="u-pass">Password</label><input id="u-pass" type="password" autocomplete="${up?'new-password':'current-password'}" placeholder="${up?'At least 6 characters':''}" required>
   ${up?`<label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:16px"><input type="checkbox" id="u-terms" style="width:22px;min-height:22px;margin-top:2px"> <span class="note">I agree to the <a href="#terms" target="_blank">terms</a> and <a href="#privacy" target="_blank">privacy policy</a>.</span></label>`:''}
   <button class="pri wide" type="submit" id="authgo">${up?'Create account':'Sign in'}</button><p class="err" id="uerr" role="alert"></p>
   ${up?'':'<button type="button" id="forgot" style="border:0;color:var(--blue);margin-top:4px">Forgot password?</button>'}
   ${up?'<a class="btn wide" href="#signin" style="margin-top:14px">I already have an account</a>':'<a class="btn wide" href="#signup" style="margin-top:14px">Create an account</a>'}
   ${biz?'':'<p class="note center" style="margin-top:14px">You can also book as a guest without an account.</p>'}</form></div></section>`;
  if(up&&biz&&!UI.authNext)UI.authNext='#join';
}
async function oauth(p,btn){
  const P=await providers();
  if(!P[p]){toast(OAUTH[p][0]+' sign-in is being switched on. Use email for now.');return}
  if(UI.authNext)LS.set('lineup.next',UI.authNext);
  busy(btn,true);
  const {error}=await sb.auth.signInWithOAuth({provider:p,options:{redirectTo:location.origin+'/',scopes:p==='azure'?'email openid profile':undefined}});
  if(error){busy(btn,false);toast(nice(error.message))}
}

/* ---------- Calendars ---------- */
const gstamp=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
function addCalSheet(a){
  const start=a.starts_at,end=new Date(new Date(a.starts_at).getTime()+(a.duration_min||30)*6e4).toISOString();
  const title=a.service+' with '+a.staff_name,loc=[a.business_name,a.address,a.area].filter(Boolean).join(', ');
  const g='https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(title)+'&dates='+gstamp(start)+'/'+gstamp(end)+'&location='+encodeURIComponent(loc)+'&details='+encodeURIComponent('Booked on '+BRAND.name);
  const o='https://outlook.live.com/calendar/0/action/compose?subject='+encodeURIComponent(title)+'&startdt='+encodeURIComponent(start)+'&enddt='+encodeURIComponent(end)+'&location='+encodeURIComponent(loc);
  UI.calA=a;
  vsheet(`<h2>Add to your calendar</h2><p class="note">${esc(dayLabel(ymd(start)))}, ${tl(start)} · ${esc(a.service)}</p>
   <div class="calopts"><a href="${esc(g)}" target="_blank" rel="noopener">${OAUTH.google[1]}<span>Google Calendar</span></a>
   <button data-vics>${sv18(IC.bookings,20)}<span>iPhone or Apple Calendar</span></button>
   <a href="${esc(o)}" target="_blank" rel="noopener">${OAUTH.azure[1]}<span>Outlook</span></a></div>`);
}
async function syncSheet(btn){
  const me=S.staff.find(x=>x.id===chair());if(!me){toast('Pick a team member first.');return}
  busy(btn,true);let t;try{t=await rpc('my_calendar_link',{p_staff:me.id,p_reset:false})}catch(e){toast(e.message);busy(btn,false);return}busy(btn,false);
  const https=SB_URL+'/functions/v1/calendar-feed?t='+t,webcal=https.replace(/^https:/,'webcal:');
  vsheet(`<h2>Sync to your calendar</h2><p class="note">${esc(firstName(me.display_name))}'s bookings show up in your phone's calendar and update on their own. New bookings, changes and cancellations all come through.</p>
   <div class="calopts"><a href="https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}" target="_blank" rel="noopener">${OAUTH.google[1]}<span>Google Calendar<small>Updates every few hours</small></span></a>
   <a href="${esc(webcal)}">${sv18(IC.bookings,20)}<span>iPhone or Apple Calendar<small>Updates about every 15 minutes</small></span></a>
   <a href="https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(https)}&name=${encodeURIComponent(me.display_name+' bookings')}" target="_blank" rel="noopener">${OAUTH.azure[1]}<span>Outlook<small>Updates every few hours</small></span></a>
   <button data-vcopy="${esc(https)}">${sv18(V4I.share,20)}<span>Copy the link<small>For any other calendar app</small></span></button></div>
   <p class="note small">Keep this link private. Anyone with it can see the bookings. <button class="linkbtn" data-vcalreset>Make a new link</button> to stop the old one.</p>`);
}
document.addEventListener('click',async e=>{
  const t=e.target.closest('button,a');if(!t)return;const d=t.dataset;
  try{
  if(d.oauth){oauth(d.oauth,t);return}
  if(d.upkind){UI.upkind=d.upkind;UI.authNext=d.upkind==='biz'?'#join':null;const keep={};['u-name','u-phone','u-email','u-pass'].forEach(k=>keep[k]=document.getElementById(k)?.value);authView('signup');Object.entries(keep).forEach(([k,v])=>{const el=document.getElementById(k);if(el&&v)el.value=v});return}
  if(d.vaddcal!==undefined){const st=curStaff();if(st&&UI.bk[st]?.done)addCalSheet(UI.bk[st].done);return}
  if(d.vics!==undefined){ics(UI.calA);closeV();return}
  if(d.vsync!==undefined){syncSheet(t);return}
  if(d.vcalreset!==undefined){const me=S.staff.find(x=>x.id===chair());await rpc('my_calendar_link',{p_staff:me.id,p_reset:true});toast('New link made. The old one has stopped working.');closeV();syncSheet();return}
  }catch(x){toast(x.message||'Something went wrong. Try again.')}
});

/* ---------- Avatars: always fill the circle ---------- */
function avatar(name,url,id){
  if(url)return `<img src="${esc(url)}" alt="${esc(name)}" loading="lazy" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block">`;
  const h=hueOf(id||name);
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%;border-radius:50%;display:block" role="img" aria-label="${esc(name)}"><rect width="100" height="100" fill="hsl(${h} 28% 88%)"/><circle cx="50" cy="40" r="17" fill="hsl(${h} 22% 62%)"/><path d="M16 104c3-24 17-36 34-36s31 12 34 36z" fill="hsl(${h} 22% 62%)"/></svg>`;
}

/* ---------- Footer ---------- */
function FOOT(){return `<footer class="sitefoot"><nav><a href="#privacy">Privacy</a><a href="#terms">Terms</a><a href="#pricing">For businesses</a>${BRAND.supportEmail?`<a href="mailto:${esc(BRAND.supportEmail)}">Contact</a>`:SUPPORT_WHATSAPP?`<a href="https://wa.me/${SUPPORT_WHATSAPP}" target="_blank" rel="noopener">Contact</a>`:''}</nav><span>© ${new Date().getFullYear()} ${esc(BRAND.name)} · Made in Jamaica</span></footer>`}

/* ---------- Privacy and terms ---------- */
function legal(kind){
  const N=esc(BRAND.name);
  const P=`<p>${N} is a booking platform that connects clients with barbers, hairdressers, braiders, nail, lash and beauty professionals in Jamaica. This policy explains what personal data we collect, why, and the choices you have. We handle personal data in line with Jamaica's Data Protection Act, 2020.</p>
  <h3>What we collect</h3><ul><li><b>Account details:</b> your name, email, phone or WhatsApp number and password (stored encrypted by our provider, never visible to us).</li><li><b>Bookings:</b> the services you book, times, prices, notes, messages and photos you send to a business, and reviews you leave.</li><li><b>Business details:</b> for businesses, your shop name, location, services, prices, hours, team members and client records you keep.</li><li><b>Location:</b> only if you tap Near me or Use my location, and only to show nearby businesses or save your shop's position.</li><li><b>Device data:</b> basic technical logs needed to keep the service secure and working.</li></ul>
  <h3>How we use it</h3><ul><li>To make, change and remind you about bookings.</li><li>To let you message the business you booked with.</li><li>To show businesses the clients and bookings they need to serve.</li><li>To keep the service safe, prevent abuse and fix problems.</li><li>To send offers, only if you turn that on.</li></ul>
  <h3>Who we share it with</h3><p>The business you book with sees your name, number and booking details. We use trusted providers to run the service: Supabase (secure database and file hosting), and Apple, Google, Microsoft or Facebook only if you choose to sign in with them. If you sign in that way, we receive only your name and email. Every provider we use must protect your data at least as well as this policy does. We do not sell your personal data, use it for advertising, or share it with AI services.</p>
  <h3>How long we keep it</h3><p>We keep your data while your account is open. When you delete your account, we remove your personal data, except records we must keep by law.</p>
  <h3>Your rights and choices</h3><ul><li>See, download or correct your data in the app under Profile.</li><li>Delete your account and data at any time under Profile, Delete my account.</li><li>Withdraw consent: turn off location or notifications in your phone settings, or turn off offers under Profile. The app still works without them.</li><li>If you signed in with Apple, Google, Microsoft or Facebook, you can also remove ${N}'s access in that account's settings.</li><li>Ask us what data we hold, or object to how we use it, by contacting us.</li></ul>
  <h3>Children</h3><p>${N} is not meant for anyone under 18 without a parent or guardian.</p>
  <h3>Contact</h3><p>${BRAND.supportEmail?`Email <a href="mailto:${esc(BRAND.supportEmail)}">${esc(BRAND.supportEmail)}</a>.`:''}${SUPPORT_WHATSAPP?` WhatsApp <a href="https://wa.me/${SUPPORT_WHATSAPP}">+${SUPPORT_WHATSAPP}</a>.`:''}</p><h3>Changes</h3><p>If we change this policy, we will update the date above and let you know in the app for important changes.</p>`;
  const T=`<p>These terms are an agreement between you and ${N}. By using the app or website you agree to them.</p>
  <h3>Using ${N}</h3><ul><li>Give accurate details and keep your login private.</li><li>Do not misuse the service, harass anyone, send offensive messages or photos, or post false reviews. We filter abusive language, and you can report or block anyone from a conversation or review.</li><li>We review reports, usually within 24 hours, and may remove content or suspend accounts that break these terms.</li></ul>
  <h3>For clients</h3><ul><li>Booking is free. You pay the business directly for your service unless the business asks for a deposit.</li><li>Prices shown when you book are the prices the business agreed to. A photo quote price is locked once you book it.</li><li>Arrive on time, or cancel within the business's cancelling window. Businesses may ask for confirmation, or stop online booking, after repeated no-shows.</li></ul>
  <h3>For businesses</h3><ul><li>Keep your services, prices, hours and availability accurate, and honour bookings you accept.</li><li>New businesses get a free trial. After that, ${N} Pro costs the price shown in the app, billed monthly or yearly. You can cancel any time. Your data stays and your page is hidden from search while unpaid.</li><li>If you join the On-Time Promise, you agree to give the stated credit when you start more than 15 minutes late or cancel late.</li><li>You are responsible for your services and for following the law, including how you use your clients' data.</li></ul>
  <h3>Our role</h3><p>${N} provides the booking platform. The service itself is between you and the business. We are not responsible for the quality of a service, but we will help sort out problems reported to us.</p>
  <h3>Liability</h3><p>We work hard to keep ${N} running, but we cannot promise it will always be available or error free. To the extent the law allows, our liability is limited to the fees you paid us in the last three months.</p>
  <h3>Law</h3><p>These terms are governed by the laws of Jamaica.</p>`;
  const [h,body]=kind==='privacy'?['Privacy policy',P]:['Terms and conditions',T];
  app.innerHTML=`<section class="view wrap"><div class="legal-wrap"><h1>${h}</h1><p class="note">Last updated ${esc(dayLabel(ymd()))}</p><div class="legal">${body}</div></div>${FOOT()}</section>`;
}

/* ---------- Admin console (admins only) ---------- */
async function adminView(){
  if(!S.session||S.profile?.role!=='admin'){app.innerHTML=`<section class="view wrap">${errBox('Admins only.',false)}</section>`;return}
  app.innerHTML=`<section class="view wrap">${loading()}</section>`;
  let D,R=[];try{D=await rpc('admin_overview');R=await rpc('admin_reports').catch(()=>[])}catch(e){app.innerHTML=`<section class="view wrap">${errBox(e.message,true)}</section>`;return}
  const M=D.metrics||{},B=D.businesses||[],f=UI.adf||'all';
  const L=B.filter(b=>f==='all'||(f==='requests'&&(b.wants_sub||b.wants_verify))||(f==='trial'&&b.subscription==='trialing')||(f==='paid'&&b.subscription==='active')||(f==='lapsed'&&b.tier!=='pro'));
  const st=b=>b.tier!=='pro'?['Lapsed','warn']:b.subscription==='active'?[b.paid_until?'Paid to '+dayLabel(ymd(b.paid_until)):'Free forever','ok']:['Trial to '+dayLabel(ymd(b.trial_ends)),''];
  app.innerHTML=`<section class="view wrap"><h1 class="onb-h" style="margin-top:4px">Admin</h1>
   <div class="kgrid">${[['Businesses',M.businesses],['Paying',M.pro_paying],['On trial',M.trialing],['Clients',M.customers]].map(([l,n])=>`<div class="kcard"><span class="kc-l">${l}</span><b class="kc-v">${n??0}</b></div>`).join('')}</div>
   ${R.length?`<h2 class="sh">Reports to review <em class="tag warn">${R.length}</em></h2><div class="adlist">${R.map(r=>`<div class="adrow"><div class="ad-top"><div><b>${esc(r.reason)}</b><span class="note small">${esc([r.kind,r.business,dayLabel(ymd(r.created_at))].filter(Boolean).join(' · '))}</span></div></div>${r.text?`<p class="ad-req">${esc(r.text)}</p>`:''}<div class="ad-acts"><button class="sec small" data-adrep="${r.id}" data-hide="${r.review_id?1:0}">${r.review_id?'Hide review':'Resolved'}</button><button class="sec small" data-adrep="${r.id}" data-dismiss="1">Dismiss</button></div></div>`).join('')}</div>`:''}<div class="adfilter">${[['all','All'],['requests','Requests'],['trial','Trial'],['paid','Paid'],['lapsed','Lapsed']].map(([k,n])=>`<button data-adf="${k}" aria-pressed="${f===k}">${n}${k==='requests'?` <em>${B.filter(b=>b.wants_sub||b.wants_verify).length}</em>`:''}</button>`).join('')}</div>
   <div class="adlist">${L.map(b=>{const [t,c]=st(b);return `<div class="adrow"><div class="ad-top"><div><b>${esc(b.name)}</b><span class="note small">${esc([b.area,b.owner_email].filter(Boolean).join(' · '))}</span></div><span class="tag ${c}">${esc(t)}</span></div>
     <div class="ad-meta"><span>${b.team} team</span><span>${b.bookings} bookings</span>${b.verified?'<span>Verified</span>':''}${b.founding?'<span>Founding</span>':''}${b.status!=='approved'?`<span class="warn">${esc(b.status)}</span>`:''}</div><button class="sec small admanage" data-admanage="${b.id}">Open dashboard</button>
     ${b.wants_sub||b.wants_verify?`<div class="ad-req">${b.wants_sub?`Wants Pro, ${b.wants_sub==='year'?'yearly':'monthly'}. `:''}${b.wants_verify?'Asked for the verified badge.':''}</div>`:''}
     <div class="ad-acts"><button class="mini" data-adact="month" data-b="${b.id}">+1 month</button><button class="mini" data-adact="year" data-b="${b.id}">+1 year</button><button class="mini" data-adact="forever" data-b="${b.id}">Free forever</button>
      <button class="mini" data-adver="${b.verified?0:1}" data-b="${b.id}">${b.verified?'Remove badge':'Verify'}</button><button class="mini" data-adst="${b.status==='suspended'?'approved':'suspended'}" data-b="${b.id}">${b.status==='suspended'?'Restore':'Suspend'}</button><a class="btn mini" href="/b/${esc(b.slug)}" target="_blank" rel="noopener">View</a></div></div>`}).join('')||'<div class="empty">Nothing here.</div>'}</div>${FOOT()}</section>`;
}
document.addEventListener('click',async e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  try{
  if(d.adf){UI.adf=d.adf;adminView();return}
  if(d.adact){busy(t,true);await rpc('admin_activate',{p_business:d.b,p_billing:d.adact});toast('Subscription updated.');adminView();return}
  if(d.adver){busy(t,true);await rpc('admin_verify',{p_business:d.b,p_ok:d.adver==='1'});toast(d.adver==='1'?'Verified.':'Badge removed.');adminView();return}
  if(d.adst){if(d.adst==='suspended'&&!confirm('Suspend this business? It will be hidden from clients.'))return;busy(t,true);await rpc('admin_set_business',{p_business:d.b,p_status:d.adst,p_plan:null,p_subscription:null,p_paid_until:null});toast('Updated.');adminView();return}
  }catch(x){toast(x.message);busy(t,false)}
});

/* ---------- Safety: report and block (App Store 1.2) ---------- */
function threadBar(t,pro){
  const mine=t.blocked_by===(pro?'pro':'client');
  return `<div class="tbar">${t.blocked_by?`<div class="blocked">${mine?'You blocked this conversation.':'This conversation is closed.'}${mine?' <button class="linkbtn" data-vblock="0">Unblock</button>':''}</div>`:''}
   <div class="tbar-acts"><button class="linkbtn small" data-report="thread">Report</button>${t.blocked_by?'':'<button class="linkbtn small" data-vblock="1">Block</button>'}</div></div>`;
}
function reportSheet(kind,target){
  UI.rep={kind,target};
  vsheet(`<h2>Report</h2><p class="note">Tell us what's wrong. Our team reviews every report, usually within 24 hours.</p>
   <div class="stlist">${['Abusive or offensive','Spam or scam','Fake or misleading','Something else'].map(r=>`<button class="stopt" data-vrep="${r}"><span><b>${r}</b></span></button>`).join('')}</div>
   <label for="rep-note">More detail <span class="note">(optional)</span></label><textarea id="rep-note" rows="3" maxlength="400"></textarea>`);
}
document.addEventListener('click',async e=>{
  const t=e.target.closest('button');if(!t)return;const d=t.dataset;
  try{
  if(d.report){if(!S.session){toast('Sign in to report.');return}
    if(d.report==='thread'){const T=UI.thread,other=[...(T?.msgs||[])].reverse().find(m=>m.sender_id!==uid());reportSheet(other?'message':'business',other?other.id:T.t.business_id)}
    else reportSheet(d.report,d.target);return}
  if(d.vrep){busy(t,true);const note=document.getElementById('rep-note')?.value.trim();await rpc('report_content',{p_kind:UI.rep.kind,p_target:UI.rep.target,p_reason:d.vrep+(note?': '+note:'')});closeV();toast('Thanks. We\'ll look into it.');return}
  if(d.vblock){const on=d.vblock==='1';if(on&&!confirm('Block this conversation? Neither of you will be able to send messages.'))return;busy(t,true);await rpc('block_thread',{p_thread:UI.thread.t.id,p_block:on});toast(on?'Blocked.':'Unblocked.');threadView(UI.thread.t.id);return}
  }catch(x){toast(x.message);busy(t,false)}
});

/* ---------- App Store mode: no outside payments inside the iPhone app (guideline 3.1.1) ---------- */
const IOS_APP=!!(window.Capacitor&&window.Capacitor.getPlatform&&window.Capacitor.getPlatform()==='ios')||/QueuelyiOS/.test(navigator.userAgent)||LS.get('lineup.iosmode',0)===1;
if(IOS_APP){
  const _plan=pPlan;
  pPlan=async function(){const B=await billing();const st=B.tier!=='pro'?'Inactive':B.status==='trialing'?`Free trial, ${B.days_left} day${B.days_left===1?'':'s'} left`:'Active';
    return `<div class="planhero"><span class="pl-st">${esc(BRAND.name)} Pro</span><h1>${st}</h1><p>Your plan covers your whole team, bookings, calendar, messages and dashboard.</p></div>
     <h2 class="sh">What's included</h2><div class="featgrid">${FEATS.map(([i,t])=>`<div><i>${sv18(i,20)}</i><span>${t}</span></div>`).join('')}</div>`};
  paywallSheet=function(){vsheet(`<h2 class="center">This business account is inactive</h2><p class="note center">Online bookings and the dashboard are paused. Existing bookings are kept.</p><button class="pri wide" data-vclose>OK</button>`)};
  pricing=function(){location.hash='#join'};
}

document.addEventListener('click',async e=>{const t=e.target.closest('[data-adrep]');if(!t)return;
  try{busy(t,true);await rpc('admin_resolve_report',{p_report:t.dataset.adrep,p_status:t.dataset.dismiss?'dismissed':'resolved',p_hide_review:t.dataset.hide==='1'});toast('Done.');adminView()}catch(x){toast(x.message);busy(t,false)}});

/* ---------- Owner preview bar on their public page ---------- */
function ownerBar(slug){
  const mine=(S.shops||[]).find(x=>x.shop.slug===slug);if(!mine)return;
  const el=document.createElement('div');el.className='ownerbar';
  el.innerHTML=`<span>This is what clients see</span><button data-ownerback>Back to dashboard</button>`;
  app.querySelector('.view')?.prepend(el);
}
document.addEventListener('click',async e=>{
  const t=e.target.closest('[data-ownerback],[data-admanage]');if(!t)return;
  if(t.dataset.ownerback!==undefined){S.mode='pro';location.hash='#dashboard';return}
  try{busy(t,true);const id=t.dataset.admanage;await rpc('admin_manage',{p_business:id});S.shops=null;await loadMe();await loadShop(id);S.mode='pro';UI.tab='home';UI.view=null;location.hash='#dashboard';toast('You can manage this business now.')}catch(x){toast(x.message);busy(t,false)}
});

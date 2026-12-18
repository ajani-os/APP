{
/* ============ Settings ============ */
const BRAND=/*BRAND*/{"name":"LineUp","tagline":"","supportEmail":"","supportWhatsApp":""}/*END*/;  // filled from brand.json when the app is built
const SB_URL='https://munukhhnnvokwkkfdrue.supabase.co';
const SB_KEY='sb_publishable_oB3EGMvQc69L00Ltl6pOGA_UrF-L233'; // publishable key: safe to be public. Never put a secret key here.
const SUPPORT_WHATSAPP=BRAND.supportWhatsApp||''; // e.g. '18765550100'. Shown on the Plan tab for upgrades. Leave blank to hide.
const SUPPORT_EMAIL=BRAND.supportEmail||'';    // e.g. 'hello@lineup.jm'
const AREAS=['Papine','Liguanea','Half Way Tree','New Kingston','Cross Roads','Constant Spring','Mona','Portmore','Spanish Town','Old Harbour','May Pen','Mandeville','Montego Bay','Ocho Rios'];
const PRESETS={barber:[['Low cut',1500,30],['Skin fade',2000,30],['Fade and beard',2500,45],['Shape up',800,15]],hair:[['Wash and set',3500,60],['Silk press',6000,90],['Trim',2000,30]],braids:[['Knotless braids',8000,240],['Cornrows',3000,90],['Boho braids',10000,300]],locs:[['Loc retwist',5000,120],['Starter locs',8000,180],['Loc style',3000,60]],nails:[['Gel manicure',3500,60],['Acrylic full set',6000,90],['Pedicure',4000,60]],lashes:[['Classic lash set',6500,90],['Volume set',8500,120],['Lash fill',4000,60]],brows:[['Brow shape',1500,20],['Brow tint',2000,30],['Brow lamination',5000,60]],makeup:[['Full glam',8000,90],['Soft glam',6000,60],['Bridal trial',10000,120]],spa:[['Facial',7000,60],['Massage, 60 min',8000,60],['Waxing',3000,30]],salon:[['Haircut',2500,45],['Colour',8000,120],['Blow dry',3000,45]]};

const sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});

/* ============ Helpers (all times shown in Jamaica time, UTC-5, no DST) ============ */
const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],WDL=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const pad=n=>String(n).padStart(2,'0');
const jp=d=>{const s=new Date(new Date(d).getTime()-5*36e5);return{y:s.getUTCFullYear(),m:s.getUTCMonth(),d:s.getUTCDate(),h:s.getUTCHours(),mi:s.getUTCMinutes(),dow:s.getUTCDay()}};
const ymd=(d=Date.now())=>{const p=jp(d);return p.y+'-'+pad(p.m+1)+'-'+pad(p.d)};
const dayAt=n=>{const p=jp(Date.now());return new Date(Date.UTC(p.y,p.m,p.d+n,17))};
const dow=s=>new Date(s+'T12:00:00-05:00').getUTCDay();
const dnum=s=>+s.slice(8,10);
const iso=(day,hm)=>day+'T'+hm+':00-05:00';
const tl=d=>{const p=jp(d);return (p.h%12||12)+':'+pad(p.mi)+' '+(p.h>=12?'pm':'am')};
const t12=t=>{let [h,m]=t.split(':').map(Number);return (h%12||12)+':'+pad(m)+' '+(h>=12?'pm':'am')};
const hm=d=>{const p=jp(d);return pad(p.h)+':'+pad(p.mi)};
const dayLabel=s=>{if(s===ymd())return 'Today';if(s===ymd(dayAt(1)))return 'Tomorrow';return WD[dow(s)]+' '+dnum(s)+' '+MO[+s.slice(5,7)-1]};
const onDay=s=>{const l=dayLabel(s);return l==='Today'||l==='Tomorrow'?l.toLowerCase():'on '+l};
const when=d=>dayLabel(ymd(d))+', '+tl(d);
const money=n=>'J$'+Math.round(Number(n)||0).toLocaleString('en-US');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const initials=n=>(n||'?').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
const dLabel=m=>m<60?m+' min':m%60?Math.floor(m/60)+' hr '+m%60+' min':m/60+' hr';
const DURS=[15,30,45,60,90,120,150,180];
const hueOf=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return 14+h%32};
const waNum=p=>{p=String(p||'').replace(/\D/g,'');return p.length===7?'1876'+p:p.length===10?'1'+p:p};
const nice=m=>/Failed to fetch|NetworkError|Load failed/i.test(m)?'No connection. Check your internet and try again.':/JWT|refresh token/i.test(m)?'Please sign in again.':/Invalid login/i.test(m)?'That email and password don\'t match.':/already registered/i.test(m)?'There\'s already an account with that email. Sign in instead.':/Password should be/i.test(m)?'Use a password with at least 6 characters.':m;
async function rpc(fn,args={}){const {data,error}=await sb.rpc(fn,args);if(error)throw new Error(nice(error.message));return data}
async function q(p){const {data,error}=await p;if(error)throw new Error(nice(error.message));return data}
const uid=()=>S.session?.user?.id||null;
const LS={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const anon=LS.get('lineup.anon',null)||(()=>{const a=Math.random().toString(36).slice(2,12);LS.set('lineup.anon',a);return a})();
const track=(name,biz=null,props={})=>{sb.rpc('log_event',{p_name:name,p_business:biz,p_props:props,p_anon:anon}).then(()=>{},()=>{})};
const mapUrl=b=>b.lat!=null&&b.lng!=null?`https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([b.business_name||b.name,b.address,b.area,'Jamaica'].filter(Boolean).join(', '));
const shopLink=slug=>location.origin+'/b/'+slug;

function avatar(name,url,id){
  if(url)return `<img src="${esc(url)}" alt="${esc(name)}" loading="lazy">`;
  const h=hueOf(id||name),gid='g'+String(id||name).replace(/\W/g,'').slice(0,12);
  return `<svg viewBox="0 0 120 90" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(name)}"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h} 35% 93%)"/><stop offset="1" stop-color="hsl(${h} 40% 82%)"/></linearGradient></defs><rect width="120" height="90" fill="url(#${gid})"/><circle cx="60" cy="40" r="17" fill="hsl(${h} 25% 62%)"/><path d="M26 96c3-22 17-33 34-33s31 11 34 33z" fill="hsl(${h} 25% 62%)"/><text x="60" y="46" text-anchor="middle" font-family="-apple-system,Inter,sans-serif" font-weight="600" font-size="15" fill="#fff">${esc(initials(name))}</text></svg>`;
}
const stars=(v,n)=>v?`<span class="stars" aria-label="Rated ${Number(v).toFixed(1)} out of 5">★ ${Number(v).toFixed(1)}<span>(${n})</span></span>`:'<span class="note small">New</span>';
const liveBadge=(st,open)=>st==='closed'||!open?'<span class="badge"><i class="dot closed"></i>Closed now</span>':st==='busy'?'<span class="badge"><i class="dot busy"></i>Busy right now</span>':st==='walkins'?'<span class="badge"><i class="dot"></i>Taking walk-ins</span>':'<span class="badge"><i class="dot"></i>Open now</span>';
let tt;function toast(m){const el=document.getElementById('toast');el.textContent=m;el.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('show'),3600)}
const loading=()=>`<div class="loading"><span class="spin" aria-label="Loading"></span></div>`;
const errBox=(m,retry)=>`<div class="empty"><p style="margin:0 0 12px">${esc(m)}</p>${retry?'<button data-retry>Try again</button>':''}</div>`;
function busy(btn,on,label){if(!btn)return;if(on){btn.dataset.l=btn.innerHTML;btn.disabled=true;btn.innerHTML='<span class="spin" style="width:16px;height:16px;border-width:2px;border-top-color:currentColor"></span>'}else{btn.disabled=false;btn.innerHTML=label||btn.dataset.l||''}}
function ics(a){
  const f=d=>new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//'+BRAND.name+'//EN','BEGIN:VEVENT','UID:'+a.id+'@lineup','DTSTAMP:'+f(Date.now()),'DTSTART:'+f(a.starts_at),'DTEND:'+f(new Date(a.starts_at).getTime()+(a.duration_min||30)*6e4),'SUMMARY:'+(a.service+' with '+a.staff_name).replace(/,/g,'\\,'),'LOCATION:'+[a.business_name,a.address,a.area].filter(Boolean).join(' ').replace(/,/g,'\\,'),'BEGIN:VALARM','TRIGGER:-PT2H','ACTION:DISPLAY','DESCRIPTION:Your cut is in 2 hours','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const u=URL.createObjectURL(new Blob([body],{type:'text/calendar'}));const l=document.createElement('a');l.href=u;l.download='lineup-booking.ics';l.click();setTimeout(()=>URL.revokeObjectURL(u),2000);
}

/* ============ State ============ */
const S={mode:'client',session:null,profile:null,shops:null,shop:null,role:null,staff:[],services:[],tier:'free',me:null};
const UI={f:null,unreadAll:0,proUnread:0,q:'',area:null,cat:null,near:null,sort:'best',bk:{},tab:'today',dash:null,view:null,rng:30,jstep:1,authMode:'signin',authNext:null,resched:null};
const app=document.getElementById('app');

async function loadMe(){
  if(!uid()){S.profile=null;S.shops=null;S.shop=null;return}
  S.profile=await q(sb.from('profiles').select('*').eq('id',uid()).maybeSingle()).catch(()=>null);
  const rows=await q(sb.from('business_members').select('role, business:businesses(*)').eq('user_id',uid())).catch(()=>[]);
  S.shops=(rows||[]).filter(r=>r.business).map(r=>({role:r.role,shop:r.business}));
}
async function loadShop(id){
  const pick=S.shops.find(x=>x.shop.id===id)||S.shops.find(x=>x.shop.id===LS.get('lineup.shop',null))||S.shops.find(x=>x.role==='owner')||S.shops[0];
  if(!pick){S.shop=null;return}
  S.shop=pick.shop;S.role=pick.role;LS.set('lineup.shop',S.shop.id);
  const [staff,services,tier]=await Promise.all([
    q(sb.from('staff').select('*').eq('business_id',S.shop.id).order('sort').order('created_at')),
    q(sb.from('services').select('*').eq('business_id',S.shop.id).order('sort').order('created_at')),
    rpc('biz_tier',{b:S.shop.id})]);
  S.staff=staff;S.services=services;S.tier=tier==='pro'?'pro':'free';
  S.me=staff.find(s=>s.user_id===uid())||null;
  if(UI.view===null||!staff.some(s=>s.id===UI.view))UI.view=S.me?S.me.id:(staff.length===1?staff[0].id:'');
}

/* ============ App shell: app bar, tab bars, install ============ */
const buzz=(n=8)=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
let navDepth=0;
const setTitle=t=>{const el=document.getElementById('abtitle');if(el)el.textContent=t};
let deferredInstall=null;
const standalone=()=>window.matchMedia?.('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;document.querySelectorAll('[data-install-slot]').forEach(x=>x.innerHTML=installCard(x.dataset.installSlot))});
window.addEventListener('appinstalled',()=>{deferredInstall=null;track('app_installed');toast(BRAND.name+' is on your home screen.');document.querySelectorAll('[data-install-slot]').forEach(x=>x.innerHTML='')});
function installCard(kind){
  if(standalone()||LS.get('lineup.hideinstall',0)>Date.now())return '';
  const how=deferredInstall?`<button class="pri mini" id="doinstall">Install</button>`:isIOS()?`<span class="note small">Tap <b>Share</b> <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-3px"><path d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7"/></svg> then <b>Add to Home Screen</b>.</span>`:'';
  if(!how)return '';
  return `<div class="install${kind==='slim'?' slim':''}"><div class="ic-app"><i></i></div><div><b>Get the ${esc(BRAND.name)} app</b><span class="note small">Opens full screen from your home screen. No app store needed.</span></div>${how}<button class="x" id="hideinstall" aria-label="Not now">✕</button></div>`;
}

/* Home: personal section above the landing page */
async function accountView(){
  const legalRows=`<a class="rowlink" href="#pricing"><span><b>Pricing for barbers</b></span>${IC.chev}</a><a class="rowlink" href="#privacy"><span><b>Privacy</b></span>${IC.chev}</a><a class="rowlink" href="#terms"><span><b>Terms</b></span>${IC.chev}</a>`;
  if(!S.session){
    app.innerHTML=`<section class="view wrap"><div class="empty" style="margin-top:4px"><h3 style="margin-bottom:6px">Sign in to ${esc(BRAND.name)}</h3><p style="margin:0 0 14px">Keep your bookings in one place, save barbers and earn perks.</p><a class="btn pri" href="#signin">Sign in</a> <a class="btn" href="#signup">Create account</a></div>
     <div data-install-slot="card">${installCard('card')}</div>
     <h2 class="sh">Cut hair?</h2><a class="rowlink pro" href="#join"><span class="ic">${IC.today}</span><span><b>Set up your shop</b><span class="note small">About 3 minutes. First 30 days of Pro free.</span></span>${IC.chev}</a>
     <h2 class="sh">About</h2><div class="group">${legalRows}</div><p class="note center" style="margin-top:24px">${esc(BRAND.name)} · Made in Jamaica</p></section>`;return;
  }
  const pr=S.profile||{};
  app.innerHTML=`<section class="view wrap">
   <div class="me-card"><span class="av">${avatar(pr.full_name||S.session.user.email,pr.photo_url,uid())}</span><div><b>${esc(pr.full_name||'Your account')}</b><span class="note small">${esc(S.session.user.email)}</span></div></div>
   <div data-install-slot="card">${installCard('card')}</div>
   ${S.shops?.length?`<a class="rowlink pro" href="#dashboard"><span class="ic">${IC.today}</span><span><b>Barber mode</b><span class="note small">${esc(S.shops.map(x=>x.shop.name).join(', '))}</span></span>${IC.chev}</a>`:`<a class="rowlink pro" href="#join"><span class="ic">${IC.today}</span><span><b>Cut hair? Set up your shop</b><span class="note small">About 3 minutes. First 30 days of Pro free.</span></span>${IC.chev}</a>`}
   <h2 class="sh">Your details</h2><div class="box" style="margin-top:0"><div class="two"><div><label for="s-name" style="margin-top:0">Full name</label><input id="s-name" value="${esc(pr.full_name||'')}" autocomplete="name"></div><div><label for="s-phone" style="margin-top:0">WhatsApp number</label><input id="s-phone" inputmode="tel" value="${esc(pr.phone||'')}" autocomplete="tel"></div>
    <div><label for="s-area">Your area</label><select id="s-area"><option value="">Not set</option>${AREAS.map(a=>`<option ${pr.home_area===a?'selected':''}>${a}</option>`).join('')}</select></div></div>
    <button class="pri" id="saveme" style="margin-top:16px">Save</button></div>
   <h2 class="sh">Messages from ${esc(BRAND.name)}</h2><div class="box" style="margin-top:0;padding-block:6px">${[['notif_reminders','Booking reminders','Before each booking'],['notif_due_cut','Time for a cut','A nudge when you\'re usually due, at most once a cycle'],['notif_open_chair','Open chair alerts','When a barber you saved has a gap today'],['notif_marketing','News and offers','Off unless you turn it on']].map(([k,l,s])=>`<div class="setrow"><div><b>${l}</b><span class="note">${s}</span></div><label class="sw"><input type="checkbox" data-pref="${k}" ${pr[k]?'checked':''} aria-label="${l}"><span></span></label></div>`).join('')}</div>
   <h2 class="sh">About</h2><div class="group">${legalRows}</div>
   <h2 class="sh">Your data</h2><div class="group"><button class="rowlink" id="export"><span><b>Download my data</b></span>${IC.chev}</button><button class="rowlink" id="signout"><span><b>Sign out</b></span></button><button class="rowlink" id="delacct"><span><b style="color:var(--warn)">Delete my account</b></span></button></div>
   <p class="note center" style="margin-top:24px">${esc(BRAND.name)} · Made in Jamaica</p></section>`;
}

/* Barber mode: More tab */
const staffChips=()=>S.staff.filter(s=>s.active).length>1?`<div class="chips" role="group" aria-label="Showing" style="margin:0 0 14px">${UI.tab==='availability'?'':`<button data-viewc="" aria-pressed="${!UI.view}">Whole shop</button>`}${S.staff.filter(s=>s.active).map(s=>`<button data-viewc="${s.id}" aria-pressed="${chair()===s.id&&(UI.view||UI.tab==='availability')?'true':'false'}">${esc(s.display_name)}</button>`).join('')}</div>`:'';

/* ============ Landing page ============ */
/* ============ Find a barber ============ */
let exT,exSeq=0;
function nearMe(btn){
  if(UI.near){UI.near=null;if(UI.sort==='near')UI.sort='best';explore();return}
  const m=document.getElementById('nearmsg');
  if(!navigator.geolocation){m.textContent='Your browser can\'t share location. Pick an area instead.';return}
  m.textContent='We use your location once, only to sort barbers by distance. It isn\'t saved.';
  busy(btn,true);
  navigator.geolocation.getCurrentPosition(p=>{UI.near={lat:p.coords.latitude,lng:p.coords.longitude};UI.area=null;UI.sort='near';explore()},
    ()=>{busy(btn,false,'📍 Near me');m.textContent='No problem. Pick your area instead.'},{enableHighAccuracy:false,timeout:10000,maximumAge:600000});
}

/* ============ Barber page and booking ============ */
async function guestView(token){
  app.innerHTML=`<section class="view wrap">${loading()}</section>`;
  try{
    const a=await rpc('guest_booking',{p_token:token});if(!a)throw new Error('');
    const live=['pending','booked'].includes(a.status)&&new Date(a.starts_at)>Date.now();
    app.innerHTML=`<section class="view wrap"><div class="auth"><h1>Your booking</h1><p class="lead">${esc(a.business_name)}</p><div class="form">
     <div class="kv"><span>When</span><b>${esc(when(a.starts_at))}</b><span>With</span><b>${esc(a.staff_name)}</b><span>Service</span><b>${esc(a.service)}, ${money(a.price_jmd)}</b><span>Status</span><b>${{pending:'Waiting for the shop to confirm',booked:'Booked',arrived:'In the shop',done:'Done',noshow:'Missed',cancelled:'Cancelled'}[a.status]||a.status}</b></div>
     <div class="share">${live?'<button class="mini" id="gcal">Add to calendar</button>':''}<a class="btn mini" href="${esc(mapUrl(a))}" target="_blank" rel="noopener">Directions</a>${a.phone?`<a class="btn mini" href="https://wa.me/${waNum(a.phone)}" target="_blank" rel="noopener">WhatsApp the shop</a>`:''}</div>
     ${live?`<button class="wide danger" id="gcancel" data-token="${esc(token)}">Cancel this booking</button><p class="err" id="gerr" role="alert"></p><p class="note">To change the time, cancel and book again, or message the shop.</p>`:`<a class="btn pri wide" href="#b-${esc(a.staff_id)}">Book again</a>`}
    </div></div></section>`;
    UI.gb=a;
  }catch(e){app.innerHTML=`<section class="view wrap">${errBox('We couldn\'t find that booking.',false)}</section>`}
}

/* ============ Sign in ============ */
function authView(mode){
  if(S.session){location.hash=UI.authNext||'#account';return}
  UI.authMode=mode;const up=mode==='signup';
  app.innerHTML=`<section class="view wrap"><div class="auth"><h1>${up?'Create your account.':'Welcome back.'}</h1><p class="lead">${up?'Book faster, keep your bookings in one place and earn perks at your barber.':'Sign in to see your bookings and your shop.'}</p>
   <form class="form" id="authf" novalidate>
   ${up?`<label for="u-name" style="margin-top:0">Full name</label><input id="u-name" autocomplete="name" placeholder="Your name" required>
   <label for="u-phone">WhatsApp number</label><input id="u-phone" inputmode="tel" autocomplete="tel" placeholder="876 555 0123">`:''}
   <label for="u-email" ${up?'':'style="margin-top:0"'}>Email</label><input id="u-email" type="email" autocomplete="email" placeholder="you@example.com" required>
   <label for="u-pass">Password</label><input id="u-pass" type="password" autocomplete="${up?'new-password':'current-password'}" placeholder="${up?'At least 6 characters':''}" required>
   ${up?`<label style="display:flex;gap:10px;align-items:flex-start;font-weight:400;margin-top:16px"><input type="checkbox" id="u-terms" style="width:22px;min-height:22px;margin-top:2px"> <span class="note">I agree to the <a href="#terms" target="_blank">terms</a> and <a href="#privacy" target="_blank">privacy policy</a>.</span></label>`:''}
   <button class="pri wide" type="submit" id="authgo">${up?'Create account':'Sign in'}</button><p class="err" id="uerr" role="alert"></p>
   ${up?'':'<button type="button" id="forgot" style="border:0;color:var(--blue);margin-top:4px">Forgot password?</button>'}
   <div class="or">or</div>${up?'<a class="btn wide" href="#signin" style="margin-top:0">I already have an account</a>':'<a class="btn wide" href="#signup" style="margin-top:0">Create an account</a>'}
   <p class="note center" style="margin-top:14px">You can also book as a guest without an account.</p></form></div></section>`;
}
async function doAuth(btn){
  const up=UI.authMode==='signup',email=document.getElementById('u-email').value.trim(),pass=document.getElementById('u-pass').value,err=document.getElementById('uerr');
  err.textContent='';
  if(!/^\S+@\S+\.\S+$/.test(email)){err.textContent='Enter your email.';return}
  if(pass.length<6){err.textContent='Use a password with at least 6 characters.';return}
  busy(btn,true);
  try{
    if(up){
      const name=document.getElementById('u-name').value.trim(),phone=document.getElementById('u-phone').value.replace(/\D/g,'');
      if(!name){err.textContent='Add your name.';busy(btn,false);return}
      if(!document.getElementById('u-terms').checked){err.textContent='Please agree to the terms to continue.';busy(btn,false);return}
      const {data,error}=await sb.auth.signUp({email,password:pass,options:{data:{full_name:name},emailRedirectTo:location.origin+'/'}});
      if(error)throw new Error(nice(error.message));
      LS.set('lineup.pendingprofile',{phone,terms:new Date().toISOString()});
      if(!data.session){app.innerHTML=`<section class="view wrap"><div class="auth"><h1>Check your email.</h1><p class="lead">We sent a link to ${esc(email)}. Tap it to finish creating your account, then come back here.</p></div></section>`;return}
    }else{
      const {error}=await sb.auth.signInWithPassword({email,password:pass});if(error)throw new Error(nice(error.message));
    }
    toast(up?'Welcome to '+BRAND.name+'.':'Signed in.');
  }catch(e){err.textContent=e.message;busy(btn,false)}
}
async function finishProfile(){
  const pp=LS.get('lineup.pendingprofile',null);if(!pp||!uid())return;
  const patch={accepted_terms_at:pp.terms};if(pp.phone)patch.phone=pp.phone;
  await sb.from('profiles').update(patch).eq('id',uid());localStorage.removeItem('lineup.pendingprofile');
}

function confirmDialog(title,body,okLabel,danger){return new Promise(res=>{
  const d=document.createElement('dialog');d.innerHTML=`<div class="in"><h2>${title}</h2><p class="note">${body}</p><div class="row" style="justify-content:flex-end;margin-top:18px"><button value="no">Not now</button><button value="ok" class="${danger?'danger':'pri'}">${okLabel}</button></div></div>`;
  document.body.appendChild(d);d.addEventListener('click',e=>{const b=e.target.closest('button');if(b||e.target===d){d.close?.();d.remove();res(b?.value==='ok')}});if(d.showModal)d.showModal();else{d.setAttribute('open','')}})}

/* ============ Pricing ============ */
async function pricing(){
  app.innerHTML=`<section class="view wrap"><div class="hero"><h1>Simple pricing.<br>No commission.</h1><p>Customers book free. Barbers pay one flat price and keep every dollar from their cuts.</p></div><div id="plans">${loading()}</div>
   <div class="feat">${[['No commission','You keep every dollar from your cuts.'],['Walk-in line','Add walk-ins in one tap and see how long the wait is.'],['Cash logging','Tap Done and the cash is counted. See today\'s takings live.'],['No-show protection','Repeat no-shows must be confirmed first. Block anyone who keeps missing.'],['Earnings','Takings, cash versus card, busiest days and top services.'],['Online payments','Deposits and card payments are coming later.']].map(x=>`<div><i></i><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('')}</div>
   <div class="faq"><h2>Questions</h2>${[['Do customers pay to use '+BRAND.name+'?','No. Booking is free for customers. They pay for their cut at the shop as usual.'],['What happens after the 30 day trial?','You move to the Free plan automatically. Nothing is deleted and nothing is charged. Upgrade to Pro whenever you want.'],['How do I pay for Pro?','Online card payments are coming. For now, choose Pro in your business suite and we\'ll arrange payment by bank transfer or Lynk and switch you on.'],['Can I take days off?','Yes. Block any date or a few hours, change your hours, or pause bookings completely.'],['Can my whole shop use it?','Yes. Each barber gets their own calendar, and the owner sees everyone.']].map(q=>`<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('')}</div></section>`;
  try{
    const P=await q(sb.from('plans').select('*').eq('active',true).order('sort'));
    const free=P.find(p=>p.id==='free'),pro=P.find(p=>p.id==='pro');
    const card=(n,price,per,sub,f,cta,best)=>`<div class="plan${best?' best':''}">${best?'<span class="flag">Best value</span>':''}<h3>${n}</h3><div class="pr">${price} <small>${per}</small></div><p class="sub">${sub}</p><ul>${f.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><a class="btn ${best?'pri':''}" href="#join">${cta}</a></div>`;
    document.getElementById('plans').innerHTML=`<div class="plans">
     ${free?card('Free','J$0','forever',`Up to ${free.monthly_booking_limit} online bookings a month.`,free.features||[],'Start free'):''}
     ${pro&&pro.price_jmd_week?card('Pro weekly',money(pro.price_jmd_week),'/ week','Pay as you go. Stop any week.',pro.features||[],'Start 30 days free'):''}
     ${pro?card('Pro monthly',money(pro.price_jmd_month),'/ month',pro.price_jmd_week?`Saves about ${money(pro.price_jmd_week*52/12-pro.price_jmd_month)} a month compared with weekly.`:'Everything, unlimited.',pro.features||[],'Start 30 days free',1):''}</div>
     <p class="note center" style="margin-top:18px">Every new shop gets 30 days of Pro free. No card needed.</p>`;
  }catch(e){document.getElementById('plans').innerHTML=errBox(e.message,true)}
}

/* ============ Shop set-up (under 5 minutes) ============ */
const J={cat:'barber',shop:'',name:'',phone:'',area:'',addr:'',lat:null,lng:null,mobile:false,ref:'',services:PRESETS.barber.map(([n,p,d])=>({n,p,d})),days:[2,3,4,5,6],open:'09:00',close:'18:00'};
function join(){
  if(!S.session){UI.authNext='#join';app.innerHTML=`<section class="view wrap"><div class="auth"><h1>Set up your shop.</h1><p class="lead">First, create your free account or sign in. Then it takes about 3 minutes.</p><div class="form"><a class="btn pri wide" href="#signup" style="margin-top:0">Create account</a><a class="btn wide" href="#signin">I already have an account</a></div></div></section>`;return}
  if(S.shops?.length&&!UI.another){location.hash='#dashboard';return}
  if(!J.name&&S.profile?.full_name)J.name=S.profile.full_name;if(!J.phone&&S.profile?.phone)J.phone=S.profile.phone;
  const ref=new URLSearchParams(location.search).get('ref');if(ref&&!J.ref)J.ref=ref;
  app.innerHTML=`<section class="view wrap">
   <div class="hero" style="padding-bottom:20px"><h1>Set up your shop.</h1><p>Three quick steps. Customers can book you as soon as you finish.</p></div>
   <div class="build"><div class="form"><div class="steps" id="jsteps"></div><div id="jbody"></div></div>
   <div class="side"><p class="note" style="margin:0 0 10px">How customers will see you</p><div id="prev"></div></div></div></section>`;
  jbody();preview();
}
const svRow=(L)=>L.map((s,i)=>`<div class="svrow"><input data-sn="${i}" value="${esc(s.n)}" aria-label="Service name" placeholder="e.g. Skin fade"><input data-sp="${i}" value="${esc(s.p)}" inputmode="numeric" aria-label="Price in J$" placeholder="1500"><select data-sd="${i}" aria-label="How long it takes">${DURS.map(m=>`<option value="${m}" ${+s.d===m?'selected':''}>${dLabel(m)}</option>`).join('')}</select><button data-srm="${i}" aria-label="Remove service">✕</button></div>`).join('');
const SVH='<div class="svh"><span>Service</span><span>Price (J$)</span><span>Time</span><span></span></div>';
const dayChips=(sel,attr)=>`<div class="dchk">${[1,2,3,4,5,6,0].map(d=>`<label><input type="checkbox" ${attr}="${d}" ${sel.includes(d)?'checked':''}>${WD[d]}</label>`).join('')}</div>`;
function jbody(){
  const st=UI.jstep,el=document.getElementById('jbody');if(!el)return;
  document.getElementById('jsteps').innerHTML=['Your shop','Services','Hours'].map((n,i)=>`<span class="${i+1===st?'on':i+1<st?'dn':''}"><i>${i+1<st?'✓':i+1}</i>${n}</span>`).join('');
  if(st===1)el.innerHTML=`<h2>Your shop</h2><p class="lead">Who you are and where to find you.</p>
    <label>What do you do?</label><div class="chips" style="justify-content:flex-start;margin:0">${CATS.map(([v,n])=>`<button type="button" data-jcat="${v}" aria-pressed="${J.cat===v}">${n.replace(/s$/,'')}</button>`).join('')}</div>
    <div class="two"><div><label for="j-shop">Shop name</label><input id="j-shop" data-j="shop" value="${esc(J.shop)}" placeholder="Fresh Cuts"></div><div><label for="j-name">Your name (what customers see)</label><input id="j-name" data-j="name" value="${esc(J.name)}" autocomplete="name" placeholder="Dwayne"></div>
    <div><label for="j-phone">WhatsApp number</label><input id="j-phone" data-j="phone" inputmode="tel" value="${esc(J.phone)}" placeholder="876 555 0123"></div><div><label for="j-area">Area</label><select id="j-area" data-j="area"><option value="">Pick your area</option>${AREAS.map(a=>`<option ${a===J.area?'selected':''}>${a}</option>`).join('')}</select></div></div>
    <label for="j-addr">Shop address</label><input id="j-addr" data-j="addr" value="${esc(J.addr)}" placeholder="Shop 6, Papine Square">
    <div class="row" style="margin-top:12px"><button type="button" class="mini" id="jloc">${J.lat?'📍 Location saved':'📍 Use my location'}</button><span class="note small" id="jlocmsg">Helps customers nearby find you. Optional.</span></div>
    <div class="setrow"><div><b>I also go to clients</b><span class="note">House calls and events</span></div><label class="sw"><input type="checkbox" id="j-mobile" ${J.mobile?'checked':''} aria-label="I also go to clients"><span></span></label></div>
    <label for="j-ref">Referral code <span class="note">(optional)</span></label><input id="j-ref" data-j="ref" value="${esc(J.ref)}" placeholder="From the barber who sent you" style="text-transform:uppercase">`;
  if(st===2)el.innerHTML=`<h2>Services and prices</h2><p class="lead">Edit these to match your menu. You can change them any time.</p>${SVH}<div id="svs">${svRow(J.services)}</div><button type="button" id="addsv">+ Add a service</button>`;
  if(st===3)el.innerHTML=`<h2>When do you work?</h2><p class="lead">Customers can book every 30 minutes inside these hours. Add breaks and days off later.</p>
    <label>Working days</label>${dayChips(J.days,'data-wd')}
    <div class="two"><div><label for="j-open">Opens</label><input id="j-open" type="time" step="1800" data-j="open" value="${J.open}"></div><div><label for="j-close">Closes</label><input id="j-close" type="time" step="1800" data-j="close" value="${J.close}"></div></div>
    <div class="banner"><b>Your first 30 days of Pro are free.</b> Unlimited bookings and every feature. After that you move to the Free plan unless you choose Pro. No card needed.</div>`;
  el.innerHTML+=`<p class="err" id="jerr" role="alert"></p><div class="navb">${st>1?'<button type="button" id="jback">Back</button>':'<span></span>'}${st<3?'<button class="pri" type="button" id="jnext">Continue</button>':'<button class="pri" type="button" id="publish">Open my shop</button>'}</div>`;
  el.classList.remove('reveal');void el.offsetWidth;el.classList.add('reveal');
}
const cleanSv=L=>L.filter(s=>String(s.n).trim()&&+s.p>0).map(s=>({n:String(s.n).trim(),p:Math.round(+s.p),d:+s.d||30}));
function preview(){const el=document.getElementById('prev');if(!el)return;const sv=cleanSv(J.services);
  el.innerHTML=`<div class="bc"><div class="ph">${avatar(J.name||'Your name',null,'preview')}<span class="nx">${J.days.length?'<b>●</b> Taking bookings':'Add working days'}</span></div><div class="bd"><h3>${esc(J.name.trim()||'Your name')}</h3><div class="loc">${esc(J.shop.trim()||'Your shop')}${J.area?', '+esc(J.area):''}</div><div class="ft"><span class="note small">New</span>${sv.length?'<span><span class="note">From </span><b>'+money(Math.min(...sv.map(s=>s.p)))+'</b></span>':''}</div></div></div>`}
function jcheck(){
  const err=document.getElementById('jerr'),f=m=>{err.textContent=m;return false};
  if(UI.jstep===1){if(J.shop.trim().length<2)return f('Add your shop name.');if(J.name.trim().length<2)return f('Add your name as customers will see it.');if(J.phone.replace(/\D/g,'').length<7)return f('Add your WhatsApp number.');if(!J.area&&!J.lat)return f('Pick your area so customers can find you.')}
  if(UI.jstep===2){if(!cleanSv(J.services).length)return f('Add at least one service with a price.')}
  if(UI.jstep===3){if(!J.days.length)return f('Pick at least one working day.');if(J.close<=J.open)return f('Closing time must be after opening time.')}
  return true;
}
async function publish(btn){
  if(!jcheck())return;busy(btn,true);
  try{
    const id=await rpc('create_business',{p_name:J.shop.trim(),p_category:J.cat,p_display_name:J.name.trim(),p_phone:J.phone.replace(/\D/g,''),p_area:J.area||null,p_parish:null,p_address:J.addr.trim()||null,p_lat:J.lat,p_lng:J.lng,
      p_services:cleanSv(J.services).map(s=>({name:s.n,price_jmd:s.p,duration_min:s.d})),p_hours:J.days.map(d=>({weekday:d,start:J.open,end:J.close})),p_referral_code:J.ref.trim()||null,p_mobile_service:J.mobile});
    UI.another=false;await loadMe();await loadShop(id);UI.tab='today';UI.jstep=1;
    toast('Your shop is open. Share your link to get your first booking.');location.hash='#dashboard';
  }catch(e){document.getElementById('jerr').textContent=e.message;busy(btn,false)}
}

/* ============ Business suite ============ */
async function dash(){
  if(!S.session){UI.authNext='#dashboard';location.hash='#signin';return}
  if(!S.shops)await loadMe();
  if(!S.shops.length){location.hash='#join';return}
  if(!S.shop)await loadShop();
  shellFor('dashboard');
  app.innerHTML=`<section class="view wrap">${S.shop.status!=='approved'?'<div class="banner warn" style="margin-top:0">Your shop is waiting for a quick check before customers can find it. You can set everything up in the meantime.</div>':''}<div id="pane">${loading()}</div></section>`;
  pane();
}
const chair=()=>UI.view||S.me?.id||S.staff[0]?.id;
async function pane(){
  const el=document.getElementById('pane');if(!el)return;
  const f={today:pToday,inbox:pInbox,services:pServices,availability:pAvail,profile:pProfile,insights:pInsights,plan:pPlan,more:pMore}[UI.tab]||pToday;
  try{const html=await f();if(document.getElementById('pane')===el){el.innerHTML=`<div class="pane">${['today','availability','insights'].includes(UI.tab)?staffChips():''}${html}</div>`;window.scrollTo({top:0,behavior:'instant'})}}
  catch(e){el.innerHTML=errBox(e.message,true)}
}
const swc=(id,on,label,sub,attr='')=>`<div class="setrow"><div><b>${label}</b>${sub?`<span class="note">${sub}</span>`:''}</div><label class="sw"><input type="checkbox" id="${id}" ${attr} ${on?'checked':''} aria-label="${esc(label)}"><span></span></label></div>`;
const upsell=w=>`<div class="lock"><div class="lk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></div><h2>${w} is part of Pro.</h2><p>See your takings, cash versus card, average ticket, no-show rate, busiest days and top services.</p><div class="ctas"><button class="pri" data-tab="plan">See Pro</button></div></div>`;

async function apptForm(){
  const el=document.getElementById('apptform');if(el.innerHTML){el.innerHTML='';return}
  const st=chair(),svcs=S.services.filter(s=>s.active&&(!s.staff_id||s.staff_id===st));
  el.innerHTML=`<div class="box" style="margin:0 0 14px"><h3>New booking${S.staff.length>1?' for '+esc(S.staff.find(s=>s.id===st)?.display_name||''):''}</h3><p class="note">For phone, WhatsApp and Instagram bookings. ${esc(dayLabel(UI.dash))}.</p>
   <div class="two"><div><label for="na-svc">Service</label><select id="na-svc">${svcs.map(s=>`<option value="${s.id}">${esc(s.name)} · ${money(s.price_jmd)}</option>`).join('')}</select></div><div><label for="na-time">Time</label><select id="na-time"><option>Loading…</option></select></div>
   <div><label for="na-name">Client name</label><input id="na-name" placeholder="e.g. Andre"></div><div><label for="na-phone">Phone <span class="note">(optional)</span></label><input id="na-phone" inputmode="tel" placeholder="876 555 0123"></div></div>
   <button class="pri" id="na-save" style="margin-top:14px">Save booking</button><p class="err" id="na-err" role="alert"></p></div>`;
  naTimes();
}
async function naTimes(){
  const sel=document.getElementById('na-time'),svc=document.getElementById('na-svc').value;if(!sel)return;
  try{const r=await rpc('get_slots',{p_staff:chair(),p_service:svc,p_day:UI.dash,p_addons:[],p_exclude:null});sel.innerHTML=r.length?r.map(x=>`<option value="${x.slot_start}">${tl(x.slot_start)}</option>`).join(''):'<option value="">No open times</option>'}
  catch(e){sel.innerHTML='<option value="">Couldn\'t load times</option>'}
}
async function saveAppt(btn){
  const err=document.getElementById('na-err'),t=document.getElementById('na-time').value,name=document.getElementById('na-name').value.trim();
  if(!t){err.textContent='Pick a time.';return}if(name.length<2){err.textContent='Add the client\'s name.';return}
  busy(btn,true);
  try{await rpc('pro_add_appointment',{p_staff:chair(),p_service:document.getElementById('na-svc').value,p_starts_at:t,p_client:null,p_name:name,p_phone:document.getElementById('na-phone').value||null,p_source:'pro',p_force:false});toast('Booking saved.');pane()}
  catch(e){err.textContent=e.message;busy(btn,false)}
}
function walkForm(){
  const el=document.getElementById('walkform');if(el.innerHTML){el.innerHTML='';return}
  el.innerHTML=`<div class="two"><div><label for="w-name">Name</label><input id="w-name" placeholder="e.g. Marlon"></div><div><label for="w-svc">Service</label><select id="w-svc"><option value="">Not sure yet</option>${S.services.filter(s=>s.active).map(s=>`<option value="${s.id}">${esc(s.name)} · ${money(s.price_jmd)}</option>`).join('')}</select></div></div>
   <label for="w-phone">Phone <span class="note">(optional, builds their client card)</span></label><input id="w-phone" inputmode="tel" placeholder="876 555 0123"><button class="pri" id="w-save" style="margin:12px 0">Add to the line</button><p class="err" id="w-err" role="alert"></p>`;
  document.getElementById('w-name').focus();
}

async function pAvail(){
  const st=chair();if(!st)return '<div class="empty">Add a barber first.</div>';
  const s=S.staff.find(x=>x.id===st);
  const [H,B,O]=await Promise.all([q(sb.from('working_hours').select('*').eq('staff_id',st)),q(sb.from('breaks').select('*').eq('staff_id',st)),q(sb.from('time_off').select('*').eq('staff_id',st).gte('ends_at',new Date().toISOString()).order('starts_at'))]);
  const paused=O.find(o=>o.reason==='Paused');
  UI.wk={};for(let d=0;d<7;d++){const h=H.find(x=>x.weekday===d),b=B.find(x=>x.weekday===d);UI.wk[d]={on:!!h,s:h?h.start_time.slice(0,5):'09:00',e:h?h.end_time.slice(0,5):'18:00',b:!!b,bs:b?b.start_time.slice(0,5):'13:00',be:b?b.end_time.slice(0,5):'13:30'}}
  UI.paused=paused;
  return `<p class="lead" style="margin-top:0">${S.staff.length>1?esc(s.display_name)+'\'s hours. ':''}Your booking page updates straight away.</p>
   <div class="box">${swc('a-pause',!!paused,'Pause all online bookings','For holidays or busy weeks. Your page stays up, but no one can book until you turn this off.')}</div>
   <div class="box"><h3>Weekly hours</h3><p class="note">Turn a day on, set your hours and an optional lunch break.</p><div id="wk">${wkRows()}</div>
    <div class="two"><div><label for="a-buf">Clean-up time after each client</label><select id="a-buf">${[0,5,10,15].map(n=>`<option value="${n}" ${s.buffer_min===n?'selected':''}>${n?n+' min':'None'}</option>`).join('')}</select></div><div><label for="a-step">Booking times every</label><select id="a-step">${[15,30,60].map(n=>`<option value="${n}" ${s.slot_step_min===n?'selected':''}>${n===60?'1 hour':n+' min'}</option>`).join('')}</select></div></div>
    <button class="pri" id="savewk" style="margin-top:16px">Save hours</button><p class="err" id="aerr" role="alert"></p></div>
   <div class="box"><h3>Days off and blocked time</h3><p class="note">Customers can't book these times.</p>
    <div class="addoff"><input id="o-date" type="date" min="${ymd()}" aria-label="Date"><select id="o-kind" style="width:auto"><option value="day">Whole day</option><option value="hours">A few hours</option></select><input id="o-from" type="time" value="12:00" aria-label="From" style="display:none;width:auto"><input id="o-to" type="time" value="14:00" aria-label="To" style="display:none;width:auto"><button class="pri" id="addoff">Block it</button></div>
    <div class="offs">${O.filter(o=>o.reason!=='Paused').map(o=>{const whole=hm(o.starts_at)==='00:00'&&(new Date(o.ends_at)-new Date(o.starts_at))%864e5===0;return `<span>${esc(dayLabel(ymd(o.starts_at)))}${whole?'':' '+tl(o.starts_at)+' to '+tl(o.ends_at)}<button data-rmoff="${o.id}" aria-label="Remove">✕</button></span>`}).join('')||'<p class="note">Nothing blocked.</p>'}</div></div>`;
}
const wkRows=()=>[1,2,3,4,5,6,0].map(d=>{const x=UI.wk[d];return `<div class="hrow"><b>${WDL[d]}</b><label class="sw"><input type="checkbox" data-wkon="${d}" ${x.on?'checked':''} aria-label="Working on ${WDL[d]}"><span></span></label>
  <div class="tm">${x.on?`<input type="time" step="1800" data-wks="${d}" value="${x.s}" aria-label="${WDL[d]} opens"> to <input type="time" step="1800" data-wke="${d}" value="${x.e}" aria-label="${WDL[d]} closes">
   <label class="row small" style="margin:0;font-weight:400"><input type="checkbox" data-wkb="${d}" ${x.b?'checked':''} style="width:20px;min-height:20px"> Lunch</label>${x.b?`<input type="time" step="900" data-wkbs="${d}" value="${x.bs}" aria-label="Lunch from"> to <input type="time" step="900" data-wkbe="${d}" value="${x.be}" aria-label="Lunch to">`:''}${d===1||Object.values(UI.wk).filter(v=>v.on).length>1?`<button class="mini" data-wkcopy="${d}" style="border:0;color:var(--blue)">Copy to all</button>`:''}`:'<span class="note">Closed</span>'}</div></div>`}).join('');
async function saveWeek(btn){
  const err=document.getElementById('aerr');err.textContent='';
  const days=Object.entries(UI.wk).filter(([,x])=>x.on);
  for(const [d,x] of days){if(x.e<=x.s){err.textContent=WDL[d]+': closing time must be after opening time.';return}if(x.b&&(x.be<=x.bs||x.bs<x.s||x.be>x.e)){err.textContent=WDL[d]+': the lunch break must sit inside your hours.';return}}
  busy(btn,true);
  try{await rpc('save_schedule',{p_staff:chair(),p_hours:days.map(([d,x])=>({weekday:+d,start:x.s,end:x.e})),p_breaks:days.filter(([,x])=>x.b).map(([d,x])=>({weekday:+d,start:x.bs,end:x.be})),p_buffer:+document.getElementById('a-buf').value,p_step:+document.getElementById('a-step').value});
    const st=S.staff.find(x=>x.id===chair());st.buffer_min=+document.getElementById('a-buf').value;st.slot_step_min=+document.getElementById('a-step').value;
    busy(btn,false,'Saved ✓');toast('Hours saved. Your booking page is updated.')}
  catch(e){err.textContent=e.message;busy(btn,false)}
}

async function uploadPhoto(file){
  const st=S.staff.find(x=>x.id===chair());if(!st)return;
  const blob=await new Promise(res=>{const r=new FileReader();r.onload=()=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas'),s=Math.min(img.width,img.height);c.width=c.height=600;c.getContext('2d').drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,600,600);c.toBlob(res,'image/jpeg',.85)};img.src=r.result};r.readAsDataURL(file)});
  toast('Uploading photo…');
  const path=uid()+'/staff-'+st.id+'-'+Date.now()+'.jpg';
  const {error}=await sb.storage.from('photos').upload(path,blob,{contentType:'image/jpeg',upsert:false});if(error)throw new Error(nice(error.message));
  const url=sb.storage.from('photos').getPublicUrl(path).data.publicUrl;
  await q(sb.from('staff').update({photo_url:url}).eq('id',st.id));st.photo_url=url;
  document.getElementById('pav').innerHTML=avatar(st.display_name,url,st.id);toast('Photo updated.');
}

async function pInsights(){
  if(S.tier!=='pro')return upsell('Earnings');
  const N=UI.rng,E=await rpc('earnings_summary',{p_business:S.shop.id,p_from:ymd(dayAt(-N)),p_to:ymd(dayAt(-1)),p_staff:UI.view||null});
  const pct=(a,b)=>b?Math.round(a/b*100)+'%':'0%';
  const byDay={};(E.by_day||[]).forEach(x=>byDay[x.day]=x.revenue);
  const series=Array.from({length:N},(_,i)=>{const d=ymd(dayAt(i-N));return [d,byDay[d]||0]}),mx=Math.max(1,...series.map(s=>s[1]));
  const wk=E.by_weekday||{},maxW=Math.max(1,...Object.values(wk)),hr=E.by_hour||{},hrs=Object.keys(hr).map(Number).sort((a,b)=>a-b),maxH=Math.max(1,...Object.values(hr));
  const hl=h=>(h%12||12)+' '+(h>=12?'pm':'am'),cashAmt=(E.by_method||{}).cash||0;
  const busiest=Object.entries(wk).sort((a,b)=>b[1]-a[1])[0];
  return `<p class="lead" style="margin-top:0">Completed cuts${UI.view?' for '+esc(S.staff.find(s=>s.id===UI.view)?.display_name||''):' for the whole shop'}.</p>
   <div class="seg" role="group" aria-label="Date range" style="max-width:360px;margin-top:16px;grid-template-columns:1fr 1fr 1fr">${[7,30,90].map(n=>`<button data-rng="${n}" aria-pressed="${N===n}">Last ${n} days</button>`).join('')}</div>
   <div class="kpis">${[[money(E.revenue),'Takings',1],[E.cuts,'Cuts done'],[money(E.avg_ticket),'Average ticket'],[money(cashAmt),'Cash collected'],[pct(E.noshows,E.cuts+E.noshows),'No-show rate'],[E.walkins,'Walk-ins'],[E.new_clients,'New clients'],[E.returning_clients,'Returning clients']].map(k=>`<div class="kpi${k[2]?' hot':''}"><b>${k[0]}</b><span>${k[1]}</span></div>`).join('')}</div>
   <div class="box"><h3>Takings by day</h3><p class="note">Best day: ${money(mx===1?0:mx)}</p><div class="cols">${series.map((s,i)=>`<i style="height:${s[1]/mx*100}%;animation-delay:${i*8}ms" title="${esc(dayLabel(s[0]))}: ${money(s[1])}"></i>`).join('')}</div><div class="cax"><span>${esc(dayLabel(series[0][0]))}</span><span>Yesterday</span></div></div>
   <div class="cgrid"><div class="box"><h3>Busiest days</h3><p class="note">${busiest?WDL[busiest[0]]+' is your busiest day.':'Not enough data yet.'}</p>${[1,2,3,4,5,6,0].map(d=>`<div class="hb"><b>${WDL[d]}</b><div class="tr"><i style="width:${(wk[d]||0)/maxW*100}%"></i></div><span>${wk[d]||0} cuts</span></div>`).join('')}</div>
    <div class="box"><h3>Busiest times</h3><p class="note">${hrs.length?'Most cuts start around '+hl(+Object.entries(hr).sort((a,b)=>b[1]-a[1])[0][0])+'.':'Not enough data yet.'}</p>${hrs.map(h=>`<div class="hb"><b>${hl(h)}</b><div class="tr"><i style="width:${hr[h]/maxH*100}%"></i></div><span>${hr[h]} cuts</span></div>`).join('')}</div></div>
   <div class="box"><h3>Top services</h3>${(E.top_services||[]).map(x=>`<div class="hb" style="grid-template-columns:minmax(0,1fr) auto"><b>${esc(x.name)} <span class="note" style="display:inline">${x.cuts} cuts</span></b><span style="color:var(--ink);font-weight:600">${money(x.revenue)}</span></div>`).join('')||'<p class="note">No completed cuts yet.</p>'}</div>`;
}

async function pPlan(){
  const sh=S.shop,P=await q(sb.from('plans').select('*').eq('active',true).order('sort')),pro=P.find(p=>p.id==='pro'),free=P.find(p=>p.id==='free');
  const trial=sh.subscription_status==='trialing'&&new Date(sh.trial_ends)>Date.now(),link=shopLink(sh.slug);
  const code=await rpc('my_referral_code',{p_business:sh.id}).catch(()=>null);UI.refcode=code;
  const msg=encodeURIComponent(`Hi ${BRAND.name}, I'd like Pro for ${sh.name} (${sh.slug}).`);
  return `
   <div class="box"><h3>Your booking link</h3><p class="note">Put it in your Instagram bio and WhatsApp status. Customers book in 3 taps.</p>
    <div class="linkbox" style="margin-top:10px"><code>${esc(link)}</code><button id="copyshop3">Copy</button></div>
    <div class="share"><a class="btn wa" href="https://wa.me/?text=${encodeURIComponent('Book with '+sh.name+' in 3 taps: '+link)}" target="_blank" rel="noopener">Share on WhatsApp</a>${navigator.share?'<button id="nshare">Share…</button>':''}</div></div>
   <div class="box"><h3>Your plan: ${S.tier==='pro'?(trial?'Pro trial':'Pro'):'Free'}</h3>
    <p class="note">${trial?'Every Pro feature until '+esc(dayLabel(ymd(sh.trial_ends)))+'. After that you move to Free automatically. Nothing is charged.':S.tier==='pro'?(sh.paid_until?'Paid until '+esc(dayLabel(ymd(sh.paid_until)))+'.':'All features unlocked.'):`Up to ${free?.monthly_booking_limit??20} online bookings a month. Walk-ins and bookings you add yourself are always unlimited.`}</p>
    ${pro&&(!trial&&S.tier!=='pro'||trial)?`<div class="kv" style="margin-top:14px"><span>Pro monthly</span><b>${money(pro.price_jmd_month)} / month</b>${pro.price_jmd_week?`<span>Pro weekly</span><b>${money(pro.price_jmd_week)} / week</b>`:''}</div>
     <p class="note" style="margin-top:12px">Online card payments are coming. For now we arrange payment by bank transfer or Lynk and switch you on the same day.</p>
     <div class="share">${SUPPORT_WHATSAPP?`<a class="btn pri" href="https://wa.me/${SUPPORT_WHATSAPP}?text=${msg}" target="_blank" rel="noopener">Get Pro on WhatsApp</a>`:''}${SUPPORT_EMAIL?`<a class="btn" href="mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Pro for '+sh.name)}&body=${msg}">Email us</a>`:''}${!SUPPORT_WHATSAPP&&!SUPPORT_EMAIL?'<span class="note">Upgrade contact coming soon.</span>':''}</div>`:''}</div>
   <div class="box"><h3>Invite another barber</h3><p class="note">Know a barber who'd like this? Send them your code. When they set up their shop, you both get 30 extra days of Pro.</p>
    <div class="linkbox" style="margin-top:10px"><code>${esc(location.origin+'/?ref='+(code||'')+'#join')}</code><button id="copyref">Copy</button></div><p class="note small">Your code: <b>${esc(code||'')}</b>. Each code works once, and you get a new one after it's used.</p></div>`;
}

/* ============ Terms, privacy, account deletion request ============ */
function legal(kind){
  const T={privacy:['Privacy policy',`<p>${esc(BRAND.name)} ("we") runs a booking service for barbers, hairdressers, nail techs and salons in Jamaica. This policy explains what we collect and why.</p><h3>What we collect</h3><p>Your name, email, phone number and the bookings you make. Barbers and shops add their business details, services, hours and the clients they serve. If you tap Near Me we use your location once to sort results; we don't store it.</p><h3>Why</h3><p>To run bookings, let the shop reach you about your appointment, show your history and perks, and keep the service safe from abuse. We don't sell your data.</p><h3>Who sees it</h3><p>A shop sees the bookings you make with that shop and the notes it keeps about your visits. Other shops don't. Our hosting provider (Supabase) stores the data securely.</p><h3>Your choices</h3><p>Turn messages on or off in Settings. Download your data or delete your account any time from Settings, or use the <a href="#delete-account">deletion request page</a> if you can't sign in. Deleting removes your login and personal details; shops keep anonymous totals for their records.</p><h3>Contact</h3><p>${SUPPORT_EMAIL?esc(SUPPORT_EMAIL):'Use the deletion request page to reach us.'}</p>`],
   terms:['Terms of use',`<p>By using ${esc(BRAND.name)} you agree to these terms.</p><h3>For customers</h3><p>Booking is free. Pay the shop directly for your service. Turn up on time or cancel within the shop's cancelling window. Shops may require confirmation or stop online booking for people who repeatedly miss appointments.</p><h3>For shops</h3><p>Keep your services, prices and hours accurate. You're responsible for the services you provide and how you treat clients' information. Plans and prices are shown on the pricing page and can change with notice. There's no commission on your cuts.</p><h3>Fair use</h3><p>Don't make fake bookings, harass anyone or misuse other people's data. We may suspend accounts that do.</p><h3>Liability</h3><p>${esc(BRAND.name)} connects customers and shops. We aren't party to the service itself and aren't liable for it, to the extent the law allows.</p>`]};
  const [h,body]=T[kind];
  app.innerHTML=`<section class="view wrap"><div style="max-width:720px;margin:0 auto"><h1 style="font-size:40px">${h}</h1><p class="note">Last updated ${esc(dayLabel(ymd()))}. Draft: have a lawyer review before launch.</p><div class="legal">${body}</div></div></section>`;
}
function deletePage(){
  app.innerHTML=`<section class="view wrap"><div class="auth"><h1>Delete your account</h1><p class="lead">${S.session?'You\'re signed in, so you can delete it straight away in Settings.':'Can\'t sign in? Send a request and we\'ll delete your account and personal details within 30 days.'}</p><div class="form">
   ${S.session?'<a class="btn pri wide" href="#account" style="margin-top:0">Go to Settings</a>':`<label for="d-email" style="margin-top:0">Email on the account</label><input id="d-email" type="email" autocomplete="email"><label for="d-phone">Phone <span class="note">(optional)</span></label><input id="d-phone" inputmode="tel"><label for="d-note">Anything else <span class="note">(optional)</span></label><textarea id="d-note" rows="2"></textarea><button class="pri wide" id="sendreq">Send request</button><p class="err" id="derr" role="alert"></p>`}</div></div></section>`;
}

/* ============ v3: brand, marketplace, fairness features ============ */
const CATS=[['barber','Barber'],['hair','Hair'],['braids','Braids'],['locs','Locs'],['nails','Nails'],['lashes','Lashes'],['brows','Brows'],['makeup','Makeup'],['spa','Spa'],['salon','Salon']];
const CAT_IC={
 barber:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="6.5" cy="6.5" r="3"/><circle cx="6.5" cy="17.5" r="3"/><path d="M9 8.5 20 18M9 15.5 20 6"/></svg>',
 hair:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 9h16v3H4zM6 12v7M9 12v7M12 12v7M15 12v7M18 12v7"/></svg>',
 braids:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 2c-3 2.5 3 4.5 0 7s3 4.5 0 7-3 4.5 0 6M12 2c3 2.5-3 4.5 0 7s-3 4.5 0 7 3 4.5 0 6"/></svg>',
 locs:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M7 3c-1 6 1 12-1 18M12 3c-1 6 1 12-1 18M17 3c-1 6 1 12-1 18"/></svg>',
 nails:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M10 2h4v5h-4zM8 7h8l1 4v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9z"/></svg>',
 lashes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 13c5-6 15-6 20 0M2 13c5 5 15 5 20 0M6 10 4.5 7M10 8.5 9.5 5M14 8.5 14.5 5M18 10l1.5-3"/><circle cx="12" cy="13" r="2.5"/></svg>',
 brows:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 12c3-4 7-5 10-4 3 1 5 3 8 3M6 16c3 2 9 2 12 0"/></svg>',
 makeup:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M9 10V5l4-3v8M8 10h6v12H8z"/></svg>',
 spa:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 21c-4-2-7-5-7-9 3 0 5 1 7 4 2-3 4-4 7-4 0 4-3 7-7 9zM12 16c-1-3-1-7 0-12 1 5 1 9 0 12"/></svg>',
 salon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M7 3h10v9a5 5 0 0 1-10 0zM12 17v4M8 21h8"/></svg>'};
const I2={
 bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
 pin:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M9 7h8v8"/></svg>',
 heart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
 heartf:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
 share:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7"/></svg>',
 chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
 inbox:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
 camera:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
 send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 12 20 4l-6 16-3-7z"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 14.4 4.2 17.6 3.9 18.4 7 21.2 8.6 20 11.6 21.2 14.6 18.4 16.2 17.6 19.3 14.4 19 12 21.2 9.6 19 6.4 19.3 5.6 16.2 2.8 14.6 4 11.6 2.8 8.6 5.6 7 6.4 3.9 9.6 4.2z"/><path d="m8 12 3 3 5-6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
 clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 shield:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4" stroke-linecap="round"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="#F5A623"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
 tag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>',
 sparkle:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>'};
const vbadge=()=>`<span class="vbadge" title="Verified pro">${I2.check}Verified</span>`;
const ontimeTxt=p=>p!=null?`<span class="ontime">${I2.clock.replace('stroke-width="1.9"','stroke-width="2" width="14" height="14"')} On time ${p}%</span>`:'';
const waitTxt=(waiting,late,status,open)=>late?`Running ${late} min behind`:!open||status==='closed'?'Closed now':waiting?`${waiting} waiting`:status==='busy'?'Busy, book ahead':status==='walkins'?'Walk-ins welcome':'Free now';
const prepList=t=>t?`<div class="prepbox"><b>Before you come</b><ul>${String(t).split(/\n+/).filter(Boolean).map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div>`:'';
const fromPrice=s=>{const v=(s.variants||[]);return v.length?Math.min(...v.map(x=>+x.price_jmd||s.price_jmd)):s.price_jmd};
const priceLabel=s=>{const v=(s.variants||[]);if(!v.length)return money(s.price_jmd);const ps=v.map(x=>+x.price_jmd);const lo=Math.min(...ps),hi=Math.max(...ps);return lo===hi?money(lo):money(lo)+' to '+money(hi)};
const firstName=n=>(n||'').trim().split(' ')[0];
let RT=null;const stopRT=()=>{if(RT){try{sb.removeChannel(RT)}catch(e){}RT=null}clearInterval(UI.poll)};
async function signed(paths){if(!paths?.length)return {};const {data}=await sb.storage.from('private').createSignedUrls(paths,3600);const m={};(data||[]).forEach(x=>{if(x.signedUrl)m[x.path]=x.signedUrl});return m}
async function uploadPrivate(file){
  const blob=await new Promise(res=>{const r=new FileReader();r.onload=()=>{const img=new Image();img.onload=()=>{const k=Math.min(1,1400/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);c.toBlob(res,'image/jpeg',.82)};img.onerror=()=>res(null);img.src=r.result};r.readAsDataURL(file)});
  if(!blob)throw new Error('That photo couldn\'t be read. Try another.');
  const path=uid()+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.jpg';
  const {error}=await sb.storage.from('private').upload(path,blob,{contentType:'image/jpeg'});if(error)throw new Error(nice(error.message));
  return path;
}

/* ---- Shell: tabs ---- */
const IC={...{
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
 explore:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
 bookings:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/></svg>',
 inbox:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
 account:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.2 4.2-6.5 8-6.5s7 2.3 8 6.5"/></svg>',
 today:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 schedule:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/></svg>',
 earnings:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
 more:'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5 8 12l7 7"/></svg>',
 chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>'}};
const ROOTS={home:'Home',explore:'Explore',bookings:'Bookings',inbox:'Inbox',account:'Profile'};
const PRO_TABS=[['today','Today'],['inbox','Inbox'],['schedule','Schedule'],['earnings','Earnings'],['more','More']];
const PRO_MAP={today:'today',inbox:'inbox',availability:'schedule',insights:'earnings',more:'more',services:'more',profile:'more',plan:'more'};
const PRO_TITLES={today:'Today',inbox:'Inbox',availability:'Schedule',insights:'Earnings',more:'More',services:'Services',profile:'Profile and shop',plan:'Plan and link'};
function rootOf(h){if(h.startsWith('b-')||h.startsWith('s-')||h==='pricing'||h==='join')return 'explore';if(h.startsWith('g-'))return 'bookings';if(h.startsWith('t-')||h.startsWith('q-')||h.startsWith('quote-'))return S.mode==='pro'&&h.startsWith('t-')?'dashboard':'inbox';if(ROOTS[h])return h;if(h==='dashboard')return 'dashboard';if(h==='welcome')return 'home';return 'account'}
function bar(title,{back=false,trail=''}={}){
  document.getElementById('appbar').style.display='';document.getElementById('appbar').innerHTML=`<div class="ab-lead">${back?`<button class="ab-back" id="goback" aria-label="Back">${IC.back}<span>Back</span></button>`:`<a class="logo" href="#home" aria-label="${esc(BRAND.name)} home"><i>${esc(BRAND.name[0]||'')}</i></a>`}</div>
   <div class="ab-title" id="abtitle">${esc(title)}</div><div class="ab-trail">${trail}</div>`;
}
function tabbar(h){
  const el=document.getElementById('tabbar');
  const proCtx=h==='dashboard'||(h.startsWith('t-')&&S.mode==='pro');
  if(proCtx&&S.shop){
    const cur=h.startsWith('t-')?'inbox':PRO_MAP[UI.tab]||'today';
    el.className='tabbar pro';el.innerHTML=PRO_TABS.map(([k,n])=>`<button data-ptab="${k}" ${cur===k?'aria-current="page"':''} aria-label="${n}">${IC[k]}<span>${n}</span>${k==='inbox'&&UI.proUnread?'<i class="dotn"></i>':''}</button>`).join('');
  }else{
    const cur=rootOf(h);
    el.className='tabbar';el.innerHTML=Object.entries(ROOTS).map(([k,n])=>`<a href="#${k}" data-root="${k}" ${cur===k?'aria-current="page"':''} aria-label="${n}">${IC[k]}<span>${n}</span>${k==='inbox'&&UI.unreadAll?'<i class="dotn"></i>':''}</a>`).join('');
  }
}
function goBack(){const h=location.hash.slice(1)||'home';if(h==='dashboard'&&['services','profile','plan'].includes(UI.tab)){UI.tab='more';shellFor('dashboard');pane();return}
  if(navDepth>1){navDepth-=2;history.back()}else{const r=rootOf(h);location.hash='#'+(r==='dashboard'&&!h.startsWith('t-')?'account':r)}}
function shellFor(h){
  tabbar(h);
  document.body.classList.toggle('promode',h==='dashboard'||(h.startsWith('t-')&&S.mode==='pro'));
  if(h==='home'){bar('',{trail:!S.session?'<a class="ab-link" href="#signin">Sign in</a>':S.shops?.length?'<a class="ab-link" href="#dashboard">Pro mode</a>':''});return}
  if(ROOTS[h]){bar(ROOTS[h]);return}
  if(h==='dashboard'){const sub=['services','profile','plan'].includes(UI.tab);bar(S.shop?(sub?PRO_TITLES[UI.tab]:UI.tab==='today'?S.shop.name:PRO_TITLES[UI.tab]):'Pro mode',{back:sub,trail:S.shop?`<a class="ab-link" href="/b/${esc(S.shop.slug)}" target="_blank" rel="noopener">My page</a>`:''});return}
  if(h.startsWith('b-')||h.startsWith('s-')||h==='welcome'){document.getElementById('appbar').innerHTML='';document.getElementById('appbar').style.display='none';return}
  document.getElementById('appbar').style.display='';
  const T={pricing:'Pricing',join:'Set up your shop',signin:'Sign in',signup:'Create account',privacy:'Privacy',terms:'Terms','delete-account':'Delete account'};
  bar(T[h]||(h.startsWith('quote-')?'Get a quote':h.startsWith('q-')?'Your quote':''),{back:true});
}

/* ---- Welcome (first open) ---- */
function welcome(){
  document.body.classList.add('nochrome');
  app.innerHTML=`<section class="view wrap"><div class="welcome">
   <div class="row"><span class="mark-logo">${esc(BRAND.name[0]||'')}</span><b style="font-size:19px;font-weight:500">${esc(BRAND.name)}</b></div>
   <h1>Book your<br>next <span class="hl">look</span>,<br>the fair way.</h1>
   <p class="sub">Barbers, braiders, locticians, nail and lash techs across Jamaica. Real prices, live wait times and pros who keep time.</p>
   <div class="wpills"><span>${CAT_IC.barber.replace('<svg','<svg width="18" height="18"')}Barbers</span><span>${CAT_IC.braids.replace('<svg','<svg width="18" height="18"')}Braids</span><span>${CAT_IC.nails.replace('<svg','<svg width="18" height="18"')}Nails</span><span>${CAT_IC.lashes.replace('<svg','<svg width="18" height="18"')}Lashes</span></div>
   <div class="wcard"><div class="img">${art('Shanice','welcome',true)}<span class="badge-float">${I2.star.replace('<svg','<svg width="15" height="15"')} 4.9</span></div><div class="foot"><div><b style="font-weight:500">Knotless braids</b><div class="note small">Price locked at booking</div></div><b style="font-size:20px;font-weight:500">J$10,000</b></div></div>
   <div style="height:26px"></div>
   <button class="getstarted" id="getstarted"><span class="gs">${I2.arrow}</span><span class="t">Get started</span><span class="chev">›››</span></button>
   <p class="note center small" style="margin-top:12px">Free for clients. <a href="#signin">I have an account</a></p>
  </div></section>`;
}
function art(name,id,big){
  const h=hueOf(id||name),gid='a'+String(id||name).replace(/\W/g,'').slice(0,10)+(big?'b':'');
  return `<svg viewBox="0 0 160 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(name)}"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h} 38% 86%)"/><stop offset="1" stop-color="hsl(${h+12} 30% 66%)"/></linearGradient></defs><rect width="160" height="200" fill="url(#${gid})"/><circle cx="128" cy="34" r="46" fill="hsl(${h} 60% 92%)" opacity=".55"/><circle cx="80" cy="86" r="30" fill="hsl(${h} 22% 50%)" opacity=".9"/><path d="M22 210c6-50 30-74 58-74s52 24 58 74z" fill="hsl(${h} 22% 50%)" opacity=".9"/><text x="80" y="96" text-anchor="middle" font-family="Outfit,-apple-system,sans-serif" font-weight="500" font-size="26" fill="#fff">${esc(initials(name))}</text></svg>`;
}

/* ---- Home: marketplace ---- */
async function home(){
  if(!S.session&&!LS.get('lineup.welcomed',0)){welcome();return}
  const pr=S.profile||{},name=firstName(pr.full_name);
  const area=LS.get('lineup.area',pr.home_area||'');
  app.innerHTML=`<section class="view wrap">
   <div class="hhead"><span class="av">${avatar(pr.full_name||'Guest',pr.photo_url,uid()||'guest')}</span><div><b>${S.session?'Hello, '+esc(name||'there'):'Welcome'}</b><span class="note">${S.session?'Let\'s find your next look':'Sign in to save your favourites'}</span></div>
    <a class="iconbtn" href="#inbox" aria-label="Inbox and alerts">${I2.bell}${UI.unreadAll?'<i class="dotn"></i>':''}</a></div>
   <h1 class="bigtitle">Find the <span class="hl">perfect</span> stylist</h1>
   <form class="sbar" id="homesearch" role="search">${I2.search}<input id="hq" type="search" placeholder="Search a style, stylist or shop" aria-label="Search" enterkeyhint="search"><button type="button" class="locchip" id="homeloc">${I2.pin}${esc(area||'Near me')}</button></form>
   <div class="cats" role="group" aria-label="Categories">${CATS.map(([v,n])=>`<button class="cat" data-hcat="${v}"><i>${CAT_IC[v]}</i>${n}</button>`).join('')}</div>
   <div id="hometop"></div>
   <div class="sechead"><h3>Live right now</h3><a href="#explore">See all</a></div><div class="hscroll2" id="livestrip">${[0,1,2].map(()=>'<div class="skel" style="flex:none;width:210px;height:72px"></div>').join('')}</div>
   <div class="sechead"><h3>Recommended</h3></div><div id="reco"><div class="skel" style="height:360px"></div></div>
   <div class="sechead"><h3>More near you</h3><a href="#explore">See all</a></div><div class="cards" id="morecards"></div>
   <a class="rowlink pro" href="${S.shops?.length?'#dashboard':'#join'}" style="margin-top:26px"><span class="ic">${CAT_IC.barber}</span><span><b>${S.shops?.length?'Open pro mode':'Do hair, nails or lashes?'}</b><span class="note small">${S.shops?.length?'Today\'s chair, inbox and money':'Set up your shop in 3 minutes. No commission, ever.'}</span></span>${IC.chev}</a>
   <div data-install-slot="slim">${installCard('slim')}</div>
  </section>`;
  homeTop();homeLists(area);
}
async function homeLists(area){
  try{
    const L=await rpc('discover',{p_lat:UI.near?.lat??null,p_lng:UI.near?.lng??null,p_q:null,p_area:null,p_category:null,p_limit:40})||[];
    if(!document.getElementById('livestrip'))return;
    const live=L.filter(b=>b.open_now&&b.live_status!=='closed').sort((a,b)=>(a.waiting||0)-(b.waiting||0)).slice(0,10);
    document.getElementById('livestrip').innerHTML=live.length?live.map(b=>`<a class="livec" href="#b-${esc(b.staff_id)}"><span class="av">${avatar(b.staff_name,b.photo_url,b.staff_id)}</span><span><b>${esc(b.staff_name)}</b><span class="w">${esc(waitTxt(b.waiting,b.running_late_min,b.live_status,b.open_now))}</span><span class="note small" style="display:block">${esc(b.business_name)}</span></span></a>`).join(''):'<p class="note" style="margin:4px">No one is open right now. Book ahead below.</p>';
    const byBiz={};L.forEach(b=>{(byBiz[b.business_id]=byBiz[b.business_id]||[]).push(b)});
    const recs=Object.values(byBiz).sort((a,b)=>(b[0].verified-a[0].verified)||(b[0].featured-a[0].featured)||((b[0].rating_avg||0)-(a[0].rating_avg||0)));
    const r=recs[0];
    document.getElementById('reco').innerHTML=r?bentoCard(r):'<div class="empty">Shops will show here as they join.</div>';
    const rest=L.filter(b=>!r||b.business_id!==r[0].business_id).slice(0,6);
    document.getElementById('morecards').innerHTML=rest.map(cardHTML).join('');
  }catch(e){const el=document.getElementById('reco');if(el)el.innerHTML=errBox(e.message,true)}
}
function bentoCard(team){
  const b=team[0],ontimes=team.map(x=>x.ontime_pct).filter(x=>x!=null),ot=ontimes.length?Math.round(ontimes.reduce((a,c)=>a+c,0)/ontimes.length):null,minP=Math.min(...team.map(x=>x.from_price??1e9));
  const openN=team.filter(x=>x.open_now&&x.live_status!=='closed').length;
  return `<a class="bento2" href="#s-${esc(b.slug)}"><div class="grid">
   <div class="big">${b.cover_url?`<img src="${esc(b.cover_url)}" alt="">`:art(b.business_name,b.business_id,true)}<span class="badge-float">${b.rating_avg?I2.star.replace('<svg','<svg width="14" height="14"')+' '+Number(b.rating_avg).toFixed(1):'New'}</span></div>
   <div class="side"><div class="tile-or"><span class="when">${I2.clock.replace('<svg','<svg width="14" height="14"')} ${openN?openN+' open now':'Book ahead'}</span><div class="nums"><div><small>From</small><b>${minP<1e9?money(minP).replace('J$','J$'):'—'}</b></div></div><div class="nums"><div><small>On time</small><b>${ot!=null?ot+'%':'New'}</b></div></div></div>
    <div class="tile-team"><div class="faces">${team.slice(0,4).map(x=>`<span>${avatar(x.staff_name,x.photo_url,x.staff_id)}</span>`).join('')}</div><div><b style="font-weight:500">${team.length} ${team.length===1?'pro':'pros'}</b><div class="note small">${esc((b.categories||[b.category]).slice(0,3).map(c=>(CATS.find(x=>x[0]===c)||[0,c])[1]).join(', '))}</div></div></div></div></div>
   <div class="foot"><div><b>${esc(b.business_name)}</b><span class="note">${b.verified?vbadge()+' · ':''}${esc(b.area||'')}</span></div><span class="arrowbtn">${I2.arrow}</span></div></a>`;
}
function cardHTML(b,i=0){
  return `<a class="bc" style="--i:${i}" href="#b-${esc(b.staff_id)}">
   <div class="ph">${b.photo_url?`<img src="${esc(b.photo_url)}" alt="" loading="lazy">`:art(b.staff_name,b.staff_id)}<span class="nx">${b.running_late_min?`<span class="badge"><i class="dot busy"></i>Running ${b.running_late_min} min behind</span>`:liveBadge(b.live_status,b.open_now)}</span></div>
   <div class="bd"><h3>${esc(b.staff_name)}</h3><div class="loc">${esc(b.business_name)}${b.area?', '+esc(b.area):''}${b.distance_km!=null?' · '+(b.distance_km<1?Math.round(b.distance_km*1000)+' m':b.distance_km.toFixed(1)+' km'):''}</div>
   <div class="tags">${b.verified?`<span class="or">${I2.check.replace('<svg','<svg width="13" height="13" style="vertical-align:-2px"')} Verified</span>`:''}${b.ontime_pct!=null?`<span>On time ${b.ontime_pct}%</span>`:''}${b.waiting?`<span>${b.waiting} waiting</span>`:''}${b.mobile_service?'<span>Comes to you</span>':''}</div>
   <div class="ft">${stars(b.rating_avg,b.rating_count)}<span>${b.from_price!=null?'<span class="note">From </span><b>'+money(b.from_price)+'</b>':''}</span></div></div></a>`;
}
async function homeTop(){
  const el=document.getElementById('hometop');if(!el||!S.session)return;
  try{
    const H=await rpc('my_home');UI.home=H;UI.unreadAll=(H.unread_messages||0)+(H.unread||0);tabbar(location.hash.slice(1)||'home');
    if(!document.getElementById('hometop'))return;
    const nx=(H.upcoming||[])[0],quoted=(H.quotes||[]).filter(x=>x.status==='quoted'),cr=H.credits||[];
    el.innerHTML=`${nx?`<a class="nextc" href="#bookings"><div class="ntop"><span class="note small">Your next booking</span><span class="when">${esc(when(nx.starts_at))}</span></div><b>${esc(nx.service)}</b><span class="note">with ${esc(nx.staff_name)} · ${esc(nx.business_name)}${nx.from_quote?' · price locked':''}</span>
      ${nx.running_late_min?`<div class="late">${esc(firstName(nx.staff_name))} is running about ${nx.running_late_min} min behind. No need to rush.</div>`:''}${nx.status==='pending'?'<div class="late">Waiting for the shop to confirm.</div>':''}${nx.prep?`<div class="prep">Before you come: ${esc(String(nx.prep).split(/\n/)[0])}</div>`:''}</a>`:''}
     ${cr.length?`<div class="promise">${'<i>'+I2.shield+'</i>'}<div><b>You have ${money(cr.reduce((a,c)=>a+c.amount_jmd,0))} in credit</b><span class="note small">${esc(cr[0].business_name)} ${esc(cr[0].reason)}. It comes off your next visit there.</span></div></div>`:''}
     ${quoted.length?`<a class="rowlink" href="#q-${esc(quoted[0].id)}"><span><b>Your quote is ready</b><span class="note small">${esc(quoted[0].business_name)}: ${esc(quoted[0].service_hint)} for ${money(quoted[0].price_jmd)}</span></span>${IC.chev}</a>`:''}
     ${H.queue?`<div class="banner">You're in the walk-in line at ${esc(H.queue.business_name)}.</div>`:''}
     ${(H.due||[]).slice(0,1).map(d=>`<div class="banner">Due for a visit? You usually go every ${Math.round(d.avg_days)} days. ${d.staff_id?`<a href="#b-${esc(d.staff_id)}">Book ${esc(d.business_name)}</a>`:''}</div>`).join('')}
     ${H.favourites?.length?`<div class="sechead"><h3>Your pros</h3></div><div class="hscroll">${H.favourites.map(f=>`<a class="favc" href="#b-${esc(f.staff_id)}"><span class="av">${avatar(f.name,f.photo_url,f.staff_id)}</span><b>${esc(f.name)}</b><span class="note small">${f.open_now&&f.live_status!=='closed'?'<i class="dot"></i> Open':'Closed'}</span></a>`).join('')}</div>`:''}`;
  }catch(e){el.innerHTML=''}
}

/* ---- Explore ---- */
function explore(){
  app.innerHTML=`<section class="view wrap">
   <form class="sbar" id="exsearch" role="search">${I2.search}<input id="q" type="search" placeholder="Search a style, stylist or shop" value="${esc(UI.q)}" aria-label="Search" enterkeyhint="search"><select id="sort" aria-label="Sort" style="width:auto;border:0;background:transparent;min-height:40px"><option value="best">Best</option><option value="price">Price</option><option value="rating">Rating</option><option value="ontime">On time</option>${UI.near?'<option value="near">Nearest</option>':''}</select></form>
   <div class="cats" role="group" aria-label="Categories"><button class="cat" data-cat="" aria-pressed="${!UI.cat}"><i>${I2.sparkle.replace('fill="currentColor"','fill="currentColor" width="26" height="26"')}</i>All</button>${CATS.map(([v,n])=>`<button class="cat" data-cat="${v}" aria-pressed="${UI.cat===v}"><i>${CAT_IC[v]}</i>${n}</button>`).join('')}</div>
   <div class="chips" role="group" aria-label="Area"><button class="near" id="near" aria-pressed="${!!UI.near}">📍 Near me</button><button data-area="" aria-pressed="${!UI.area}">Anywhere</button>${AREAS.map(a=>`<button data-area="${esc(a)}" aria-pressed="${UI.area===a}">${esc(a)}</button>`).join('')}</div>
   <div class="chips" role="group" aria-label="Filters" style="margin-top:-4px"><button data-flt="open" aria-pressed="${UI.f==='open'}">Open now</button><button data-flt="verified" aria-pressed="${UI.f==='verified'}">Verified</button><button data-flt="walkins" aria-pressed="${UI.f==='walkins'}">Short wait</button></div>
   <p class="note center" id="nearmsg" style="margin:0 0 10px">${UI.near?'Showing pros closest to you.':''}</p>
   <div class="cards" id="cards">${[0,1,2,3].map(()=>'<div class="skel" style="height:330px"></div>').join('')}</div></section>`;
  document.getElementById('sort').value=UI.sort;cards();track('browse');
}
async function cards(){
  const seq=++exSeq,el=()=>document.getElementById('cards');
  try{
    let L=await rpc('discover',{p_lat:UI.near?.lat??null,p_lng:UI.near?.lng??null,p_q:UI.q.trim()||null,p_area:UI.area,p_category:UI.cat,p_limit:60})||[];
    if(seq!==exSeq||!el())return;
    if(UI.f==='open')L=L.filter(b=>b.open_now&&b.live_status!=='closed');
    if(UI.f==='verified')L=L.filter(b=>b.verified);
    if(UI.f==='walkins')L=L.filter(b=>b.open_now&&b.accepts_walkins&&b.live_status!=='closed'&&(b.waiting||0)<=2);
    if(UI.sort==='price')L.sort((a,b)=>(a.from_price??1e9)-(b.from_price??1e9));
    else if(UI.sort==='rating')L.sort((a,b)=>(b.rating_avg??0)-(a.rating_avg??0)||b.rating_count-a.rating_count);
    else if(UI.sort==='ontime')L.sort((a,b)=>(b.ontime_pct??-1)-(a.ontime_pct??-1));
    else if(UI.sort==='near')L.sort((a,b)=>(a.distance_km??1e9)-(b.distance_km??1e9));
    el().innerHTML=L.length?L.map(cardHTML).join(''):`<div class="empty" style="grid-column:1/-1">No one matches that yet. Try another area or category.</div>`;
  }catch(e){if(seq===exSeq&&el())el().innerHTML=`<div style="grid-column:1/-1">${errBox(e.message,true)}</div>`}
}

/* ---- Stylist page ---- */
async function getProfile(staffId){
  const st=await q(sb.from('staff').select('id, display_name, title, photo_url, bio, live_status, accepts_walkins, rating_avg, rating_count, business_id, ontime_count, late_count, pro_late_cancel_count, running_late_min, running_late_at, business:businesses(id, name, slug, area, parish, address, lat, lng, cover_url, phone, bio, cancel_window_hours, mobile_service, category, categories, status, verified, ontime_promise, promise_credit_jmd, deposit_note)').eq('id',staffId).eq('active',true).single());
  const b=st.business;
  const r=await Promise.all([
    sb.from('services').select('id, name, price_jmd, duration_min, description, staff_id, variants, prep').eq('business_id',b.id).eq('active',true).or(`staff_id.is.null,staff_id.eq.${staffId}`).order('sort'),
    sb.from('working_hours').select('weekday, start_time, end_time').eq('staff_id',staffId).order('weekday').order('start_time'),
    sb.from('reviews').select('id, rating, body, created_at').eq('staff_id',staffId).eq('visible',true).order('created_at',{ascending:false}).limit(10),
    sb.rpc('loyalty_progress',{p_business:b.id}),sb.rpc('open_now',{p_staff:staffId}),sb.rpc('live_waits',{p_business:b.id}),
    uid()?sb.from('favourites').select('staff_id').eq('staff_id',staffId).eq('profile_id',uid()).maybeSingle():Promise.resolve({data:null}),
    sb.from('staff').select('id, display_name, photo_url, title').eq('business_id',b.id).eq('active',true).order('sort')]);
  const {business,...staff}=st;const tot=staff.ontime_count+staff.late_count+staff.pro_late_cancel_count;
  staff.ontime_pct=tot>=5?Math.round(100*staff.ontime_count/tot):null;
  const lw=(r[5].data||[]).find(x=>x.staff_id===staffId)||{};
  return {staff,business,services:r[0].data||[],hours:r[1].data||[],reviews:r[2].data||[],loyalty:Array.isArray(r[3].data)?r[3].data:[],openNow:!!r[4].data,wait:lw,isFavourite:!!r[6].data,team:r[7].data||[]};
}
async function profileView(staffId){
  app.innerHTML=`<section class="view wrap"><div class="skel" style="height:60vh;margin:-18px -16px 0;border-radius:0"></div></section>`;
  let P;
  try{P=await getProfile(staffId)}catch(e){app.innerHTML=`<section class="view wrap" style="padding-top:60px">${errBox('That pro isn\'t on the app right now.',false)}<p class="center"><a href="#explore">Find someone else</a></p></section>`;return}
  const s=P.staff,b=P.business;
  const BK=UI.bk[staffId]||(UI.bk[staffId]={svc:null,variant:null,day:null,time:null,done:null,mode:'guest',slots:{}});
  BK.done=null;BK.slots={};
  if(!BK.svc&&P.services[0])BK.svc=P.services[0].id;
  if(UI.resched&&UI.resched.staff_id===staffId&&UI.resched.service_id&&P.services.some(x=>x.id===UI.resched.service_id))BK.svc=UI.resched.service_id;
  BK.P=P;
  const late=P.wait.running_late_min||0,openNow=P.openNow&&s.live_status!=='closed';
  track('view_barber',b.id,{staff:staffId});
  app.innerHTML=`<section class="view wrap">
   <div class="dhero">${s.photo_url?`<img src="${esc(s.photo_url)}" alt="">`:art(s.display_name,s.id,true)}
    <button class="fbtn l" id="goback" aria-label="Back">${IC.back}</button>${S.session?`<button class="fbtn r" id="fav" aria-pressed="${P.isFavourite}" aria-label="Save">${P.isFavourite?I2.heartf:I2.heart}</button>`:`<button class="fbtn r" id="sharebarber" aria-label="Share">${I2.share}</button>`}
    <div class="info"><span class="note">${esc(b.name)}${b.area?' · '+esc(b.area):''}</span><h1>${esc(s.display_name)}</h1>
     <div class="faces">${P.team.slice(0,4).map(x=>`<span>${avatar(x.display_name,x.photo_url,x.id)}</span>`).join('')}${P.team.length>1?`<em>Team of ${P.team.length}</em>`:`<em>${esc(s.title||'Pro')}</em>`}</div></div></div>
   <div class="dsheet"><div class="grab"></div>
    <div class="hrow2">${b.verified?`<span class="factc or"><i>${I2.check.replace('<svg','<svg width="17" height="17"')}</i>Verified</span>`:''}<span class="factc"><i>${I2.star.replace('<svg','<svg width="16" height="16"')}</i>${s.rating_avg?Number(s.rating_avg).toFixed(1)+' ('+s.rating_count+')':'New'}</span>${s.ontime_pct!=null?`<span class="factc"><i>${I2.clock}</i>On time ${s.ontime_pct}%</span>`:''}<span class="factc"><i><span class="dot ${!openNow?'closed':late||s.live_status==='busy'?'busy':''}"></span></i>${esc(waitTxt(P.wait.waiting,late,s.live_status,P.openNow))}${P.wait.est_wait_min&&openNow&&!late?' · ~'+P.wait.est_wait_min+' min':''}</span></div>
    ${s.bio||b.bio?`<h2 class="sh">About</h2><p style="margin:0">${esc(s.bio||b.bio)}</p>`:''}
    <div class="actionrow">${S.session?`<button id="msgpro" data-biz="${esc(b.id)}">${I2.chat.replace('<svg','<svg width="20" height="20"')} Message</button>`:'<a href="#signin" class="btn">Sign in to message</a>'}<a class="btn" href="#quote-${esc(b.id)}~${esc(s.id)}">${I2.camera.replace('<svg','<svg width="20" height="20"')} Get a quote</a></div>
    <h2 class="sh">Services</h2><div class="box" style="margin:0;padding-block:4px">${P.services.map(x=>`<div class="svcrow"><div><b>${esc(x.name)}</b><span class="note small">${(x.variants||[]).length?(x.variants.length+' options · '):''}${dLabel(x.duration_min)}${x.prep?' · prep notes':''}</span></div><span class="p">${(x.variants||[]).length?'From '+money(fromPrice(x)):money(x.price_jmd)}</span><button class="mini pri" data-booksvc="${esc(x.id)}">Book</button></div>`).join('')||'<p class="note">No services listed yet. Message or ask for a quote.</p>'}</div>
    ${b.ontime_promise?`<div class="promise"><i>${I2.shield}</i><div><b>On-Time Promise</b><span class="note small">If ${esc(b.name)} starts more than 15 minutes late or cancels on short notice, you get ${money(b.promise_credit_jmd)} off your next visit.</span></div></div>`:''}
    ${b.deposit_note?`<div class="banner">${esc(b.deposit_note)}</div>`:''}
    ${P.loyalty.length?`<h2 class="sh">Perks</h2>${P.loyalty.map(l=>`<div class="rowlink" style="margin-top:0"><span><b>${esc(l.reward)}</b><span class="note small">${S.session?`You have ${l.visits} of ${l.visits_required} visits`:`After ${l.visits_required} visits`}</span></span></div>`).join('')}`:''}
    ${P.team.length>1?`<h2 class="sh">The team</h2>${P.team.filter(x=>x.id!==s.id).map(x=>`<a class="teamrow" href="#b-${esc(x.id)}"><span class="av">${avatar(x.display_name,x.photo_url,x.id)}</span><div><b>${esc(x.display_name)}</b><span class="w">${esc(x.title||'')}</span></div>${IC.chev.replace('<svg','<svg width="18" height="18" style="color:#c7c2bc"')}</a>`).join('')}<a class="lnk" href="#s-${esc(b.slug)}">See the whole shop ›</a>`:''}
    <h2 class="sh">Location</h2><div class="rowlink" style="margin-top:0"><span><b>${esc([b.address,b.area].filter(Boolean).join(', ')||'Ask the shop')}</b><span class="note small">${b.cancel_window_hours?'Free cancelling up to '+b.cancel_window_hours+' hr before':'Free cancelling any time before'}</span></span><a class="btn mini" href="${esc(mapUrl(b))}" target="_blank" rel="noopener">Directions</a></div>
    ${P.reviews.length?`<h2 class="sh">Reviews</h2>${P.reviews.slice(0,5).map(r=>`<div class="box" style="margin:0 0 10px"><span class="stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</span>${r.body?`<p style="margin:4px 0 0">${esc(r.body)}</p>`:''}<p class="note small" style="margin:2px 0 0">${esc(dayLabel(ymd(r.created_at)))}</p></div>`).join('')}`:''}
    <p style="margin:18px 0 90px"><button class="mini" data-report="${esc(s.id)}" style="border:0;background:none;color:var(--mute)">Report a problem</button></p>
   </div>
   <div class="bsheet${UI.resched&&UI.resched.staff_id===staffId?' open':''}" id="bsheet"><div class="bs-bg" data-closesheet></div><div class="bs-card" role="dialog" aria-label="Book ${esc(s.display_name)}"><div class="grab" data-closesheet></div><button class="bs-close" data-closesheet aria-label="Close">✕</button><div id="bookp"></div></div></div></section>
   <div class="cta"><div><b>${P.services.length?'From '+money(Math.min(...P.services.map(fromPrice))):'No services yet'}</b><span class="note small">${late?'Running '+late+' min behind':openNow?'Open now':'Book ahead'}</span></div><button class="pri" id="openbook" ${P.services.length?'':'disabled'}>Book</button></div>`;
  if(UI.resched&&UI.resched.staff_id===staffId)document.body.classList.add('sheet-open');
  bookPanel(staffId);
  if(BK.open){BK.open=0;setTimeout(openSheet,250)}
}
async function slotsFor(staffId,svc,day,exclude,variant){
  const BK=UI.bk[staffId],k=svc+day+(exclude||'')+(variant||'');
  if(BK.slots[k])return BK.slots[k];
  const rows=await rpc('get_slots',{p_staff:staffId,p_service:svc,p_day:day,p_addons:[],p_exclude:exclude||null,p_variant:variant||null});
  return BK.slots[k]=(rows||[]).map(r=>r.slot_start);
}
async function bookPanel(staffId,reveal){
  const BK=UI.bk[staffId],P=BK.P,p=document.getElementById('bookp');if(!p||!P)return;
  const s=P.staff,first=firstName(s.display_name);
  const R=UI.resched&&UI.resched.staff_id===staffId?UI.resched:null;
  if(BK.done){
    const a=BK.done,sv=P.services.find(x=>x.id===BK.svc);
    p.innerHTML=`<div class="ok reveal"><div class="check"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h2>${a.status==='pending'?'Request sent.':a.moved?'Time changed.':'You\'re booked.'}</h2>
     <p>${a.status==='pending'?esc(first)+' will confirm your booking. You\'ll see it in Bookings.':'See you '+esc(onDay(ymd(a.starts_at)))+' at '+tl(a.starts_at)+' with '+esc(first)+' at '+esc(P.business.name)+'.'}</p>
     <div style="text-align:left;margin-top:16px"><div class="tot"><span>${esc(a.service)}, ${dLabel(a.duration_min)}</span><b>${money(a.price_jmd)}</b></div><div class="tot"><span>Price locked. Pay at the shop</span><b>${money(a.price_jmd)}</b></div></div>
     <div style="text-align:left">${prepList(sv?.prep)}${P.business.deposit_note?`<div class="banner">${esc(P.business.deposit_note)}</div>`:''}</div>
     <div class="share" style="justify-content:center"><button class="mini" id="addcal">Add to calendar</button><a class="btn mini" href="${esc(mapUrl(P.business))}" target="_blank" rel="noopener">Directions</a></div>
     ${a.token?`<p class="note">Save this to change or cancel: <a href="#g-${esc(a.token)}">your booking link</a>. It's also kept on this device.</p><a class="btn wide" href="#signup">Create a free account to track bookings</a>`:`<a class="btn wide" href="#bookings">View my bookings</a>`}
     <button class="wide" id="again" style="border:0;margin-top:6px;color:var(--accent-ink);background:none">Book another time</button></div>`;return;
  }
  if(!P.services.length){p.innerHTML=`<h2>Not taking online bookings yet</h2><p class="note">${esc(first)} hasn't added services yet. You can message them or ask for a quote.</p>`;return}
  const workDays=new Set(P.hours.map(h=>h.weekday)),days=Array.from({length:21},(_,i)=>ymd(dayAt(i)));
  if(!BK.day||!days.includes(BK.day))BK.day=days.find(d=>workDays.has(dow(d)))||days[0];
  const sv=P.services.find(x=>x.id===BK.svc)||P.services[0];BK.svc=sv.id;
  const vars=sv.variants||[];if(vars.length&&!vars.some(v=>v.label===BK.variant))BK.variant=null;if(!vars.length)BK.variant=null;
  const vSel=vars.find(v=>v.label===BK.variant),price=vSel?+vSel.price_jmd:sv.price_jmd,dur=vSel?+vSel.duration_min:sv.duration_min;
  const signedIn=!!S.session;
  p.innerHTML=`${R?`<div class="banner" style="margin:14px 0">Changing your ${esc(R.service)} on ${esc(when(R.starts_at))}. Pick a new time. <button class="mini" id="stopres" style="margin-left:6px">Keep current time</button></div>`:''}
   <h2>Choose a service</h2><div class="opts">${P.services.map(x=>`<button class="opt" data-svc="${x.id}" aria-pressed="${x.id===sv.id}" ${R?'disabled':''}>${esc(x.name)}<span>${(x.variants||[]).length?'From '+money(fromPrice(x)):money(x.price_jmd)}, ${dLabel(x.duration_min)}</span></button>`).join('')}</div>
   ${vars.length?`<h2>Length and size</h2><p class="note" style="margin:-6px 0 4px">The price you pick is the price you pay.</p><div class="varrow">${vars.map(v=>`<button data-var="${esc(v.label)}" aria-pressed="${BK.variant===v.label}">${esc(v.label)} · ${money(v.price_jmd)}</button>`).join('')}</div>`:''}
   ${vars.length&&!BK.variant?'<p class="note" style="margin-top:18px">Pick a length and size to see open times.</p>':`
   <h2>Pick a day</h2><div class="days">${days.map((d,i)=>{const on=workDays.has(dow(d));return `<button class="opt" data-day="${d}" aria-pressed="${BK.day===d}" ${on?'':'disabled'}><span>${i===0?'Today':WD[dow(d)]}</span><b>${dnum(d)}</b><span>${on?MO[+d.slice(5,7)-1]:'Closed'}</span></button>`}).join('')}</div>
   <h2>Pick a time</h2><div class="slots" id="slots">${loading()}</div><div id="details"></div>`}`;
  if(vars.length&&!BK.variant)return;
  let L;
  try{L=await slotsFor(staffId,sv.id,BK.day,R?.id,BK.variant)}catch(e){document.getElementById('slots').innerHTML=errBox(e.message,true);return}
  if(document.getElementById('bookp')!==p)return;
  if(BK.time&&!L.includes(BK.time))BK.time=null;
  document.getElementById('slots').innerHTML=L.length?L.map(t=>`<button data-time="${t}" aria-pressed="${BK.time===t}">${tl(t)}</button>`).join(''):`<p class="note" style="grid-column:1/-1">No open times ${esc(onDay(BK.day))}. Try another day.</p>`;
  const d=document.getElementById('details');
  if(!BK.time){d.innerHTML=`<p class="note" style="margin-top:18px">Pick a time to continue.</p>`;return}
  const who=signedIn?`<div class="who"><span class="av">${esc(initials(S.profile?.full_name||S.session.user.email))}</span><div><b>Booking as ${esc(S.profile?.full_name||S.session.user.email)}</b><div class="note">${esc(S.profile?.phone?'WhatsApp '+S.profile.phone:S.session.user.email)}</div></div></div>`
   :`<div class="seg" role="group" aria-label="How to book"><button data-mode="guest" aria-pressed="${BK.mode==='guest'}">Book as guest</button><button data-mode="acct" aria-pressed="${BK.mode==='acct'}">Sign in</button></div>
     ${BK.mode==='guest'?`<div class="two"><div><label for="cn">First name or nickname</label><input id="cn" autocomplete="given-name" placeholder="e.g. Andre" value="${esc(LS.get('lineup.guestname',''))}"></div><div><label for="cp">WhatsApp number</label><input id="cp" inputmode="tel" autocomplete="tel" placeholder="876 555 0123" value="${esc(LS.get('lineup.guestphone',''))}"></div></div><p class="note">No account needed. ${esc(first)} uses your number only for this booking.</p>`
     :`<p class="note" style="margin-top:14px">Sign in to keep your bookings in one place, message pros and earn perks.</p><button class="btn wide" data-go="signin">Sign in or create account</button>`}`;
  d.innerHTML=`<div class="${reveal?'reveal':''}"><h2>${R?'Confirm the new time':'Your details'}</h2>${R?'':who}
    <div style="margin-top:16px"><div class="tot"><span>${esc(sv.name)}${BK.variant?' ('+esc(BK.variant)+')':''}, ${esc(dayLabel(BK.day))} at ${tl(BK.time)} (${dLabel(dur)})</span><b>${money(price)}</b></div><div class="tot"><span>Price locked. Pay at the shop</span><b>${money(price)}</b></div></div>
    ${prepList(sv.prep)}${P.business.deposit_note?`<div class="banner">${esc(P.business.deposit_note)}</div>`:''}
    ${R||signedIn||BK.mode==='guest'?`<button class="pri wide" id="confirm">${R?'Change my time':'Confirm booking'}</button><p class="err" id="err" role="alert"></p><p class="note">${P.business.cancel_window_hours?'Cancel free up to '+P.business.cancel_window_hours+' hours before.':'Cancel free any time before.'}${P.business.ontime_promise?' Covered by the On-Time Promise.':''}</p>`:''}</div>`;
}
async function confirmBooking(staffId,btn){
  const BK=UI.bk[staffId],P=BK.P,sv=P.services.find(x=>x.id===BK.svc),err=document.getElementById('err'),R=UI.resched&&UI.resched.staff_id===staffId?UI.resched:null;
  const vSel=(sv.variants||[]).find(v=>v.label===BK.variant),price=vSel?+vSel.price_jmd:sv.price_jmd,dur=vSel?+vSel.duration_min:sv.duration_min,label=sv.name+(BK.variant?' ('+BK.variant+')':'');
  err.textContent='';busy(btn,true);track('start_booking',P.business.id);
  try{
    if(R){await rpc('reschedule_my_appointment',{p_id:R.id,p_new_start:BK.time});UI.resched=null;BK.done={id:R.id,starts_at:BK.time,service:label,price_jmd:price,duration_min:dur,status:'booked',moved:true}}
    else if(S.session){const id=await rpc('book_appointment',{p_staff:staffId,p_service:sv.id,p_starts_at:BK.time,p_addons:[],p_note:null,p_source:'link',p_variant:BK.variant||null});BK.done={id,starts_at:BK.time,service:label,price_jmd:price,duration_min:dur,status:'booked'}}
    else{
      const name=document.getElementById('cn').value.trim(),phone=document.getElementById('cp').value;
      if(phone.replace(/\D/g,'').length<7){err.textContent='Add your WhatsApp number so the shop can reach you.';busy(btn,false);return}
      LS.set('lineup.guestname',name);LS.set('lineup.guestphone',phone);
      const r=await rpc('book_as_guest',{p_staff:staffId,p_service:sv.id,p_starts_at:BK.time,p_name:name,p_phone:phone,p_variant:BK.variant||null});
      BK.done={id:r.id,token:r.token,starts_at:BK.time,service:label,price_jmd:price,duration_min:dur,status:r.status};
      const G=LS.get('lineup.guestbookings',[]);G.unshift({token:r.token,starts_at:BK.time,service:label,staff:P.staff.display_name});LS.set('lineup.guestbookings',G.slice(0,20));
    }
    Object.assign(BK.done,{staff_name:P.staff.display_name,business_name:P.business.name,address:P.business.address,area:P.business.area});
    BK.time=null;BK.slots={};buzz([10,40,10]);bookPanel(staffId);
  }catch(e){err.textContent=e.message;busy(btn,false);if(/taken|passed/.test(e.message)){BK.slots={};BK.time=null;setTimeout(()=>bookPanel(staffId),1600)}}
}

/* ---- Shop page ---- */
async function shopView(slug){
  app.innerHTML=`<section class="view wrap"><div class="skel" style="height:60vh;margin:-18px -16px 0;border-radius:0"></div></section>`;
  try{
    const b=await q(sb.from('businesses').select('id, name, slug, area, address, bio, cover_url, lat, lng, verified, ontime_promise, promise_credit_jmd, deposit_note, category, categories, cancel_window_hours').eq('slug',slug).maybeSingle());
    if(!b)throw new Error('missing');
    const [staff,svcs,waits]=await Promise.all([q(sb.from('staff').select('id, display_name, title, photo_url, live_status, rating_avg, rating_count, ontime_count, late_count, pro_late_cancel_count').eq('business_id',b.id).eq('active',true).order('sort')),
      q(sb.from('services').select('id, name, price_jmd, duration_min, staff_id, variants, prep').eq('business_id',b.id).eq('active',true).order('sort')),rpc('live_waits',{p_business:b.id}).catch(()=>[])]);
    UI.shop={b,staff,svcs};
    const W=id=>(waits||[]).find(x=>x.staff_id===id)||{};
    app.innerHTML=`<section class="view wrap">
     <div class="dhero">${b.cover_url?`<img src="${esc(b.cover_url)}" alt="">`:art(b.name,b.id,true)}<button class="fbtn l" id="goback" aria-label="Back">${IC.back}</button><button class="fbtn r" id="shareshop" aria-label="Share">${I2.share}</button>
      <div class="info"><span class="note">${esc(b.area||'Jamaica')}</span><h1>${esc(b.name)}</h1><div class="faces">${staff.slice(0,4).map(x=>`<span>${avatar(x.display_name,x.photo_url,x.id)}</span>`).join('')}<em>${staff.length} ${staff.length===1?'pro':'pros'}</em></div></div></div>
     <div class="dsheet"><div class="grab"></div>
      <div class="hrow2">${b.verified?`<span class="factc or"><i>${I2.check.replace('<svg','<svg width="17" height="17"')}</i>Verified</span>`:''}${[b.category,...(b.categories||[])].slice(0,4).map(c=>`<span class="factc"><i>${(CAT_IC[c]||'').replace('<svg','<svg width="17" height="17"')}</i>${esc((CATS.find(x=>x[0]===c)||[0,c])[1])}</span>`).join('')}</div>
      ${b.bio?`<h2 class="sh">About</h2><p style="margin:0">${esc(b.bio)}</p>`:''}
      <div class="actionrow">${S.session?`<button id="msgpro" data-biz="${esc(b.id)}">${I2.chat.replace('<svg','<svg width="20" height="20"')} Message</button>`:'<a href="#signin" class="btn">Sign in to message</a>'}<a class="btn" href="#quote-${esc(b.id)}">${I2.camera.replace('<svg','<svg width="20" height="20"')} Get a quote</a></div>
      <h2 class="sh">Who's in today</h2>${staff.map(x=>{const w=W(x.id),tot=x.ontime_count+x.late_count+x.pro_late_cancel_count,ot=tot>=5?Math.round(100*x.ontime_count/tot):null;return `<a class="teamrow" href="#b-${esc(x.id)}"><span class="av">${avatar(x.display_name,x.photo_url,x.id)}</span><div><b>${esc(x.display_name)}</b><span class="w">${esc(x.title||'')}${x.title?' · ':''}<b>${esc(waitTxt(w.waiting,w.running_late_min,x.live_status,x.live_status!=='closed'))}</b>${w.est_wait_min&&x.live_status!=='closed'&&!w.running_late_min?' · ~'+w.est_wait_min+' min':''}</span>${ot!=null?`<span class="note small" style="display:block">On time ${ot}%</span>`:''}</div>${IC.chev.replace('<svg','<svg width="18" height="18" style="color:#c7c2bc"')}</a>`}).join('')}
      <h2 class="sh">Prices</h2><div class="box" style="margin:0;padding-block:4px">${svcs.map(x=>{const who=x.staff_id?staff.find(y=>y.id===x.staff_id):null;return `<div class="svcrow"><div><b>${esc(x.name)}</b><span class="note small">${who?esc(who.display_name)+' · ':''}${(x.variants||[]).length?x.variants.map(v=>esc(v.label)).slice(0,3).join(', ')+(x.variants.length>3?'…':'')+' · ':''}${dLabel(x.duration_min)}</span></div><span class="p">${priceLabel(x)}</span><button class="mini pri" data-shopbook="${esc(x.id)}">Book</button></div>`}).join('')}</div>
      ${b.ontime_promise?`<div class="promise"><i>${I2.shield}</i><div><b>On-Time Promise</b><span class="note small">Starts more than 15 minutes late or a short-notice cancel by the shop gets you ${money(b.promise_credit_jmd)} off your next visit.</span></div></div>`:''}
      ${b.deposit_note?`<div class="banner">${esc(b.deposit_note)}</div>`:''}
      <h2 class="sh">Location</h2><div class="rowlink" style="margin-top:0;margin-bottom:90px"><span><b>${esc([b.address,b.area].filter(Boolean).join(', ')||'Ask the shop')}</b></span><a class="btn mini" href="${esc(mapUrl(b))}" target="_blank" rel="noopener">Directions</a></div>
     </div></section>`;
  }catch(e){app.innerHTML=`<section class="view wrap" style="padding-top:60px">${errBox('We couldn\'t find that shop. The link may be old.',false)}<p class="center"><a href="#explore">Explore</a></p></section>`}
}

/* ---- Quote request (client) ---- */
async function quoteForm(arg){
  if(!S.session){UI.authNext='#quote-'+arg;app.innerHTML=`<section class="view wrap"><div class="auth"><h1>Get a quote</h1><p class="lead">Send a photo of the style you want and get a price that's locked when you book. Sign in first so the pro can reply to you.</p><div class="form"><a class="btn pri wide" href="#signin" style="margin-top:0">Sign in</a><a class="btn wide" href="#signup">Create account</a></div></div></section>`;return}
  const [bid,sid]=arg.split('~');
  app.innerHTML=`<section class="view wrap">${loading()}</section>`;
  const [b,staff,svcs]=await Promise.all([q(sb.from('businesses').select('id, name').eq('id',bid).single()),q(sb.from('staff').select('id, display_name').eq('business_id',bid).eq('active',true).order('sort')),q(sb.from('services').select('name').eq('business_id',bid).eq('active',true).order('sort'))]).catch(()=>[null]);
  if(!b){app.innerHTML=`<section class="view wrap">${errBox('This shop isn\'t taking requests right now.',false)}</section>`;return}
  UI.qf={bid,sid:sid||'',photos:[],length:'',size:''};
  app.innerHTML=`<section class="view wrap"><div class="auth" style="max-width:560px"><h1 style="text-align:left;font-size:34px">Get a <span class="hl">quote</span></h1><p class="lead" style="text-align:left">from ${esc(b.name)}. Show them what you want. Their price is locked when you book.</p>
   <div class="form">
    <label style="margin-top:0">Photos of the style <span class="note">(up to 4)</span></label><div class="photos" id="qphotos"></div>
    <label for="qf-what">What would you like?</label><input id="qf-what" list="qf-list" placeholder="e.g. Goddess locs, French tips" maxlength="120"><datalist id="qf-list">${svcs.map(s=>`<option value="${esc(s.name)}">`).join('')}</datalist>
    <label>Length</label><div class="varrow">${['Short','Shoulder','Mid-back','Waist','Not sure'].map(x=>`<button type="button" data-qlen="${x}" aria-pressed="false">${x}</button>`).join('')}</div>
    <label>Size</label><div class="varrow">${['Small','Medium','Large','Not sure'].map(x=>`<button type="button" data-qsize="${x}" aria-pressed="false">${x}</button>`).join('')}</div>
    ${staff.length>1?`<label for="qf-staff">Who</label><select id="qf-staff"><option value="">Anyone</option>${staff.map(s=>`<option value="${s.id}" ${s.id===sid?'selected':''}>${esc(s.display_name)}</option>`).join('')}</select>`:''}
    <label for="qf-note">Anything else? <span class="note">(optional)</span></label><textarea id="qf-note" rows="3" maxlength="600" placeholder="Your hair now, colour, dates that work…"></textarea>
    <button class="pri wide" id="qf-send">Send request</button><p class="err" id="qf-err" role="alert"></p>
    <p class="note small">Only ${esc(b.name)} can see your photos.</p></div></div></section>`;
  qPhotos();
}
const qPhotos=()=>{const el=document.getElementById('qphotos');if(!el)return;el.innerHTML=UI.qf.photos.map((p,i)=>`<span><img src="${esc(p.url)}" alt="Photo ${i+1}"></span>`).join('')+(UI.qf.photos.length<4?`<label class="add" aria-label="Add photo">+<input type="file" accept="image/*" id="qf-file"></label>`:'')};
async function sendQuote(btn){
  const what=document.getElementById('qf-what').value.trim(),err=document.getElementById('qf-err');
  if(what.length<2){err.textContent='Say what you\'d like done.';return}
  if(UI.qf.photos.some(p=>!p.path)){err.textContent='Photos are still uploading.';return}
  busy(btn,true);
  try{
    const id=await rpc('request_quote',{p_business:UI.qf.bid,p_staff:(document.getElementById('qf-staff')?.value||UI.qf.sid)||null,p_service_hint:what,p_length:UI.qf.length,p_size:UI.qf.size,p_note:document.getElementById('qf-note').value,p_photos:UI.qf.photos.map(p=>p.path)});
    const tid=await rpc('open_thread',{p_business:UI.qf.bid,p_staff:null});
    toast('Request sent. You\'ll get the price here in your inbox.');buzz();location.hash='#t-'+tid;
  }catch(e){err.textContent=e.message;busy(btn,false)}
}

/* ---- A quote (client view + book at locked price) ---- */
async function quoteView(id){
  if(!S.session){location.hash='#signin';return}
  app.innerHTML=`<section class="view wrap">${loading()}</section>`;
  const Q=await q(sb.from('quote_requests').select('*, business:businesses(id, name, slug, deposit_note)').eq('id',id).maybeSingle()).catch(()=>null);
  if(!Q){app.innerHTML=`<section class="view wrap">${errBox('Quote not found.',false)}</section>`;return}
  const staff=await q(sb.from('staff').select('id, display_name, photo_url').eq('business_id',Q.business_id).eq('active',true).order('sort'));
  const ph=await signed(Q.photos);
  UI.qv={Q,staff,who:Q.staff_id||staff[0]?.id,day:ymd(dayAt(1)),time:null};
  const valid=Q.status==='quoted'&&new Date(Q.valid_until)>Date.now();
  app.innerHTML=`<section class="view wrap"><div style="max-width:640px;margin:0 auto">
   <p class="note" style="margin:0">${esc(Q.business.name)}</p><h1 style="font-size:32px;font-weight:500;margin:4px 0 12px">${esc(Q.service_hint)}</h1>
   <div class="photos">${Q.photos.map(p=>ph[p]?`<span><img src="${esc(ph[p])}" alt=""></span>`:'').join('')}</div>
   <div class="box">${Q.status==='open'?'<b>Waiting for a price.</b><p class="note" style="margin:4px 0 0">You\'ll get a message as soon as they reply.</p>':Q.status==='declined'?`<b>They can't take this one.</b><p class="note" style="margin:4px 0 0">${esc(Q.quote_note||'')}</p>`:Q.status==='booked'?'<b>Booked.</b> <a href="#bookings">See it in Bookings</a>':`<div class="row" style="justify-content:space-between"><div><span class="note small">Locked price</span><div style="font-size:34px;font-weight:500;letter-spacing:-.03em">${money(Q.price_jmd)}</div></div><div style="text-align:right"><span class="note small">Takes about</span><div style="font-size:20px">${dLabel(Q.duration_min)}</div></div></div>${Q.quote_note?`<p style="margin:10px 0 0">${esc(Q.quote_note)}</p>`:''}<p class="note small" style="margin:8px 0 0">${valid?'Good until '+esc(dayLabel(ymd(Q.valid_until))):'This quote has expired. Ask for a new one.'}</p>`}</div>
   ${Q.business.deposit_note&&valid?`<div class="banner">${esc(Q.business.deposit_note)}</div>`:''}
   ${valid?`<h2 class="sh">Book it</h2>${!Q.staff_id&&staff.length>1?`<div class="chips" style="margin-top:0">${staff.map(s=>`<button data-qwho="${s.id}" aria-pressed="${UI.qv.who===s.id}">${esc(s.display_name)}</button>`).join('')}</div>`:''}
    <div class="days" style="margin-top:6px">${Array.from({length:21},(_,i)=>{const d=ymd(dayAt(i+1));return `<button class="opt" data-qday="${d}" aria-pressed="${UI.qv.day===d}"><span>${WD[dow(d)]}</span><b>${dnum(d)}</b><span>${MO[+d.slice(5,7)-1]}</span></button>`}).join('')}</div>
    <div class="slots" id="qslots" style="margin-top:12px"></div><div id="qconfirm"></div>`:''}
   <div class="share">${Q.status!=='booked'&&Q.status!=='declined'?`<button class="mini" id="qwithdraw" data-id="${esc(Q.id)}">Withdraw request</button>`:''}<button class="mini" id="msgpro" data-biz="${esc(Q.business_id)}">Message ${esc(Q.business.name)}</button></div>
  </div></section>`;
  if(valid)qSlots();
}
async function qSlots(){
  const el=document.getElementById('qslots');if(!el)return;el.innerHTML=loading();
  const V=UI.qv;
  try{const r=await rpc('quote_slots',{p_request:V.Q.id,p_staff:V.who,p_day:V.day});V.time=null;
    el.innerHTML=r.length?r.map(x=>`<button data-qtime="${x.slot_start}">${tl(x.slot_start)}</button>`).join(''):`<p class="note" style="grid-column:1/-1">No time long enough ${esc(onDay(V.day))}. Try another day.</p>`;
    document.getElementById('qconfirm').innerHTML='';
  }catch(e){el.innerHTML=errBox(e.message,true)}
}

/* ---- Inbox (client) and chat (both) ---- */
async function inboxView(){
  if(!S.session){app.innerHTML=`<section class="view wrap"><div class="empty" style="margin-top:4px"><h3 style="margin-bottom:6px">Messages and quotes</h3><p style="margin:0 0 14px">Sign in to message pros, get photo quotes and see alerts like "running late".</p><a class="btn pri" href="#signin">Sign in</a></div></section>`;return}
  app.innerHTML=`<section class="view wrap">${[0,1,2].map(()=>'<div class="skel" style="height:76px;margin-bottom:10px"></div>').join('')}</section>`;
  try{
    const [T,H]=await Promise.all([rpc('my_threads'),rpc('my_home')]);UI.home=H;
    const N=H.notifications||[],Qs=H.quotes||[];
    app.innerHTML=`<section class="view wrap">
     ${N.length?`<h2 class="sh" style="margin-top:4px">Alerts</h2>${N.map(n=>`<div class="box" style="margin:0 0 10px"><b style="font-weight:500">${esc(n.title)}</b><p class="note small" style="margin:2px 0 0">${esc(n.body||'')}</p></div>`).join('')}`:''}
     ${Qs.length?`<h2 class="sh">Quotes</h2>${Qs.map(x=>`<a class="thr" href="#q-${esc(x.id)}"><span class="av" style="display:grid;place-items:center;background:var(--bluesoft);color:var(--accent-ink)">${I2.tag.replace('<svg','<svg width="24" height="24"')}</span><div><b>${esc(x.service_hint)}</b><div class="pv">${esc(x.business_name)} · ${x.status==='quoted'?'<b style="color:var(--accent-ink)">'+money(x.price_jmd)+' ready to book</b>':x.status==='open'?'Waiting for a price':'Can\'t take it'}</div></div>${IC.chev.replace('<svg','<svg width="18" height="18" style="color:#c7c2bc"')}</a>`).join('')}`:''}
     <h2 class="sh">Messages</h2>${T.length?T.map(t=>`<a class="thr" href="#t-${esc(t.id)}"><span class="av">${avatar(t.business_name,t.photo_url,t.business_id)}</span><div><b>${esc(t.business_name)}</b>${t.staff_name?` <span class="note small">· ${esc(t.staff_name)}</span>`:''}<div class="pv">${esc(t.last_preview||'Say hello')}</div></div>${t.unread?`<span class="un">${t.unread}</span>`:''}</a>`).join(''):'<div class="empty">No messages yet. Open any pro\'s page and tap Message or Get a quote.</div>'}
    </section>`;
    if(N.length){rpc('mark_notifications_read').then(()=>{UI.unreadAll=H.unread_messages||0;tabbar('inbox')},()=>{})}
  }catch(e){app.innerHTML=`<section class="view wrap">${errBox(e.message,true)}</section>`}
}
async function threadView(id){
  if(!S.session){location.hash='#signin';return}
  stopRT();
  app.innerHTML=`<section class="view wrap">${loading()}</section>`;
  const t=await q(sb.from('threads').select('*, business:businesses(id, name, slug)').eq('id',id).maybeSingle()).catch(()=>null);
  if(!t){app.innerHTML=`<section class="view wrap">${errBox('Conversation not found.',false)}</section>`;return}
  const pro=t.profile_id!==uid();
  if(pro)S.mode='pro';
  UI.thread={t,pro,msgs:[]};
  let title=t.business.name;
  if(pro){const L=await rpc('shop_threads',{p_business:t.business_id}).catch(()=>[]);const me=L.find(x=>x.id===t.id);if(me){title=me.client_name;UI.thread.client=me}}
  setTitle(title);shellFor('t-'+id);setTitle(title);
  app.innerHTML=`<section class="view wrap">${pro&&UI.thread.client?`<p class="note center small" style="margin:0 0 10px">${UI.thread.client.visits} visits · ${UI.thread.client.noshows} no-shows</p>`:`<p class="center" style="margin:0 0 10px"><a class="lnk" href="#s-${esc(t.business.slug)}" style="font-size:14px">View ${esc(t.business.name)} ›</a></p>`}<div class="chatwrap" id="chat">${loading()}</div></section>
   <form class="composer" id="composer"><label class="iconbtn" aria-label="Send a photo" style="display:grid;place-items:center;cursor:pointer">${I2.camera}<input type="file" accept="image/*" id="chatfile" style="display:none"></label><input type="text" id="chatin" placeholder="Message" autocomplete="off" maxlength="1000" enterkeyhint="send"><button class="iconbtn send" type="submit" aria-label="Send">${I2.send}</button></form>`;
  await loadMsgs();rpc('mark_thread_read',{p_thread:id}).catch(()=>{});
  try{RT=sb.channel('t-'+id).on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:'thread_id=eq.'+id},()=>loadMsgs(true)).subscribe()}catch(e){}
  UI.poll=setInterval(()=>{if(location.hash==='#t-'+id)loadMsgs(true);else stopRT()},12000);
}
async function loadMsgs(quiet){
  const T=UI.thread;if(!T)return;
  const M=await q(sb.from('messages').select('*').eq('thread_id',T.t.id).order('created_at').limit(300)).catch(()=>null);if(!M)return;
  if(quiet&&M.length===T.msgs.length)return;
  T.msgs=M;
  const qids=[...new Set(M.filter(m=>m.quote_request_id).map(m=>m.quote_request_id))];
  const QS=qids.length?await q(sb.from('quote_requests').select('*').in('id',qids)).catch(()=>[]):[];
  const ph=await signed([...M.filter(m=>m.photo).map(m=>m.photo),...QS.flatMap(x=>x.photos)]);
  const el=document.getElementById('chat');if(!el)return;
  const mine=m=>T.pro?m.sender_role==='pro':m.sender_role==='client';
  const shown=new Set();
  el.innerHTML=M.map(m=>{
    if(m.sender_role==='system')return `<div class="msg sys">${esc(m.body)}</div>`;
    let extra='';
    const Q=m.quote_request_id&&QS.find(x=>x.id===m.quote_request_id);
    if(Q&&!shown.has(Q.id)&&m.sender_role==='client'){shown.add(Q.id);extra=`<div class="photos" style="margin:6px 0">${Q.photos.map(p=>ph[p]?`<span><img src="${esc(ph[p])}" alt=""></span>`:'').join('')}</div>${Q.note?`<div class="small" style="opacity:.85">${esc(Q.note)}</div>`:''}`}
    const qc=Q&&m.sender_role==='pro'&&Q.status!=='declined'&&/^Quote:/.test(m.body||'')?`<div class="quotec" style="margin-top:6px;color:var(--ink)"><span class="note small">Locked price</span><div class="qp">${money(Q.price_jmd)}</div><span class="note small">${dLabel(Q.duration_min)}${Q.valid_until?' · good until '+esc(dayLabel(ymd(Q.valid_until))):''}</span>${!T.pro&&Q.status==='quoted'?`<a class="btn pri wide" href="#q-${esc(Q.id)}" style="margin-top:10px">Book at this price</a>`:Q.status==='booked'?'<p class="note small" style="margin:8px 0 0">Booked</p>':''}</div>`:'';
    return `<div class="msg ${mine(m)?'me':'them'}">${m.photo&&ph[m.photo]?`<img src="${esc(ph[m.photo])}" alt="Photo">`:''}${m.body?esc(m.body):''}${extra}${qc}<time>${esc(tl(m.created_at))}</time></div>`;
  }).join('')||'<p class="note center">Say hello. Ask about prices, hair, timing, anything.</p>';
  window.scrollTo({top:document.body.scrollHeight,behavior:quiet?'smooth':'instant'});
  if(quiet)rpc('mark_thread_read',{p_thread:T.t.id}).catch(()=>{});
}
async function sendChat(photo){
  const inp=document.getElementById('chatin'),body=inp.value.trim();if(!body&&!photo)return;
  inp.value='';
  try{await rpc('send_message',{p_thread:UI.thread.t.id,p_body:body||null,p_photo:photo||null});buzz(6);loadMsgs(true)}catch(e){toast(e.message);inp.value=body}
}

/* ---- Bookings (client) ---- */
async function bookingsView(){
  const G=LS.get('lineup.guestbookings',[]).filter(g=>new Date(g.starts_at)>Date.now()-864e5);
  if(!S.session){
    app.innerHTML=`<section class="view wrap">${G.length?`<h2 class="sh" style="margin-top:4px">On this device</h2>${G.map(g=>`<a class="rowlink" href="#g-${esc(g.token)}"><span><b>${esc(g.service)} with ${esc(g.staff)}</b><span class="note small">${esc(when(g.starts_at))}</span></span>${IC.chev}</a>`).join('')}`:''}
     <div class="empty" style="margin-top:16px"><h3 style="margin-bottom:6px">Your bookings live here</h3><p style="margin:0 0 14px">Sign in to see every booking on any phone, change times and earn perks.</p><a class="btn pri" href="#signin">Sign in</a> <a class="btn" href="#explore">Explore</a></div></section>`;return;
  }
  app.innerHTML=`<section class="view wrap">${[0,1,2].map(()=>'<div class="skel" style="height:96px;margin-bottom:10px"></div>').join('')}</section>`;
  let H,P;
  try{[H,P]=await Promise.all([rpc('my_home'),rpc('my_history',{p_limit:30})])}catch(e){app.innerHTML=`<section class="view wrap">${errBox(e.message,true)}</section>`;return}
  UI.home=H;
  const upRow=a=>{const canCancel=new Date(a.starts_at).getTime()-Date.now()>(a.cancel_window_hours||0)*36e5;return `<div class="appt" style="grid-template-columns:90px minmax(0,1fr)"><div class="t">${esc(dayLabel(ymd(a.starts_at)))}<div class="note">${tl(a.starts_at)}</div></div>
    <div class="nm"><b>${esc(a.service)}</b><span class="chip c-${a.status}">${{pending:'Waiting to confirm',booked:'Booked',arrived:'In the shop'}[a.status]||a.status}</span>${a.from_quote?'<span class="chip c-booked">Price locked</span>':''}<span>with ${esc(a.staff_name)} · ${esc(a.business_name)}. ${money(a.price_jmd)}, pay at the shop.</span>
    ${a.running_late_min?`<span style="color:var(--accent-ink)">${esc(firstName(a.staff_name))} is running about ${a.running_late_min} min behind.</span>`:''}</div>
    <div class="acts" style="grid-column:1/-1;justify-content:flex-start"><button class="mini" data-cal="${esc(a.id)}">Calendar</button><a class="btn mini" href="${esc(mapUrl(a))}" target="_blank" rel="noopener">Directions</a><button class="mini" id="msgpro" data-biz="${esc(a.business_id)}">Message</button>${a.status!=='arrived'?(canCancel?`<button class="mini" data-move="${esc(a.id)}">Change time</button><button class="mini" data-cancel="${esc(a.id)}">Cancel</button>`:'<span class="note small">Too close to cancel here. Message the shop.</span>'):''}</div>
    ${a.prep?`<div style="grid-column:1/-1">${prepList(a.prep)}</div>`:''}</div>`};
  const pastRow=a=>`<div class="appt off"><div class="t">${esc(dayLabel(ymd(a.starts_at)))}<div class="note">${tl(a.starts_at)}</div></div><div class="nm"><b>${esc(a.service)} with ${esc(a.staff_name)}</b><span class="chip c-${a.status}">${{done:'Done',noshow:'Missed',cancelled:'Cancelled',booked:'Past'}[a.status]||a.status}</span><span>${esc(a.business_name)}. ${money(a.price_jmd)}</span></div><div class="acts"><a class="btn mini" href="#b-${esc(a.staff_id)}">Book again</a></div></div>`;
  const cr=H.credits||[];
  app.innerHTML=`<section class="view wrap">
   ${cr.length?`<div class="promise" style="margin-top:0"><i>${I2.shield}</i><div><b>${money(cr.reduce((a,c)=>a+c.amount_jmd,0))} in On-Time Promise credit</b><span class="note small">${cr.map(c=>esc(c.business_name)+' '+esc(c.reason)).join('. ')}. It comes off your next visit there.</span></div></div>`:''}
   ${H.to_rate?.length?`<div class="box"><h3>How was it?</h3>${H.to_rate.map(r=>`<div style="padding:10px 0"><p style="margin:0 0 8px">${esc(r.service)} with ${esc(r.staff_name)}, ${esc(dayLabel(ymd(r.starts_at)))}</p><div class="rate" role="group" aria-label="Rate 1 to 5">${[1,2,3,4,5].map(n=>`<button data-rate="${esc(r.id)}" data-n="${n}" aria-label="${n} star${n>1?'s':''}">★</button>`).join('')}</div></div>`).join('')}</div>`:''}
   <h2 class="sh">Upcoming</h2>${H.upcoming?.length?H.upcoming.map(upRow).join(''):`<div class="empty">Nothing booked. <a href="#explore">Find a pro</a></div>`}
   ${G.length?`<p class="note" style="margin-top:12px">Booked as a guest on this device: ${G.map(g=>`<a href="#g-${esc(g.token)}">${esc(g.service)}, ${esc(when(g.starts_at))}</a>`).join(', ')}</p>`:''}
   ${P.length?`<h2 class="sh">Past</h2>${P.slice(0,15).map(pastRow).join('')}`:''}</section>`;
}

/* ============ Pro mode additions ============ */
async function pToday(){
  UI.dash=UI.dash||ymd();
  const day=UI.dash,from=iso(day,'00:00'),to=new Date(new Date(from).getTime()+864e5).toISOString();
  let a=sb.from('appointments').select('id, staff_id, client_id, service_id, service_name, price_jmd, duration_min, starts_at, status, source, note, started_at, late_min, credit_used_jmd, quote_id, client:clients(id, name, phone, noshow_count, visit_count, preferred_style, credits:client_credits(id, amount_jmd, used_at, reason)), staff:staff(display_name)').eq('business_id',S.shop.id).gte('starts_at',from).lt('starts_at',to).order('starts_at');
  if(UI.view)a=a.eq('staff_id',UI.view);
  let p=sb.from('payments').select('amount_jmd, method, kind, appointment_id').eq('business_id',S.shop.id).gte('created_at',from).lt('created_at',to);
  if(UI.view)p=p.eq('staff_id',UI.view);
  const isToday=day===ymd();
  const [A,Pay,Q,TH]=await Promise.all([q(a),q(p),isToday?q(sb.from('queue_entries').select('id, staff_id, display_name, status, joined_at, service_id, remote').eq('business_id',S.shop.id).in('status',['waiting','called','in_chair']).order('joined_at')):Promise.resolve([]),rpc('shop_threads',{p_business:S.shop.id}).catch(()=>[])]);
  UI.proUnread=(TH||[]).reduce((s,t)=>s+(t.unread||0),0);tabbar('dashboard');
  const paid={};Pay.filter(x=>x.kind==='payment').forEach(x=>paid[x.appointment_id]=(paid[x.appointment_id]||0)+x.amount_jmd);
  const total=Pay.filter(x=>x.kind!=='refund').reduce((s,x)=>s+x.amount_jmd,0),cash=Pay.filter(x=>x.kind!=='refund'&&x.method==='cash').reduce((s,x)=>s+x.amount_jmd,0);
  const live=A.filter(x=>x.status!=='cancelled'),left=A.filter(x=>['pending','booked','arrived'].includes(x.status)).length,exp=live.filter(x=>x.status!=='noshow').reduce((s,x)=>s+x.price_jmd-(x.credit_used_jmd||0),0);
  const queue=Q.filter(e=>!UI.view||!e.staff_id||e.staff_id===UI.view);
  const me=S.staff.find(s=>s.id===chair());
  const lateNow=me&&me.running_late_at&&Date.now()-new Date(me.running_late_at)<3*36e5?me.running_late_min:0;
  const L={pending:'Needs confirming',booked:'Booked',arrived:'In the shop',done:'Done',noshow:'No-show',cancelled:'Cancelled'};
  const wa=k=>'https://wa.me/'+waNum(k.client.phone)+'?text='+encodeURIComponent(`Hi ${k.client.name||''}, this is ${me?firstName(me.display_name):S.shop.name} from ${S.shop.name}. Reminder of your ${k.service_name} ${onDay(ymd(k.starts_at))} at ${tl(k.starts_at)}. See you soon!`);
  UI.todayA=A;UI.todayQ=queue;
  return `${me&&isToday?`<div style="margin-bottom:14px"><p class="note" style="margin:0 0 6px">${esc(me.display_name)}'s status (clients see this)</p><div class="livebar" role="group">${[['open','Open'],['walkins','Walk-ins'],['busy','Busy'],['closed','Closed']].map(([v,n])=>`<button data-live="${v}" aria-pressed="${me.live_status===v}">${n}</button>`).join('')}</div>
     <p class="note" style="margin:12px 0 6px">Running late? Clients booked in the next 4 hours get told right away.</p><div class="latebar">${[0,10,20,30,45].map(n=>`<button data-late="${n}" aria-pressed="${lateNow===n||(!lateNow&&n===0)}">${n?n+' min':'On time'}</button>`).join('')}</div></div>`:''}
   <div class="days" style="margin-top:6px">${Array.from({length:14},(_,i)=>{const d=ymd(dayAt(i));return `<button class="opt" data-dday="${d}" aria-pressed="${day===d}"><span>${i===0?'Today':WD[dow(d)]}</span><b>${dnum(d)}</b></button>`}).join('')}</div>
   <div class="stats">${[[live.length,'Bookings'],[isToday?money(total):money(exp),isToday?'Made today':'Expected',1],[isToday?money(cash):'',isToday?'Cash':'',0],[left,'Still to come']].filter(s=>s[1]).map(s=>`<div class="stat${s[2]?' hot':''}"><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div>
   ${UI.proUnread?`<button class="rowlink" data-ptab2="inbox" style="margin-bottom:14px;border:1px solid var(--line)"><span><b>${UI.proUnread} unread message${UI.proUnread>1?'s':''}</b><span class="note small">Quotes and questions from clients</span></span>${IC.chev}</button>`:''}
   ${isToday?`<div class="box" style="margin-top:0"><div class="row" style="justify-content:space-between"><h3>Walk-ins${queue.length?' ('+queue.length+')':''}</h3><button class="mini pri" id="addwalk">+ Add walk-in</button></div><div id="walkform"></div>
     ${queue.length?queue.map((e,i)=>{const sv=S.services.find(s=>s.id===e.service_id);return `<div class="q" style="box-shadow:none;background:var(--soft)"><em>${i+1}</em><div><b>${esc(e.display_name)}</b>${e.remote?' <span class="pill blue">joined online</span>':''}<div class="note small">${esc(sv?sv.name:'Service')} · waiting ${Math.max(1,Math.round((Date.now()-new Date(e.joined_at))/6e4))} min</div></div>
      <div class="acts">${e.status==='waiting'?`<button class="mini" data-qs="called" data-q="${e.id}">Call up</button>`:''}${e.status==='called'?`<button class="mini" data-qs="in_chair" data-q="${e.id}">In the chair</button>`:''}${e.status==='in_chair'?`<button class="mini pri" data-qs="done" data-q="${e.id}">Done · Cash${sv?' '+money(sv.price_jmd):''}</button>`:''}<button class="mini" data-qs="removed" data-q="${e.id}" aria-label="Remove ${esc(e.display_name)}">✕</button></div></div>`}).join(''):'<p class="note" style="margin:6px 0 0">No one waiting. Add walk-ins so clients see the real wait.</p>'}</div>`:''}
   <div class="row" style="justify-content:space-between;margin:22px 0 10px"><h3 style="font-size:19px;font-weight:500">Appointments</h3>${chair()?'<button class="mini" id="addappt">+ Add a booking</button>':''}</div><div id="apptform"></div>
   ${A.length?A.map(k=>{const c=k.client||{},credit=(c.credits||[]).find(x=>!x.used_at),due=k.price_jmd-(k.credit_used_jmd||0),fin=['done','noshow','cancelled'].includes(k.status);return `<div class="appt${fin?' off':''}"><div class="t">${tl(k.starts_at)}</div>
     <div class="nm"><b>${esc(c.name||'Walk-in')}</b>${c.visit_count===0?'<span class="chip c-booked">New</span>':''}<span class="chip c-${k.status}">${k.started_at&&k.status==='arrived'?'In the chair':L[k.status]}</span>${c.noshow_count?`<span class="chip c-pending">${c.noshow_count} no-show${c.noshow_count>1?'s':''}</span>`:''}${k.quote_id?'<span class="chip c-booked">From quote</span>':''}${credit&&!fin?`<span class="credit">${money(credit.amount_jmd)} credit</span>`:''}
      <span>${esc(k.service_name)}, ${dLabel(k.duration_min)}, ${money(k.price_jmd)}${k.credit_used_jmd?' − '+money(k.credit_used_jmd)+' credit':''}${!UI.view&&k.staff?' · '+esc(k.staff.display_name):''}${paid[k.id]?' · paid '+money(paid[k.id]):''}${k.late_min!=null?' · started '+(k.late_min>15?`<b style="color:var(--warn)">${k.late_min} min late</b>`:'on time'):''}${c.preferred_style?' · usually '+esc(c.preferred_style):''}</span></div>
     <div class="acts">${k.status==='pending'?`<button class="pri" data-act="booked" data-id="${k.id}">Confirm</button>`:''}
      ${['pending','booked'].includes(k.status)?`${c.phone?`<a class="btn wa" href="${esc(wa(k))}" target="_blank" rel="noopener">WhatsApp</a>`:''}<button data-act="arrived" data-id="${k.id}">Arrived</button><button data-act="noshow" data-id="${k.id}">No-show</button><button data-act="cancelled" data-id="${k.id}" aria-label="Cancel booking">✕</button>`:''}
      ${['booked','arrived'].includes(k.status)&&!k.started_at&&isToday?`<button class="pri" data-start="${k.id}">Start</button>`:''}
      ${k.status==='arrived'?`${credit?`<button data-credit="${credit.id}" data-appt="${k.id}">Use ${money(credit.amount_jmd)} credit</button>`:''}<button class="${k.started_at?'pri':''}" data-act="done" data-pay="cash" data-id="${k.id}">Done · Cash ${money(due)}</button><button data-act="done" data-pay="card" data-id="${k.id}">Card</button>`:''}
      ${k.status==='done'?`<span class="note small">Rebook:</span>${[3,4,6].map(w=>`<button class="mini" data-rebook="${k.id}" data-w="${w}">${w} wk</button>`).join('')}`:''}
      ${fin?`<button class="mini" data-act="booked" data-id="${k.id}">Undo</button>`:''}</div></div>`}).join(''):`<div class="empty">No bookings ${esc(onDay(day))} yet. <button class="mini" id="copyshop2" style="margin-left:6px">Copy your booking link</button></div>`}`;
}
async function setAppt(id,status,pay,btn){
  const k=UI.todayA.find(x=>x.id===id);busy(btn,true);
  const due=k.price_jmd-(k.credit_used_jmd||0);
  try{await rpc('set_appointment_status',{p_id:id,p_status:status,p_paid_jmd:status==='done'?due:null,p_method:pay||'cash'});toast(status==='done'?'Done. '+money(due)+' logged as '+(pay||'cash')+'. Rebook them below.':status==='noshow'?'Marked as no-show.':status==='cancelled'?(new Date(k.starts_at)-Date.now()<864e5&&S.shop.ontime_promise?'Cancelled. Short notice, so the client gets your On-Time Promise credit.':'Booking cancelled.'):status==='arrived'?'Checked in.':'Updated.');pane()}
  catch(e){toast(e.message);busy(btn,false)}
}
async function pInbox(){
  const [T,Qs]=await Promise.all([rpc('shop_threads',{p_business:S.shop.id}),rpc('shop_quotes',{p_business:S.shop.id})]);
  UI.proUnread=T.reduce((s,t)=>s+(t.unread||0),0);
  const open=Qs.filter(x=>x.status==='open'),other=Qs.filter(x=>x.status!=='open').slice(0,8);
  const ph=await signed(open.flatMap(x=>x.photos));
  UI.pq=Qs;
  const staffName=id=>S.staff.find(s=>s.id===id)?.display_name;
  return `${open.length?`<h2 class="sh" style="margin-top:0">Quote requests (${open.length})</h2>${open.map(x=>`<div class="box" style="margin:0 0 12px"><div class="row" style="justify-content:space-between"><b style="font-weight:500">${esc(x.client_name)}</b><span class="note small">${esc(dayLabel(ymd(x.created_at)))}${x.staff_id?' · for '+esc(staffName(x.staff_id)||''):''}</span></div>
     <p style="margin:6px 0 0;font-size:18px">${esc(x.service_hint)}</p><p class="note small" style="margin:2px 0 0">${[x.length,x.size].filter(Boolean).map(esc).join(' · ')}</p>
     <div class="photos">${x.photos.map(p=>ph[p]?`<span><a href="${esc(ph[p])}" target="_blank" rel="noopener"><img src="${esc(ph[p])}" alt="Client photo"></a></span>`:'').join('')}</div>${x.note?`<p style="margin:8px 0 0">${esc(x.note)}</p>`:''}
     <div class="two" style="margin-top:6px"><div><label for="qp-${x.id}">Price (J$)</label><input id="qp-${x.id}" inputmode="numeric" placeholder="e.g. 12000"></div><div><label for="qd-${x.id}">Takes about</label><select id="qd-${x.id}">${[30,45,60,90,120,150,180,240,300,360,420,480,540,600].map(m=>`<option value="${m}" ${m===180?'selected':''}>${dLabel(m)}</option>`).join('')}</select></div></div>
     <label for="qn-${x.id}">Note <span class="note">(optional)</span></label><input id="qn-${x.id}" placeholder="e.g. Hair included. Come washed." maxlength="300">
     <div class="row" style="margin-top:12px"><button class="pri" data-sendq="${x.id}">Send quote</button><button data-declq="${x.id}">Can't do it</button></div><p class="note small" style="margin:8px 0 0">The client books at exactly this price. Good for 7 days.</p></div>`).join('')}`:''}
   <h2 class="sh"${open.length?'':' style="margin-top:0"'}>Messages</h2>${T.length?T.map(t=>`<a class="thr" href="#t-${esc(t.id)}"><span class="av">${avatar(t.client_name,null,t.id)}</span><div><b>${esc(t.client_name)}</b> <span class="note small">· ${t.visits} visits</span><div class="pv">${esc(t.last_preview||'')}</div></div>${t.unread?`<span class="un">${t.unread}</span>`:''}</a>`).join(''):'<div class="empty">No messages yet. Clients can message you from your page.</div>'}
   ${other.length?`<h2 class="sh">Recent quotes</h2>${other.map(x=>`<div class="rowlink" style="margin-top:0;margin-bottom:8px;border:1px solid var(--line)"><span><b>${esc(x.service_hint)}</b><span class="note small">${esc(x.client_name)} · ${x.status==='quoted'?money(x.price_jmd)+', waiting for them to book':x.status==='booked'?'Booked at '+money(x.price_jmd):x.status}</span></span></div>`).join('')}`:''}`;
}
async function pServices(){
  S.services=await q(sb.from('services').select('*').eq('business_id',S.shop.id).order('sort').order('created_at'));
  return `<p class="lead" style="margin-top:0">Your menu. Add length and size options so clients see the real price up front, and prep notes so they come ready.</p>
   <div class="group">${S.services.map(s=>`<button class="rowlink" data-editsvc="${s.id}"><span><b>${esc(s.name)}${s.active?'':' <span class="pill">Hidden</span>'}</b><span class="note small">${priceLabel(s)} · ${dLabel(s.duration_min)}${(s.variants||[]).length?' · '+s.variants.length+' options':''}${s.prep?' · prep notes':''}${s.staff_id?' · '+esc(S.staff.find(x=>x.id===s.staff_id)?.display_name||''):''}</span></span>${IC.chev}</button>`).join('')}</div>
   <button class="pri" data-editsvc="" style="margin-top:14px">+ Add a service</button>`;
}
function svcEditor(id){
  const s=id?S.services.find(x=>x.id===id):{name:'',price_jmd:'',duration_min:30,variants:[],prep:'',active:true,staff_id:null};
  UI.se={id:id||null,variants:(s.variants||[]).map(v=>({...v}))};
  const d=document.createElement('dialog');d.id='svcdlg';
  d.innerHTML=`<div class="in"><button class="closex" value="x" aria-label="Close">✕</button><h2>${id?'Edit service':'New service'}</h2>
   <label for="se-name">Name</label><input id="se-name" value="${esc(s.name)}" placeholder="e.g. Knotless braids">
   <div class="two"><div><label for="se-price">Price (J$)</label><input id="se-price" inputmode="numeric" value="${esc(s.price_jmd)}"></div><div><label for="se-dur">Takes</label><select id="se-dur">${DURS.concat([240,300,360,420,480]).filter((v,i,a)=>a.indexOf(v)===i).map(m=>`<option value="${m}" ${+s.duration_min===m?'selected':''}>${dLabel(m)}</option>`).join('')}</select></div></div>
   ${S.staff.length>1?`<label for="se-staff">Who does it</label><select id="se-staff"><option value="">Everyone</option>${S.staff.map(x=>`<option value="${x.id}" ${s.staff_id===x.id?'selected':''}>${esc(x.display_name)}</option>`).join('')}</select>`:''}
   <label>Length and size options <span class="note">(optional)</span></label><p class="note small" style="margin:0 0 6px">e.g. "Mid-back, medium" J$10,000, 5 hr. Clients must pick one, and pay that price.</p><div id="se-vars"></div><button class="mini" id="se-addvar" type="button">+ Add option</button>
   <label for="se-prep">Before you come <span class="note">(one per line)</span></label><textarea id="se-prep" rows="3" placeholder="Come washed and blow-dried&#10;Bring 6 packs of 1B braiding hair">${esc(s.prep||'')}</textarea>
   <div class="setrow"><div><b>Show on my page</b></div><label class="sw"><input type="checkbox" id="se-active" ${s.active?'checked':''}><span></span></label></div>
   <p class="err" id="se-err" role="alert"></p><div class="row" style="justify-content:flex-end;margin-top:8px"><button value="x">Cancel</button><button class="pri" id="se-save" type="button">Save</button></div></div>`;
  document.body.appendChild(d);
  const close=()=>{d.close?.();d.remove()};
  d.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b&&e.target!==d)return;if(e.target===d||b.value==='x'){close();return}
    if(b.id==='se-addvar'){seRead();UI.se.variants.push({label:'',price_jmd:'',duration_min:+document.getElementById('se-dur').value});seVars()}
    else if(b.dataset.rmvar!==undefined){seRead();UI.se.variants.splice(+b.dataset.rmvar,1);seVars()}
    else if(b.id==='se-save'){seRead();const err=document.getElementById('se-err'),name=document.getElementById('se-name').value.trim(),price=Math.round(+document.getElementById('se-price').value.replace(/\D/g,'')||0),vars=UI.se.variants.filter(v=>v.label.trim()&&+v.price_jmd>0).map(v=>({label:v.label.trim().slice(0,40),price_jmd:Math.round(+v.price_jmd),duration_min:+v.duration_min||+document.getElementById('se-dur').value}));
      if(name.length<2){err.textContent='Add a name.';return}if(!price&&!vars.length){err.textContent='Add a price.';return}
      const row={name,price_jmd:price||Math.min(...vars.map(v=>v.price_jmd)),duration_min:+document.getElementById('se-dur').value,variants:vars,prep:document.getElementById('se-prep').value.trim()||null,active:document.getElementById('se-active').checked,staff_id:document.getElementById('se-staff')?.value||null};
      busy(b,true);
      try{if(UI.se.id)await q(sb.from('services').update(row).eq('id',UI.se.id));else await q(sb.from('services').insert({...row,business_id:S.shop.id,sort:S.services.length}));toast('Saved.');close();pane()}catch(x){err.textContent=x.message;busy(b,false)}}
  });
  d.addEventListener('input',e=>{});
  seVars();if(d.showModal)d.showModal();else d.setAttribute('open','');
}
function seRead(){document.querySelectorAll('[data-vl]').forEach(i=>{const v=UI.se.variants[+i.dataset.vl];if(v)v.label=i.value});document.querySelectorAll('[data-vp]').forEach(i=>{const v=UI.se.variants[+i.dataset.vp];if(v)v.price_jmd=i.value.replace(/\D/g,'')});document.querySelectorAll('[data-vd]').forEach(i=>{const v=UI.se.variants[+i.dataset.vd];if(v)v.duration_min=+i.value})}
function seVars(){const el=document.getElementById('se-vars');if(!el)return;el.innerHTML=UI.se.variants.map((v,i)=>`<div class="svrow" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,1fr) 44px"><input data-vl="${i}" value="${esc(v.label)}" placeholder="Option" aria-label="Option name"><input data-vp="${i}" value="${esc(v.price_jmd)}" inputmode="numeric" placeholder="J$" aria-label="Price"><select data-vd="${i}" aria-label="Time">${[15,30,45,60,75,90,120,150,180,240,300,360,420,480,540,600].map(m=>`<option value="${m}" ${+v.duration_min===m?'selected':''}>${dLabel(m)}</option>`).join('')}</select><button type="button" data-rmvar="${i}" aria-label="Remove option">✕</button></div>`).join('')}

async function pProfile(){
  const st=S.staff.find(x=>x.id===chair()),b=S.shop,owner=S.role==='owner';
  const vr=owner&&!b.verified?await q(sb.from('verification_requests').select('status').eq('business_id',b.id).order('created_at',{ascending:false}).limit(1)).catch(()=>[]):[];
  return `<p class="lead" style="margin-top:0">What clients see on your page.</p>
   ${st?`<div class="box"><h3>${S.staff.length>1?esc(st.display_name):'You'}</h3><div class="photo" style="margin-top:8px"><div class="av" id="pav">${avatar(st.display_name,st.photo_url,st.id)}</div><div><span class="btn upl">Change photo<input id="pphoto" type="file" accept="image/*" aria-label="Change photo"></span><p class="note" style="margin:6px 0 0">A clear photo of you or your best work.</p></div></div>
    <div class="two"><div><label for="p-dn">Name clients see</label><input id="p-dn" value="${esc(st.display_name)}"></div><div><label for="p-title">Title <span class="note">(optional)</span></label><input id="p-title" value="${esc(st.title||'')}" placeholder="e.g. Braider and loctician"></div></div>
    <label for="p-bio">Short bio</label><textarea id="p-bio" rows="2" placeholder="What you're known for">${esc(st.bio||'')}</textarea>
    <button class="pri" id="savestaff" style="margin-top:16px">Save</button></div>`:''}
   ${owner?`<div class="box"><h3>Verified badge</h3>${b.verified?`<p class="note" style="margin:4px 0 0">${I2.check.replace('<svg','<svg width="16" height="16" style="vertical-align:-3px;color:var(--accent)"')} Your shop is verified. Clients see the badge and you show higher in search.</p>`:vr[0]?.status==='pending'?'<p class="note" style="margin:4px 0 0">Your request is in. We\'ll confirm your ID and shop, usually within 2 days.</p>':`<p class="note" style="margin:4px 0 8px">Verified shops get a badge and show higher. We confirm the owner's ID and that the shop is real, by WhatsApp video or a visit.</p><input id="vr-note" placeholder="Best time and number to reach you"><button class="pri" id="askverify" style="margin-top:10px">Request verification</button>`}</div>
   <div class="box"><h3>Shop</h3><div class="two"><div><label for="b-name">Shop name</label><input id="b-name" value="${esc(b.name)}"></div><div><label for="b-phone">Shop WhatsApp</label><input id="b-phone" inputmode="tel" value="${esc(b.phone||'')}"></div>
    <div><label for="b-area">Area</label><select id="b-area"><option value="">Not set</option>${AREAS.map(a=>`<option ${a===b.area?'selected':''}>${a}</option>`).join('')}</select></div><div><label for="b-addr">Address</label><input id="b-addr" value="${esc(b.address||'')}"></div>
    <div><label for="b-cat">Main type</label><select id="b-cat">${CATS.map(([v,n])=>`<option value="${v}" ${b.category===v?'selected':''}>${n}</option>`).join('')}</select></div></div>
    <label>Also offer</label><div class="varrow">${CATS.map(([v,n])=>`<button type="button" data-bcat="${v}" aria-pressed="${(b.categories||[]).includes(v)}">${n}</button>`).join('')}</div>
    <label for="b-bio">About the shop</label><textarea id="b-bio" rows="2">${esc(b.bio||'')}</textarea>
    <label for="b-dep">Deposit note <span class="note">(optional)</span></label><input id="b-dep" value="${esc(b.deposit_note||'')}" placeholder="e.g. J$2,000 deposit by Lynk to @yourshop for styles over 3 hours">
    <div class="row" style="margin-top:12px"><button class="mini" id="bloc">${b.lat?'📍 Update location to here':'📍 Set location to where I am'}</button><span class="note small" id="blocmsg">${b.lat?'Location set. Near Me uses it.':'Optional. Helps Near Me.'}</span></div>
    <h3 style="margin-top:22px">On-Time Promise</h3><p class="note" style="margin:4px 0 0">Show clients you respect their time. If you start more than 15 minutes late, or cancel with under 24 hours' notice, they get a credit off their next visit. Shops with the promise get booked more.</p>
    ${swc('b-promise',b.ontime_promise!==false,'Offer the On-Time Promise','')}<div><label for="b-credit">Credit amount</label><select id="b-credit">${[300,500,1000,1500,2000].map(n=>`<option value="${n}" ${b.promise_credit_jmd===n?'selected':''}>${money(n)}</option>`).join('')}</select></div>
    <h3 style="margin-top:22px">Cancelling and no-shows</h3>
    <div class="two"><div><label for="b-cw">Free cancelling up to</label><select id="b-cw">${[0,1,2,3,6,12,24,48].map(n=>`<option value="${n}" ${b.cancel_window_hours===n?'selected':''}>${n?n+' hour'+(n>1?'s':'')+' before':'Any time before'}</option>`).join('')}</select></div>
    <div><label for="b-rc">Confirm bookings first after</label><select id="b-rc">${[[null,'Never'],[1,'1 no-show'],[2,'2 no-shows'],[3,'3 no-shows']].map(([v,l])=>`<option value="${v??''}" ${b.require_confirm_after_noshows===v?'selected':''}>${l}</option>`).join('')}</select></div>
    <div><label for="b-bl">Stop online booking after</label><select id="b-bl">${[[null,'Never'],[3,'3 no-shows'],[4,'4 no-shows'],[5,'5 no-shows']].map(([v,l])=>`<option value="${v??''}" ${b.block_after_noshows===v?'selected':''}>${l}</option>`).join('')}</select></div></div>
    <button class="pri" id="saveshop" style="margin-top:16px">Save shop</button><p class="err" id="perr" role="alert"></p></div>`:''}`;
}
function pMore(){
  const sh=S.shop,trial=sh.subscription_status==='trialing'&&new Date(sh.trial_ends)>Date.now();
  const row=(tab,t,s)=>`<button class="rowlink" data-tab="${tab}"><span><b>${t}</b><span class="note small">${s}</span></span>${IC.chev}</button>`;
  return `<div class="group">${row('services','Services and prices',S.services.filter(s=>s.active).length+' on your menu')}${row('profile','Profile and shop','Photo, verified badge, On-Time Promise, no-show rules')}${row('plan','Plan and booking link',S.tier==='pro'?(trial?'Pro trial until '+dayLabel(ymd(sh.trial_ends)):'Pro'):'Free plan')}</div>
   ${S.shops.length>1?`<h2 class="sh">Switch shop</h2><select id="shopsel" aria-label="Switch shop">${S.shops.map(x=>`<option value="${x.shop.id}" ${x.shop.id===sh.id?'selected':''}>${esc(x.shop.name)}</option>`).join('')}</select>`:''}
   <h2 class="sh">Share</h2><div class="group"><button class="rowlink" id="copyshop"><span><b>Copy booking link</b><span class="note small">${esc(shopLink(sh.slug))}</span></span></button><a class="rowlink" href="/b/${esc(sh.slug)}" target="_blank" rel="noopener"><span><b>See my page as clients do</b></span>${IC.chev}</a></div>
   <div class="group" style="margin-top:22px"><a class="rowlink" href="#home" id="toclient"><span><b>Switch to client mode</b><span class="note small">Book your own appointments</span></span>${IC.chev}</a></div>`;
}

/* ============ Routing ============ */
async function route(){
  const path=location.pathname.match(/^\/b\/([\w-]+)/);
  if(path&&!location.hash){history.replaceState(null,'','/#s-'+path[1]);}
  let h=location.hash.slice(1)||'home';
  navDepth++;
  closeSheet(true);stopRT();document.getElementById('svcdlg')?.remove();
  if(h==='dashboard')S.mode='pro';else if(ROOTS[h])S.mode='client';
  if(UI.resched&&h!=='b-'+UI.resched.staff_id)UI.resched=null;
  document.body.classList.remove('nochrome');document.body.classList.toggle('home',h==='home');
  shellFor(h);
  const push=!ROOTS[h]&&h!=='dashboard'&&h!=='welcome';
  if(h.startsWith('b-'))await profileView(h.slice(2));
  else if(h.startsWith('s-'))await shopView(h.slice(2));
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
function openSheet(){const b=document.getElementById('bsheet');if(!b)return;b.classList.add('open');document.body.classList.add('sheet-open');buzz()}
function closeSheet(silent){const b=document.getElementById('bsheet');if(b)b.classList.remove('open');document.body.classList.remove('sheet-open')}
const curStaff=()=>{const h=location.hash.slice(1);return h.startsWith('b-')?h.slice(2):null};

/* ============ Events ============ */
document.getElementById('tabbar').addEventListener('click',e=>{const b=e.target.closest('[data-ptab]');if(b){buzz();UI.tab={today:'today',inbox:'inbox',schedule:'availability',earnings:'insights',more:'more'}[b.dataset.ptab];if(location.hash!=='#dashboard'){S.mode='pro';location.hash='#dashboard';return}shellFor('dashboard');pane();return}if(e.target.closest('a'))buzz()});
document.getElementById('appbar').addEventListener('click',e=>{if(e.target.closest('#goback'))goBack()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
app.addEventListener('submit',e=>{const f=e.target;if(f.id==='authf'){e.preventDefault();doAuth(document.getElementById('authgo'))}
  else if(f.id==='homesearch'){e.preventDefault();UI.q=document.getElementById('hq').value;location.hash='#explore'}
  else if(f.id==='exsearch'){e.preventDefault();cards();document.getElementById('q').blur()}
  else if(f.id==='composer'){e.preventDefault();sendChat()}});
app.addEventListener('click',async e=>{
  const t=e.target.closest('button');if(!t||t.disabled)return;const d=t.dataset,st=curStaff();
  try{
  if(d.retry!==undefined)route();
  else if(t.id==='getstarted'){LS.set('lineup.welcomed',1);buzz();document.body.classList.remove('nochrome');shellFor('home');home()}
  else if(d.hcat){UI.cat=d.hcat;location.hash='#explore'}
  else if(t.id==='homeloc'){UI.area=null;location.hash='#explore';setTimeout(()=>document.getElementById('near')?.click(),300)}
  else if(d.flt){UI.f=UI.f===d.flt?null:d.flt;document.querySelectorAll('[data-flt]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.flt===UI.f));cards()}
  else if(st&&d.svc){UI.bk[st].svc=d.svc;UI.bk[st].variant=null;UI.bk[st].time=null;bookPanel(st)}
  else if(st&&d.var!==undefined){UI.bk[st].variant=d.var;UI.bk[st].time=null;bookPanel(st)}
  else if(st&&d.booksvc){UI.bk[st].svc=d.booksvc;UI.bk[st].variant=null;UI.bk[st].time=null;bookPanel(st);openSheet()}
  else if(d.shopbook){const sv=UI.shop.svcs.find(x=>x.id===d.shopbook),who=sv.staff_id||UI.shop.staff[0]?.id;if(!who)return;UI.bk[who]={svc:sv.id,variant:null,day:null,time:null,done:null,mode:'guest',slots:{},open:1};location.hash='#b-'+who}
  else if(t.id==='msgpro'){if(!S.session){location.hash='#signin';return}busy(t,true);const tid=await rpc('open_thread',{p_business:d.biz,p_staff:curStaff()});location.hash='#t-'+tid}
  else if(t.id==='shareshop'){const b=UI.shop.b,url=shopLink(b.slug);if(navigator.share)navigator.share({title:b.name,text:'Book '+b.name,url}).catch(()=>{});else{await navigator.clipboard.writeText(url);toast('Link copied.')}}
  else if(d.qlen!==undefined){UI.qf.length=UI.qf.length===d.qlen?'':d.qlen;document.querySelectorAll('[data-qlen]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.qlen===UI.qf.length))}
  else if(d.qsize!==undefined){UI.qf.size=UI.qf.size===d.qsize?'':d.qsize;document.querySelectorAll('[data-qsize]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.qsize===UI.qf.size))}
  else if(t.id==='qf-send')sendQuote(t);
  else if(d.qwho){UI.qv.who=d.qwho;document.querySelectorAll('[data-qwho]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.qwho===d.qwho));qSlots()}
  else if(d.qday){UI.qv.day=d.qday;document.querySelectorAll('[data-qday]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.qday===d.qday));qSlots()}
  else if(d.qtime){UI.qv.time=d.qtime;document.querySelectorAll('[data-qtime]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.qtime===d.qtime));const V=UI.qv;document.getElementById('qconfirm').innerHTML=`<div class="tot" style="margin-top:14px"><span>${esc(V.Q.service_hint)}, ${esc(when(V.time))}</span><b>${money(V.Q.price_jmd)}</b></div><button class="pri wide" id="qbook">Book at ${money(V.Q.price_jmd)}</button><p class="err" id="qerr" role="alert"></p>`}
  else if(t.id==='qbook'){busy(t,true);try{await rpc('book_quote',{p_request:UI.qv.Q.id,p_staff:UI.qv.who,p_starts_at:UI.qv.time});buzz([10,40,10]);toast('Booked at your locked price.');location.hash='#bookings'}catch(x){document.getElementById('qerr').textContent=x.message;busy(t,false);if(/taken/.test(x.message))qSlots()}}
  else if(t.id==='qwithdraw'){if(await confirmDialog('Withdraw this request?','The shop won\'t send a price.','Withdraw',true)){await rpc('withdraw_quote',{p_request:d.id});toast('Request withdrawn.');location.hash='#inbox'}}
  else if(d.late!==undefined){const n=+d.late;busy(t,true);const c=await rpc('set_running_late',{p_staff:chair(),p_min:n});const s2=S.staff.find(x=>x.id===chair());s2.running_late_min=n;s2.running_late_at=n?new Date().toISOString():null;toast(n?(c?`Told ${c} client${c>1?'s':''} you're running ${n} min behind.`:`Set to ${n} min behind. No one booked in the next 4 hours.`):'Back on time.');pane()}
  else if(d.start){busy(t,true);const late=await rpc('start_service',{p_id:d.start});toast(late>15?`Started ${late} min late. The client gets your On-Time Promise credit.`:'Started. On time.');pane()}
  else if(d.credit){busy(t,true);const amt=await rpc('apply_credit',{p_appt:d.appt,p_credit:d.credit});toast(money(amt)+' credit taken off.');pane()}
  else if(d.rebook){busy(t,true);try{const at=await rpc('pro_rebook',{p_appt:d.rebook,p_weeks:+d.w});toast('Rebooked for '+when(at)+'.');buzz();pane()}catch(x){toast(x.message);busy(t,false)}}
  else if(d.ptab2){UI.tab=d.ptab2;shellFor('dashboard');pane()}
  else if(d.sendq){const id=d.sendq,price=+(document.getElementById('qp-'+id).value.replace(/\D/g,'')||0);if(!price){toast('Add a price first.');return}busy(t,true);try{await rpc('send_quote',{p_request:id,p_price:price,p_duration:+document.getElementById('qd-'+id).value,p_note:document.getElementById('qn-'+id).value||null,p_valid_days:7});toast('Quote sent. They can book at that price for 7 days.');pane()}catch(x){toast(x.message);busy(t,false)}}
  else if(d.declq){const why=prompt('Short reply to the client (optional)','Sorry, we can\'t take this one right now.');if(why===null)return;await rpc('decline_quote',{p_request:d.declq,p_note:why});toast('Reply sent.');pane()}
  else if(d.editsvc!==undefined)svcEditor(d.editsvc);
  else if(d.bcat){const on=t.getAttribute('aria-pressed')!=='true';t.setAttribute('aria-pressed',on)}
  else if(t.id==='askverify'){busy(t,true);try{await rpc('request_verification',{p_business:S.shop.id,p_note:document.getElementById('vr-note').value||null});toast('Request sent. We\'ll be in touch within 2 days.');pane()}catch(x){toast(x.message);busy(t,false)}}
  else if(t.id==='toclient'){S.mode='client'}
  else if(t.id==='goback')goBack();
  else if(t.id==='openbook')openSheet();
  else if(d.closesheet!==undefined)closeSheet();
  else if(t.id==='doinstall'&&deferredInstall){deferredInstall.prompt();const r=await deferredInstall.userChoice;track('install_prompt',null,{outcome:r.outcome});deferredInstall=null}
  else if(t.id==='hideinstall'){LS.set('lineup.hideinstall',Date.now()+14*864e5);t.closest('.install').remove()}
  else if(d.cat!==undefined){UI.cat=d.cat||null;document.querySelectorAll('[data-cat]').forEach(x=>x.setAttribute('aria-pressed',(x.dataset.cat||null)===UI.cat));cards()}
  else if(d.area!==undefined){UI.area=d.area||null;if(UI.area&&UI.near){UI.near=null;explore();return}document.querySelectorAll('[data-area]').forEach(x=>x.setAttribute('aria-pressed',(x.dataset.area||null)===UI.area));cards()}
  else if(t.id==='near')nearMe(t);
  else if(st&&d.svc){UI.bk[st].svc=d.svc;UI.bk[st].time=null;bookPanel(st)}
  else if(st&&d.day){UI.bk[st].day=d.day;UI.bk[st].time=null;bookPanel(st)}
  else if(st&&d.time){const fresh=!UI.bk[st].time;UI.bk[st].time=d.time;document.querySelectorAll('[data-time]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.time===d.time));bookPanel(st,fresh)}
  else if(st&&d.mode){UI.bk[st].mode=d.mode;bookPanel(st)}
  else if(st&&d.go==='signin'){UI.authNext='#b-'+st;location.hash='#signin'}
  else if(st&&t.id==='confirm')confirmBooking(st,t);
  else if(st&&t.id==='again'){UI.bk[st].done=null;bookPanel(st)}
  else if(st&&t.id==='addcal')ics(UI.bk[st].done);
  else if(st&&t.id==='stopres'){UI.resched=null;location.hash='#bookings'}
  else if(st&&t.id==='fav'){const on=t.getAttribute('aria-pressed')!=='true';if(on)await q(sb.from('favourites').insert({profile_id:uid(),staff_id:st}));else await q(sb.from('favourites').delete().eq('profile_id',uid()).eq('staff_id',st));t.setAttribute('aria-pressed',on);t.innerHTML=on?I2.heartf:I2.heart;toast(on?'Saved. You\'ll hear when they have an open chair.':'Removed from saved.')}
  else if(st&&t.id==='sharebarber'){const P=UI.bk[st].P,url=location.origin+'/#b-'+st,txt='Book '+P.staff.display_name+' at '+P.business.name+': '+url;if(navigator.share)navigator.share({title:P.staff.display_name,text:txt,url}).catch(()=>{});else{await navigator.clipboard.writeText(url);toast('Link copied.')}}
  else if(d.report){const why=prompt('What\'s wrong? (e.g. fake reviews, wrong details)');if(why){if(!uid()){toast('Sign in to report a problem.');return}await q(sb.from('reports').insert({reporter_id:uid(),business_id:UI.bk[d.report].P.business.id,reason:why.slice(0,500)}));toast('Thanks. We\'ll take a look.')}}
  else if(t.id==='gcal')ics(UI.gb);
  else if(t.id==='gcancel'){if(await confirmDialog('Cancel this booking?','The shop will see that you cancelled.','Cancel booking',true)){busy(t,true);try{await rpc('cancel_guest_booking',{p_token:d.token});toast('Booking cancelled.');guestView(d.token)}catch(x){document.getElementById('gerr').textContent=x.message;busy(t,false)}}}
  else if(t.id==='forgot'){const em=document.getElementById('u-email').value.trim();if(!em){document.getElementById('uerr').textContent='Enter your email first.';return}await sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+'/#reset'});toast('If that email has an account, a reset link is on the way.')}
  else if(t.id==='signout'){await sb.auth.signOut();toast('Signed out.');location.hash='#home'}
  else if(d.cancel){if(await confirmDialog('Cancel this booking?','The barber will see that you cancelled.','Cancel booking',true)){busy(t,true);await rpc('cancel_my_appointment',{p_id:d.cancel});toast('Booking cancelled.');bookingsView()}}
  else if(d.move){const a=UI.home.upcoming.find(x=>x.id===d.move);UI.resched=a;UI.bk[a.staff_id]=null;delete UI.bk[a.staff_id];location.hash='#b-'+a.staff_id}
  else if(d.cal){ics(UI.home.upcoming.find(x=>x.id===d.cal))}
  else if(d.rate){const n=+d.n;t.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n<=n));const body=n<=3?prompt('Thanks. What could have been better? (optional)'):'';await rpc('rate_appointment',{p_id:d.rate,p_rating:n,p_body:body||null,p_photo:null});toast('Thanks for rating.');setTimeout(()=>{if(location.hash==='#bookings')bookingsView()},700)}
  else if(t.id==='saveme'){busy(t,true);await q(sb.from('profiles').update({full_name:document.getElementById('s-name').value.trim(),phone:document.getElementById('s-phone').value.replace(/\D/g,'')||null,home_area:document.getElementById('s-area').value||null}).eq('id',uid()));await loadMe();tabbar('account');busy(t,false,'Saved ✓');toast('Saved.')}
  else if(t.id==='export'){const data=await rpc('export_my_data');const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const l=document.createElement('a');l.href=u;l.download='my-lineup-data.json';l.click()}
  else if(t.id==='delacct'){if(await confirmDialog('Delete your account?','This removes your login and personal details for good. Upcoming bookings are cancelled. Shops keep anonymous totals only. This can\'t be undone.','Delete my account',true)){busy(t,true);await rpc('delete_my_account');await sb.auth.signOut();toast('Your account has been deleted.');location.hash='#home'}}
  else if(t.id==='sendreq'){const em=document.getElementById('d-email').value.trim();if(!/^\S+@\S+\.\S+$/.test(em)){document.getElementById('derr').textContent='Enter the email on the account.';return}busy(t,true);await rpc('request_deletion',{p_email:em,p_phone:document.getElementById('d-phone').value||null,p_note:document.getElementById('d-note').value||null});app.querySelector('.form').innerHTML='<p>Request received. We\'ll delete the account within 30 days and email you when it\'s done.</p>'}
  /* set-up */
  else if(d.jcat){J.cat=d.jcat;J.services=PRESETS[J.cat].map(([n,p,du])=>({n,p,d:du}));document.querySelectorAll('[data-jcat]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.jcat===J.cat));preview()}
  else if(t.id==='jloc'){const m=document.getElementById('jlocmsg');if(!navigator.geolocation)return;busy(t,true);navigator.geolocation.getCurrentPosition(p=>{J.lat=p.coords.latitude;J.lng=p.coords.longitude;busy(t,false,'📍 Location saved');m.textContent='Customers nearby will see you first.'},()=>{busy(t,false,'📍 Use my location');m.textContent='No problem. Your area is enough.'},{timeout:10000})}
  else if(t.id==='jnext'){if(jcheck()){UI.jstep++;jbody()}}
  else if(t.id==='jback'){UI.jstep--;jbody()}
  else if(t.id==='addsv'){J.services.push({n:'',p:'',d:30});document.getElementById('svs').innerHTML=svRow(J.services)}
  else if(d.srm!==undefined){J.services.splice(+d.srm,1);document.getElementById('svs').innerHTML=svRow(J.services);preview()}
  else if(t.id==='publish')publish(t);
  /* suite */
  else if(d.tab){UI.tab=d.tab;shellFor('dashboard');pane()}
  else if(d.viewc!==undefined){UI.view=d.viewc;pane()}
  else if(d.dday){UI.dash=d.dday;pane()}
  else if(d.live){const s=S.staff.find(x=>x.id===chair());await q(sb.from('staff').update({live_status:d.live,accepts_walkins:d.live!=='closed'}).eq('id',s.id));s.live_status=d.live;document.querySelectorAll('[data-live]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.live===d.live));toast('Customers now see: '+t.textContent+'.')}
  else if(d.act)setAppt(d.id,d.act,d.pay,t);
  else if(t.id==='addappt')apptForm();
  else if(t.id==='na-save')saveAppt(t);
  else if(t.id==='addwalk')walkForm();
  else if(t.id==='w-save'){const name=document.getElementById('w-name').value.trim()||'Walk-in';busy(t,true);try{await rpc('pro_add_walkin',{p_business:S.shop.id,p_name:name,p_phone:document.getElementById('w-phone').value||null,p_staff:UI.view||null,p_service:document.getElementById('w-svc').value||null});toast(name+' added to the line.');pane()}catch(x){document.getElementById('w-err').textContent=x.message;busy(t,false)}}
  else if(d.qs){const e2=UI.todayQ.find(x=>x.id===d.q),sv=S.services.find(s=>s.id===e2?.service_id);busy(t,true);await rpc('queue_update',{p_entry:d.q,p_status:d.qs,p_staff:UI.view||S.me?.id||null,p_paid_jmd:d.qs==='done'?(sv?.price_jmd??null):null,p_method:'cash'});if(d.qs==='done')toast('Done.'+(sv?' '+money(sv.price_jmd)+' cash logged.':''));pane()}
  else if(t.id==='addev'){UI.ev.push({n:'',p:'',d:30,a:true});document.getElementById('evs').innerHTML=evRows();const ins=document.querySelectorAll('[data-en]');ins[ins.length-1]?.focus()}
  else if(d.erm!==undefined){UI.ev.splice(+d.erm,1);document.getElementById('evs').innerHTML=evRows()}
  else if(t.id==='saveev')saveServices(t);
  else if(d.wkcopy!==undefined){const src=UI.wk[d.wkcopy];Object.keys(UI.wk).forEach(k=>{if(UI.wk[k].on)UI.wk[k]={...src}});document.getElementById('wk').innerHTML=wkRows();toast('Copied to all working days. Save to keep it.')}
  else if(t.id==='savewk')saveWeek(t);
  else if(t.id==='addoff'){const dt=document.getElementById('o-date').value,kind=document.getElementById('o-kind').value;if(!dt){toast('Pick a date first.');return}
    const s0=kind==='day'?iso(dt,'00:00'):iso(dt,document.getElementById('o-from').value),e0=kind==='day'?new Date(new Date(iso(dt,'00:00')).getTime()+864e5).toISOString():iso(dt,document.getElementById('o-to').value);
    if(new Date(e0)<=new Date(s0)){toast('The end time must be after the start.');return}
    busy(t,true);await q(sb.from('time_off').insert({staff_id:chair(),starts_at:s0,ends_at:e0,reason:kind==='day'?'Day off':'Blocked'}));toast(dayLabel(dt)+' blocked.');pane()}
  else if(d.rmoff){await q(sb.from('time_off').delete().eq('id',d.rmoff));pane()}
  else if(t.id==='savestaff'){const s=S.staff.find(x=>x.id===chair()),patch={display_name:document.getElementById('p-dn').value.trim(),title:document.getElementById('p-title').value.trim()||null,bio:document.getElementById('p-bio').value.trim()||null};if(patch.display_name.length<2){toast('Add a name.');return}busy(t,true);await q(sb.from('staff').update(patch).eq('id',s.id));Object.assign(s,patch);busy(t,false,'Saved ✓');toast('Saved.')}
  else if(t.id==='saveshop'){const v=id=>document.getElementById(id).value,num=x=>x===''?null:+x,patch={name:v('b-name').trim(),phone:v('b-phone').replace(/\D/g,'')||null,area:v('b-area')||null,address:v('b-addr').trim()||null,bio:v('b-bio').trim()||null,cancel_window_hours:+v('b-cw'),require_confirm_after_noshows:num(v('b-rc')),block_after_noshows:num(v('b-bl')),category:v('b-cat'),categories:[...document.querySelectorAll('[data-bcat][aria-pressed=true]')].map(x=>x.dataset.bcat).filter(c=>c!==v('b-cat')),deposit_note:v('b-dep').trim()||null,ontime_promise:document.getElementById('b-promise').checked,promise_credit_jmd:+v('b-credit')};
    if(patch.name.length<2){document.getElementById('perr').textContent='Add the shop name.';return}busy(t,true);await q(sb.from('businesses').update(patch).eq('id',S.shop.id));Object.assign(S.shop,patch);busy(t,false,'Saved ✓');toast('Shop saved.')}
  else if(t.id==='bloc'){const m=document.getElementById('blocmsg');busy(t,true);navigator.geolocation.getCurrentPosition(async p=>{await q(sb.from('businesses').update({lat:p.coords.latitude,lng:p.coords.longitude}).eq('id',S.shop.id));S.shop.lat=p.coords.latitude;S.shop.lng=p.coords.longitude;busy(t,false,'📍 Location saved');m.textContent='Near Me will use this spot.'},()=>{busy(t,false);m.textContent='Couldn\'t get your location. Check your browser\'s permission.'},{timeout:10000})}
  else if(d.rng){UI.rng=+d.rng;pane()}
  else if(['copyshop','copyshop2','copyshop3'].includes(t.id)){await navigator.clipboard.writeText(shopLink(S.shop.slug));toast('Booking link copied.')}
  else if(t.id==='copyref'){await navigator.clipboard.writeText(location.origin+'/?ref='+(UI.refcode||'')+'#join');toast('Invite link copied.')}
  else if(t.id==='nshare'){navigator.share({title:S.shop.name,text:'Book with '+S.shop.name+' in 3 taps',url:shopLink(S.shop.slug)}).catch(()=>{})}
  }catch(x){toast(x.message||'Something went wrong. Try again.');if(t.querySelector('.spin'))busy(t,false)}
});
app.addEventListener('input',e=>{
  const t=e.target,d=t.dataset;
  if(t.id==='q'){UI.q=t.value;clearTimeout(exT);exT=setTimeout(cards,250)}
  else if(d.j){J[d.j]=t.value;preview()}
  else if(d.sn!==undefined){J.services[+d.sn].n=t.value;preview()}
  else if(d.sp!==undefined){J.services[+d.sp].p=t.value.replace(/\D/g,'');preview()}
  else if(d.en!==undefined)UI.ev[+d.en].n=t.value;
  else if(d.ep!==undefined)UI.ev[+d.ep].p=t.value.replace(/\D/g,'');
});
app.addEventListener('change',async e=>{
  const t=e.target,d=t.dataset;
  try{
  if(t.id==='sort'){UI.sort=t.value;cards()}
  else if(d.sd!==undefined)J.services[+d.sd].d=+t.value;
  else if(d.ed!==undefined)UI.ev[+d.ed].d=+t.value;
  else if(d.ea!==undefined)UI.ev[+d.ea].a=t.checked;
  else if(d.wd!==undefined){const w=+d.wd;J.days=t.checked?[...J.days,w]:J.days.filter(x=>x!==w);preview()}
  else if(t.id==='j-mobile')J.mobile=t.checked;
  else if(d.wkon!==undefined){UI.wk[d.wkon].on=t.checked;document.getElementById('wk').innerHTML=wkRows()}
  else if(d.wks!==undefined)UI.wk[d.wks].s=t.value;
  else if(d.wke!==undefined)UI.wk[d.wke].e=t.value;
  else if(d.wkb!==undefined){UI.wk[d.wkb].b=t.checked;document.getElementById('wk').innerHTML=wkRows()}
  else if(d.wkbs!==undefined)UI.wk[d.wkbs].bs=t.value;
  else if(d.wkbe!==undefined)UI.wk[d.wkbe].be=t.value;
  else if(t.id==='o-kind'){const h=t.value==='hours';document.getElementById('o-from').style.display=document.getElementById('o-to').style.display=h?'':'none'}
  else if(t.id==='a-pause'){
    if(t.checked){await q(sb.from('time_off').insert({staff_id:chair(),starts_at:new Date().toISOString(),ends_at:new Date(Date.now()+365*864e5).toISOString(),reason:'Paused'}));toast('Online bookings paused.')}
    else{await q(sb.from('time_off').delete().eq('staff_id',chair()).eq('reason','Paused'));toast('Bookings are open again.')}
  }
  else if(t.id==='na-svc')naTimes();
  else if(t.id==='viewsel'){UI.view=t.value;pane()}
  else if(t.id==='shopsel'){UI.view=null;await loadShop(t.value);dash()}
  else if(t.id==='pphoto'&&t.files[0])await uploadPhoto(t.files[0]);
  else if(t.id==='qf-file'&&t.files[0]){const f=t.files[0],item={url:URL.createObjectURL(f),path:null};UI.qf.photos.push(item);qPhotos();try{item.path=await uploadPrivate(f)}catch(x){UI.qf.photos=UI.qf.photos.filter(p=>p!==item);qPhotos();toast(x.message)}}
  else if(t.id==='chatfile'&&t.files[0]){toast('Sending photo…');const p=await uploadPrivate(t.files[0]);await sendChat(p)}
  else if(d.pref){await q(sb.from('profiles').update({[d.pref]:t.checked}).eq('id',uid()));if(S.profile)S.profile[d.pref]=t.checked;toast(t.checked?'Turned on.':'Turned off.')}
  }catch(x){toast(x.message);if(t.type==='checkbox')t.checked=!t.checked}
});

/* ============ Start ============ */
window.addEventListener('hashchange',route);
let booted=false;
sb.auth.onAuthStateChange(async(ev,session)=>{
  const was=uid();S.session=session;
  if(ev==='PASSWORD_RECOVERY'){const np=prompt('Choose a new password (at least 6 characters)');if(np&&np.length>=6){const {error}=await sb.auth.updateUser({password:np});toast(error?nice(error.message):'Password updated.')}}
  if(!booted)return;
  if(was!==uid()){S.shop=null;S.shops=null;UI.view=null;await finishProfile();await loadMe();
    if(ev==='SIGNED_IN'&&UI.authNext){const n=UI.authNext;UI.authNext=null;location.hash=n;return}
    if(ev==='SIGNED_IN'&&/signin|signup/.test(location.hash))location.hash=S.shops?.length?'#dashboard':'#home';else route()}
});
(async()=>{
  const {data}=await sb.auth.getSession();S.session=data.session;
  if(S.session){await finishProfile();await loadMe()}
  booted=true;route();
})();
}

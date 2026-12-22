/* ============ MdSuite core ============ */
const BRAND = /*BRAND*/{"name":"MdSuite","tagline":"Bookings, forms and patient files for private clinics.","supportEmail":"","supportWhatsApp":""}/*END*/;
const CFG = { url:'https://isrtkfnbbbektxprhgjx.supabase.co', key:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzcnRrZm5iYmJla3R4cHJoZ2p4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4OTE5MjAsImV4cCI6MjExMzQ2NzkyMH0.0RkyCxI-a8-KIgqROuRJDGK72mOLayC8vuNB6da8SmY' };
const FROM_AUTH_LINK = /access_token|refresh_token|type=(magiclink|signup|recovery|email)|[?&]code=/.test(location.hash+location.search);
const sb = window.MOCK_SB || window.supabase.createClient(CFG.url, CFG.key, { auth:{ persistSession:true, detectSessionInUrl:true } });
const app = document.getElementById('app');
const S = { session:null, profile:null, clinics:[], clinic:null, role:null, providers:[], types:[], templates:[], hours:[], members:[] };
const UI = {};
const TZ = 'America/Jamaica';

/* ---------- small helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const LS = { get(k,d){ try{ const v=localStorage.getItem(k); return v==null?d:JSON.parse(v) }catch(e){ return d } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)) }catch(e){} } };
const money = n => 'J$' + Number(n||0).toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:2});
const initials = n => String(n||'?').trim().split(/\s+/).filter(w=>!/^dr\.?$/i.test(w)).slice(0,2).map(w=>w[0]).join('').toUpperCase() || '?';
const firstName = n => String(n||'').trim().split(/\s+/).filter(w=>!/^dr\.?$/i.test(w))[0] || '';
const fmt = (d,o) => new Intl.DateTimeFormat('en-JM',{timeZone:TZ,...o}).format(new Date(d));
const tl = d => fmt(d,{hour:'numeric',minute:'2-digit'});
const dl = d => fmt(d,{weekday:'short',day:'numeric',month:'short'});
const dlong = d => fmt(d,{weekday:'long',day:'numeric',month:'long'});
/* yyyy-mm-dd in Jamaica */
const ymd = d => { const p = new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(d)); return p; };
const today = () => ymd(Date.now());
const addDays = (s,n) => { const d = new Date(s+'T12:00:00-05:00'); d.setUTCDate(d.getUTCDate()+n); return ymd(d); };
const dow = s => new Date(s+'T12:00:00-05:00').getUTCDay();
const atJ = (dateStr, timeStr) => new Date(`${dateStr}T${timeStr}:00-05:00`).toISOString();
const dayStart = s => new Date(s+'T00:00:00-05:00').toISOString();
const age = dob => { if(!dob) return ''; const b=new Date(dob+'T12:00:00'), n=new Date(); let a=n.getFullYear()-b.getFullYear(); if(n<new Date(n.getFullYear(),b.getMonth(),b.getDate())) a--; return a; };
const dobFmt = d => d ? new Date(d+'T12:00:00').toLocaleDateString('en-JM',{day:'numeric',month:'short',year:'numeric'}) : '';
const waNum = p => { let d=String(p||'').replace(/\D/g,''); if(d.length===7) d='1876'+d; else if(d.length===10&&d.startsWith('876')) d='1'+d; return d; };
const nice = m => {
  m = String(m||'Something went wrong. Try again.');
  if(/JWT|token is expired/i.test(m)) return 'Your session ended. Please sign in again.';
  if(/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'No connection. Check your internet and try again.';
  if(/Invalid login credentials/i.test(m)) return 'That email or password is not right.';
  if(/duplicate key/i.test(m)) return 'That already exists.';
  return m.replace(/^.*?ERROR:\s*/,'');
};
async function q(p){ const { data, error } = await p; if(error){ if(/MFA_REQUIRED/.test(error.message)){ mfaPrompt(); throw new Error('Enter your 2-step code to continue.'); } throw new Error(nice(error.message)); } return data; }
const rpc = (n,a) => q(sb.rpc(n,a||{}));
function toast(m){ $$('.toast').forEach(t=>t.remove()); const t=document.createElement('div'); t.className='toast'; t.textContent=m; document.body.appendChild(t); setTimeout(()=>t.remove(),3200); }
function busy(b,on){ if(!b) return; if(on){ b.dataset.t=b.innerHTML; b.disabled=true; b.innerHTML='Please wait'; } else { b.disabled=false; if(b.dataset.t) b.innerHTML=b.dataset.t; } }
const spin = () => '<div class="spin" role="status" aria-label="Loading"></div>';

/* ---------- icons ---------- */
const P = {
  home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/>',
  cal:'<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17.5" cy="8.5" r="2.5"/><path d="M17 14.5c2.4.2 4 1.8 4.5 4.5"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  back:'<path d="M15 5l-7 7 7 7"/>',
  chev:'<path d="M9 5l7 7-7 7"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin:'<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  form:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  shield:'<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 7 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 1.3 14H1a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 2.6 7a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 7 2.6 1.6 1.6 0 0 0 8 1.1V1a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V7a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z" transform="scale(.83) translate(2.4 2.4)"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  log:'<path d="M12 8v4l3 2"/><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3 4v4h4"/>',
  qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  inbox:'<path d="M3 13.5h5l1.5 2.5h5l1.5-2.5h5"/><path d="M5.5 5h13l2.5 8.5V19H3v-5.5z"/>',
  send:'<path d="M4 12 20 4l-5 16-3.5-6.5z"/><path d="m11.5 13.5 3.5-3.5"/>',
  wa:'<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 .8a4 4 0 0 1-1.7-1.7l.8-1-1-2z"/>',
  door:'<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h8"/><path d="M14 3l5 2v14l-5 2z"/><path d="M11 12h.01"/>',
  baby:'<circle cx="12" cy="8" r="4"/><path d="M5 21c.8-4 3.6-6 7-6s6.2 2 7 6"/>',
  alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  print:'<path d="M7 8V3h10v5"/><rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 14h10v7H7z"/>',
  download:'<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3"/>',
  logout:'<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  merge:'<path d="M6 3v6a6 6 0 0 0 6 6h6"/><path d="m15 12 3 3-3 3"/><path d="M6 21v-6"/>',
  steth:'<path d="M6 3v6a5 5 0 0 0 10 0V3"/><path d="M11 14v2a5 5 0 0 0 10 0v-2"/><circle cx="21" cy="12" r="2" transform="translate(-0 0)"/>',
  heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
};
const I = (n, cls='') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n]||''}</svg>`;
const MARKP = /*MARKP*/[]/*END*/;
const MARK = (cls='') => `<svg class="mark ${cls}" viewBox="4 3 388 171" aria-hidden="true" focusable="false"><path class="m1" d="${MARKP[0]}"/><path class="m2" d="${MARKP[1]}"/><path class="m3" d="${MARKP[2]}"/></svg>`;
const WORDMARK = `<span class="wm"><b>Md</b>Suite</span>`;
const BRANDMARK = `${MARK()}<span class="sr">${'MdSuite'}</span>`;        // icon only (compact bars)
const LOCKUP = `${MARK()}${WORDMARK}`;                                   // icon + wordmark
const PULSE = `<svg class="pulse" viewBox="0 0 400 120" aria-hidden="true"><path pathLength="1" d="M4 74 H128 L146 74 L160 40 L178 104 L198 18 L216 88 L230 74 H300"/><circle class="dot" cx="306" cy="74" r="9"/></svg>`;
const acctBtn = () => S.session ? `<a class="iconbtn on" href="#me" aria-label="My account, signed in">${esc((S.session.user.email||'?')[0].toUpperCase())}</a>` : `<a class="btn sm" href="#login">Sign in</a>`;

/* ---------- sheets ---------- */
function sheet(html, opts={}){
  closeSheet();
  const s = document.createElement('div'); s.className='scrim'; s.id='scrim';
  s.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
  s.addEventListener('click', e => { if(e.target===s && !opts.sticky) closeSheet(); });
  document.body.appendChild(s);
  const f = s.querySelector('input,select,textarea'); if(f && !opts.nofocus && window.innerWidth>700) setTimeout(()=>f.focus(),60);
  return s.querySelector('.sheet');
}
function closeSheet(){ const s=$('#scrim'); if(s) s.remove(); }
const sheetHead = t => `<div class="sheet-h"><h2>${t}</h2><button class="iconbtn" data-close aria-label="Close">${I('x')}</button></div>`;
document.addEventListener('click', e => { if(e.target.closest('[data-close]')) closeSheet(); });
document.addEventListener('keydown', e => { if(e.key==='Escape') closeSheet(); });

/* ---------- low-end phones: no blur ---------- */
if((navigator.deviceMemory && navigator.deviceMemory<=3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency<=4 && /Android/i.test(navigator.userAgent))) document.body.classList.add('lowend');

/* ---------- footer + legal ---------- */
const FOOT = () => `<div class="foot"><a class="foot-brand" href="#" aria-label="MdSuite home">${MARK()}${WORDMARK}</a><a href="#privacy">Privacy</a>·<a href="#terms">Terms</a>${BRAND.supportEmail?`·<a href="mailto:${esc(BRAND.supportEmail)}">Contact</a>`:''}<div style="margin-top:6px">© ${new Date().getFullYear()} ${esc(BRAND.name)} · Made in Jamaica</div></div>`;
function legal(kind){
  const N = esc(BRAND.name);
  const privacy = `<h1>Privacy notice</h1><p class="note">Last updated ${dobFmt(today())}</p>
  <h3>Who we are</h3><p>${N} provides online booking, digital forms and patient files for private clinics in Jamaica. For the records a clinic keeps about you, the clinic is the data controller and ${N} processes the data on the clinic's behalf. For your own ${N} account, ${N} is the data controller. We follow the Data Protection Act, 2020.</p>
  <h3>What we collect</h3><ul><li>Your name, date of birth, phone number and email.</li><li>Details you enter on a clinic's form, which can include health information such as allergies, medications and the reason for your visit.</li><li>Your bookings, visit history and receipts.</li><li>A record of which clinic staff opened your file and when.</li></ul>
  <h3>How we use it</h3><p>Only to book your visits, send you confirmations, reminders and receipts, and give the clinic you chose the information it needs to care for you. We never sell your data, never use it for advertising, and never share it with a clinic you did not book with.</p>
  <h3>Who can see it</h3><p>Only staff at the clinic you booked with. Receptionists see your contact details and bookings. Only doctors and clinic managers see the answers on your health forms. Every time someone opens your file, it is recorded.</p>
  <h3>Where it is stored</h3><p>Your data is stored with Supabase on secure servers in the United States, encrypted in storage and in transit. Emails are sent through our email provider.</p><h3>Messages</h3><p>If you message a clinic on WhatsApp or reply to its emails, your messages are kept with your file so the clinic's team can see them. WhatsApp messages also pass through WhatsApp, which is run by Meta, under WhatsApp's own privacy policy. Please avoid sending sensitive results by WhatsApp unless you are comfortable doing so.</p>
  <h3>How long we keep it</h3><p>Clinics keep medical records for the period the law and good practice require. If you delete your ${N} account, your profile is removed, but records already given to a clinic stay with that clinic.</p>
  <h3>Your rights</h3><ul><li>Ask a clinic for a copy of your file, or to correct it.</li><li>See which clinics hold your details, and delete your ${N} account, from My visits.</li><li>Withdraw consent to offers and updates at any time.</li><li>Complain to the Office of the Information Commissioner.</li></ul>
  ${BRAND.supportEmail?`<h3>Contact</h3><p>Email <a href="mailto:${esc(BRAND.supportEmail)}">${esc(BRAND.supportEmail)}</a>.</p>`:''}`;
  const terms = `<h1>Terms of use</h1><p class="note">Last updated ${dobFmt(today())}</p>
  <h3>The service</h3><p>${N} helps patients book visits and fill in forms, and helps clinics run their front desk. ${N} does not give medical advice. In an emergency, call 119 or go to the nearest hospital.</p>
  <h3>Patients</h3><ul><li>Give true and complete information on your forms. Your doctor relies on it.</li><li>Cancel or reschedule if you cannot make your visit.</li></ul>
  <h3>Clinics</h3><ul><li>Clinics are responsible for the care they give and the records they keep.</li><li>Clinics agree to our data processing terms, keep staff logins private, and remove staff who leave.</li><li>Subscriptions are billed monthly after the free trial.</li></ul>
  <h3>Changes</h3><p>We will tell you in the app before important changes to these terms.</p>`;
  app.innerHTML = `<div class="top"><button class="iconbtn" onclick="history.length>1?history.back():location.hash=''" aria-label="Back">${I('back')}</button><a class="brand" href="#">${LOCKUP}</a></div><div class="wrap legal">${kind==='terms'?terms:privacy}${FOOT()}</div>`;
}

/* ---------- avatars, constants ---------- */
const hue = s => { let h=0; for(const ch of String(s||'')) h=(h*31+ch.charCodeAt(0))>>>0; return 'g'+(h%6+1); };
const AV = (n, cls='') => `<span class="av ${hue(n)} ${cls}">${esc(initials(n))}</span>`;
const PARISHES = ['Kingston','St Andrew','St Catherine','Clarendon','Manchester','St Elizabeth','Westmoreland','Hanover','St James','Trelawny','St Ann','St Mary','Portland','St Thomas'];
const SPECIALTIES = ['General practice','Family medicine','Paediatrics','Obstetrics and gynaecology','Internal medicine','Dermatology','Cardiology','Psychiatry','Ear, nose and throat','Orthopaedics','Urology','Ophthalmology','Dentistry','Optometry','Physiotherapy','Other'];
const AREAS = ['Portmore','Spanish Town','Old Harbour','Linstead','Half Way Tree','New Kingston','Liguanea','Papine','Constant Spring','Cross Roads','Downtown Kingston','May Pen','Mandeville','Christiana','Santa Cruz','Black River','Junction','Savanna-la-Mar','Negril','Lucea','Montego Bay','Falmouth','St Ann\'s Bay','Ocho Rios','Browns Town','Port Maria','Annotto Bay','Port Antonio','Morant Bay'];
const ptTabs = cur => `<nav class="tabbar" aria-label="Main"><a href="#find" aria-label="Find a doctor" aria-current="${cur==='find'?'page':'false'}">${I('search')}</a><a class="cta" href="#find"><span class="orb">${I('plus')}</span>Book a doctor</a><a href="#me" aria-label="My visits" aria-current="${cur==='me'?'page':'false'}">${I('cal')}</a></nav>`;

/* ---------- landing ---------- */
function reveal(root, sel){
  const els=[...(root||document).querySelectorAll(sel)]; if(!els.length) return;
  if(document.body.classList.contains('lowend')||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }),{rootMargin:'0px 0px -8% 0px'});
  els.forEach((el,i)=>{ el.classList.add('rv'); el.style.transitionDelay=(i%3)*70+'ms'; io.observe(el); });
}
async function landing(){
  let meta={doctors:0,clinics:0}, docs=[];
  app.innerHTML = spin();
  try{ [meta, docs] = await Promise.all([rpc('directory_meta'), rpc('directory',{p_parish:null,p_specialty:null,p_q:null})]); }catch(e){}
  const faces = docs.slice(0,4).map(d=>AV(d.name)).join('');
  app.innerHTML = `<div class="top clear"><a class="brand" href="#">${LOCKUP}</a><span class="grow"></span><a class="toplink" href="#pricing">For clinics</a>${acctBtn()}</div>
  <div class="wrap wide" style="max-width:1080px">
    <div class="grid2" style="align-items:center;margin-top:6px">
      <div>
        <span class="chip glass">${I('pin')} Private doctors across Jamaica</span>
        <h1 class="disp" style="margin-top:18px">Your doctor,<br><b>booked</b> <span class="soft">in a minute.</span></h1>
        <p class="note" style="font-size:16.5px;margin-top:14px;max-width:440px">Find a doctor near you, pick a time, and fill in your forms on your phone. No calls, no clipboards.</p>
        <form class="searchbar" style="margin-top:20px" onsubmit="event.preventDefault();location.hash='#find?q='+encodeURIComponent(this.q.value)">${I('search')}<input name="q" placeholder="Search doctor, clinic, area or specialty" autocomplete="off" aria-label="Search"></form>
        <div class="row" style="margin-top:14px;flex-wrap:wrap"><a class="btn pri" href="#find">Find a doctor</a><a class="btn" href="#me">My visits</a></div>
      </div>
      <div class="orbart" style="min-height:320px">${PULSE}<div class="in" style="position:absolute;left:0;bottom:0">
        <div class="glass" style="border-radius:24px;padding:14px 16px;display:inline-flex;gap:12px;align-items:center">${faces?`<span class="stack-av">${faces}</span>`:''}<div><b style="font-size:20px;font-weight:600">${meta.doctors||0}</b> <span class="note">doctors</span><br><span class="note small">${meta.clinics||0} clinic${meta.clinics===1?'':'s'} on ${esc(BRAND.name)}</span></div></div></div></div>
    </div>
    <div class="bento" style="margin-top:22px">
      <a class="tilebig green span2" href="#find"><span class="arrow">${I('chev')}</span><span class="lb">For patients</span><div><div class="big">Find a doctor<br>near you</div><p class="s" style="margin-top:6px">By parish, area or specialty. Free to use.</p></div></a>
      <a class="tilebig dark span2" href="#pricing"><span class="arrow">${I('chev')}</span><span class="lb">For clinics</span><div><div class="big">Run your front desk<br>from one screen</div><p class="s" style="margin-top:6px">Bookings, forms, patient files and receipts. 7 days free. See plans and pricing.</p></div></a>
      <div class="tilebig"><span class="lb">Digital forms</span><div class="big" style="font-size:20px">Signed on your phone</div></div>
      <div class="tilebig"><span class="lb">Reminders</span><div class="big" style="font-size:20px">Never miss a visit</div></div>
      <div class="tilebig"><span class="lb">Receipts</span><div class="big" style="font-size:20px">Emailed to you</div></div>
      <div class="tilebig"><span class="lb">Private</span><div class="big" style="font-size:20px">Only your doctor sees your answers</div></div>
    </div>
    <div class="sh"><h2>How it works</h2></div>
    <div class="steps3">${[['Find','Search doctors by area, specialty or name, and see who has times free today.'],['Book','Pick a time and fill in the clinic\'s form. It takes about two minutes.'],['Go','Get a reminder before your visit, and your receipt after.']].map(([t,s],i)=>`<div class="card row" style="align-items:flex-start;gap:14px"><span class="n">${i+1}</span><div><h3>${t}</h3><p class="note" style="margin-top:2px">${s}</p></div></div>`).join('')}</div>
    ${FOOT()}
  </div>`;
  reveal(app,'.tilebig, .steps3 > *');
}

/* ---------- sign in chooser ---------- */
function loginChooser(as){
  if(as==='clinic') return staffAuth('in');
  app.innerHTML = `<div class="top clear"><a class="iconbtn" href="#" aria-label="Back">${I('back')}</a><a class="brand" href="#">${LOCKUP}</a></div>
  <div class="wrap">
    <h1 class="disp" style="margin-top:14px;font-size:40px">Sign in<br><span class="soft">as a</span> <b>patient</b> <span class="soft">or</span> <b>clinic.</b></h1>
    <div style="display:grid;gap:12px;margin-top:24px">
      <a class="role tilebig green" href="#me" style="min-height:170px"><span class="arrow">${I('chev')}</span><span class="lb">Patient</span><div><div class="big">My visits and receipts</div><p class="s" style="margin-top:6px">Sign in with a code sent to your email. No password.</p></div></a>
      <a class="role tilebig dark" href="#login?as=clinic" style="min-height:170px"><span class="arrow">${I('chev')}</span><span class="lb">Clinic</span><div><div class="big">Doctors and front desk</div><p class="s" style="margin-top:6px">Email and password, with optional 2-step sign-in.</p></div></a>
    </div><p class="center note" style="margin-top:16px">New clinic? <a href="#pricing">See plans and start a 7-day free trial</a></p>${FOOT()}</div>`;
}

/* ---------- MFA ---------- */
async function mfaPrompt(){
  try{
    const { data } = await sb.auth.mfa.listFactors();
    const f = (data?.totp||[]).find(x=>x.status==='verified'); if(!f) return;
    const s = sheet(`${sheetHead('2-step code')}<p class="note">Open your authenticator app and enter the 6-digit code for ${esc(BRAND.name)}.</p><label for="mfa-c">Code</label><input id="mfa-c" inputmode="numeric" maxlength="6" autocomplete="one-time-code"><button class="btn pri wide" style="margin-top:16px" id="mfa-go">Continue</button>`,{sticky:true});
    s.querySelector('#mfa-go').onclick = async e => {
      const b=e.currentTarget; busy(b,true);
      try{ const ch = await q(sb.auth.mfa.challenge({factorId:f.id})); await q(sb.auth.mfa.verify({factorId:f.id,challengeId:ch.id,code:s.querySelector('#mfa-c').value.trim()})); closeSheet(); route(); }
      catch(x){ toast(x.message); busy(b,false); }
    };
  }catch(e){}
}

/* ---------- signed-in confirmation ---------- */
async function welcomePage(){
  if(!S.session){ location.hash='#login'; return; }
  const staff = S.clinics.length>0, em = S.session.user.email||'';
  app.innerHTML = `<div class="top clear"><a class="brand" href="#">${LOCKUP}</a></div>
  <div class="wrap welcome">
    <div class="okmark">${I('check')}</div>
    <h1 class="disp" style="margin-top:22px;font-size:42px">You're<br><b>signed in.</b></h1>
    <p class="note" style="font-size:16px;margin-top:10px">${esc(em)}${staff?` · ${esc(S.clinics[0].name)}`:''}</p>
    <div style="display:grid;gap:10px;margin-top:24px">${staff
      ? `<a class="btn pri wide" href="#app/today">Go to my clinic</a><a class="btn wide" href="#find">See the doctor directory</a>`
      : `<a class="btn pri wide" href="#me">My visits and details</a><a class="btn wide" href="#find">Find a doctor</a>`}
      <button class="btn ghost wide" data-signout>Not you? Sign out</button></div>
  </div>`;
}
document.addEventListener('click', async e => { if(e.target.closest('[data-signout]')){ await sb.auth.signOut(); location.hash='#login'; } });

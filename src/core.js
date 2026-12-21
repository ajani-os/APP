/* ============ Docket core ============ */
const BRAND = /*BRAND*/{"name":"Docket","tagline":"Bookings, forms and patient files for private clinics.","supportEmail":"","supportWhatsApp":""}/*END*/;
const CFG = { url:'https://isrtkfnbbbektxprhgjx.supabase.co', key:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlzcnRrZm5iYmJla3R4cHJoZ2p4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc4OTE5MjAsImV4cCI6MjExMzQ2NzkyMH0.0RkyCxI-a8-KIgqROuRJDGK72mOLayC8vuNB6da8SmY' };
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
const BRANDMARK = `<span class="mk">${I('check')}</span>`;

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
const FOOT = () => `<div class="foot"><a href="#privacy">Privacy</a>·<a href="#terms">Terms</a>${BRAND.supportEmail?`·<a href="mailto:${esc(BRAND.supportEmail)}">Contact</a>`:''}<div style="margin-top:6px">© ${new Date().getFullYear()} ${esc(BRAND.name)} · Made in Jamaica</div></div>`;
function legal(kind){
  const N = esc(BRAND.name);
  const privacy = `<h1>Privacy notice</h1><p class="note">Last updated ${dobFmt(today())}</p>
  <h3>Who we are</h3><p>${N} provides online booking, digital forms and patient files for private clinics in Jamaica. For the records a clinic keeps about you, the clinic is the data controller and ${N} processes the data on the clinic's behalf. For your own ${N} account, ${N} is the data controller. We follow the Data Protection Act, 2020.</p>
  <h3>What we collect</h3><ul><li>Your name, date of birth, phone number and email.</li><li>Details you enter on a clinic's form, which can include health information such as allergies, medications and the reason for your visit.</li><li>Your bookings, visit history and receipts.</li><li>A record of which clinic staff opened your file and when.</li></ul>
  <h3>How we use it</h3><p>Only to book your visits, send you confirmations, reminders and receipts, and give the clinic you chose the information it needs to care for you. We never sell your data, never use it for advertising, and never share it with a clinic you did not book with.</p>
  <h3>Who can see it</h3><p>Only staff at the clinic you booked with. Receptionists see your contact details and bookings. Only doctors and clinic managers see the answers on your health forms. Every time someone opens your file, it is recorded.</p>
  <h3>Where it is stored</h3><p>Your data is stored with Supabase on secure servers in the United States, encrypted in storage and in transit. Emails are sent through our email provider.</p>
  <h3>How long we keep it</h3><p>Clinics keep medical records for the period the law and good practice require. If you delete your ${N} account, your profile is removed, but records already given to a clinic stay with that clinic.</p>
  <h3>Your rights</h3><ul><li>Ask a clinic for a copy of your file, or to correct it.</li><li>See which clinics hold your details, and delete your ${N} account, from My visits.</li><li>Withdraw consent to offers and updates at any time.</li><li>Complain to the Office of the Information Commissioner.</li></ul>
  ${BRAND.supportEmail?`<h3>Contact</h3><p>Email <a href="mailto:${esc(BRAND.supportEmail)}">${esc(BRAND.supportEmail)}</a>.</p>`:''}`;
  const terms = `<h1>Terms of use</h1><p class="note">Last updated ${dobFmt(today())}</p>
  <h3>The service</h3><p>${N} helps patients book visits and fill in forms, and helps clinics run their front desk. ${N} does not give medical advice. In an emergency, call 119 or go to the nearest hospital.</p>
  <h3>Patients</h3><ul><li>Give true and complete information on your forms. Your doctor relies on it.</li><li>Cancel or reschedule if you cannot make your visit.</li></ul>
  <h3>Clinics</h3><ul><li>Clinics are responsible for the care they give and the records they keep.</li><li>Clinics agree to our data processing terms, keep staff logins private, and remove staff who leave.</li><li>Subscriptions are billed monthly after the free trial.</li></ul>
  <h3>Changes</h3><p>We will tell you in the app before important changes to these terms.</p>`;
  app.innerHTML = `<div class="top"><button class="iconbtn" onclick="history.length>1?history.back():location.hash=''" aria-label="Back">${I('back')}</button><a class="brand" href="#">${BRANDMARK}${N}</a></div><div class="wrap legal">${kind==='terms'?terms:privacy}${FOOT()}</div>`;
}

/* ---------- landing ---------- */
function landing(){
  const saved = LS.get('docket.visits',[]);
  app.innerHTML = `<div class="top"><a class="brand" href="#">${BRANDMARK}${esc(BRAND.name)}</a><span class="grow"></span><a class="btn sm" href="#app">Clinic sign in</a></div>
  <div class="wrap">
    <div style="margin:22px 0 24px"><span class="chip">For private clinics in Jamaica</span>
      <h1 style="font-size:36px;margin-top:14px">No more <span class="light">clipboards.</span><br>Patients book and <span class="light">fill forms</span> from their phone.</h1>
      <p class="note" style="font-size:16px;margin-top:12px">${esc(BRAND.tagline)} Every form lands in the right patient file, numbered and sorted.</p></div>
    <div class="row" style="flex-wrap:wrap"><a class="btn pri" href="#app">Set up my clinic</a><a class="btn" href="#me">My visits</a></div>
    <div class="grid2" style="margin-top:28px">
      ${[['cal','Online booking','Patients book from your link or QR poster. Reminders go out by email.'],['form','Digital intake forms','New patient, returning and child forms, signed on the phone.'],['folder','Patient files','One numbered file per patient, sorted automatically.'],['receipt','Receipts','Checkout in seconds. The patient gets an emailed receipt.']].map(([i,t,s])=>`<div class="card flat"><div class="tile">${I(i)}</div><h3 style="margin-top:12px">${t}</h3><p class="note" style="margin-top:4px">${s}</p></div>`).join('')}
    </div>
    ${saved.length?`<div class="banner green">${I('cal')}<div>You have visits saved on this phone. <a href="#me">See my visits</a></div></div>`:''}
    ${FOOT()}
  </div>`;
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

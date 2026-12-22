/* ============ Clinic workspace ============ */
const NAV = [['today','Today','home'],['calendar','Calendar','cal'],['patients','Patients','folder'],['dashboard','Dashboard','chart'],['more','More','more']];
const ROLE = {manager:'Manager',doctor:'Doctor',receptionist:'Receptionist'};
const STATUS = {booked:['Booked','blue'],arrived:['Waiting','amber'],with_doctor:['With doctor',''],done:['Done','grey'],no_show:['No-show','red'],cancelled:['Cancelled','red']};
const isMgr = () => S.role==='manager';
const isClin = () => S.role==='manager'||S.role==='doctor';

async function loadClinic(){
  S.clinics = await rpc('my_clinics');
  if(!S.clinics.length){ S.clinic=null; return; }
  const want = LS.get('docket.clinic',null);
  const c = S.clinics.find(x=>x.id===want) || S.clinics[0];
  const [cl, pr, ty, te, ho, me] = await Promise.all([
    q(sb.from('clinics').select('*').eq('id',c.id).single()),
    q(sb.from('providers').select('*').eq('clinic_id',c.id).order('sort').order('name')),
    q(sb.from('visit_types').select('*').eq('clinic_id',c.id).order('sort').order('name')),
    q(sb.from('templates').select('*').eq('clinic_id',c.id).order('created_at')),
    q(sb.from('hours').select('*').eq('clinic_id',c.id).order('weekday')),
    q(sb.from('members').select('*').eq('clinic_id',c.id).order('created_at'))]);
  Object.assign(S,{clinic:cl,role:c.role,myName:c.my_name,providers:pr,types:ty,templates:te,hours:ho,members:me});
  LS.set('docket.clinic',c.id);
  loadChannels();
}

function shell(tab, inner, opts={}){
  const c=S.clinic;
  const navBtn = ([k,l,i]) => `<button class="nav" data-go="${k}" aria-current="${tab===k?'page':'false'}">${I(i)}<span>${l}</span>${k==='inbox'?unreadBadge():''}</button>`;
  const side = `<aside class="side"><a class="brand" href="#app">${LOCKUP}</a>
    ${navBtn(['desk','Front desk','door'])}${[NAV[0],NAV[1],NAV[2],['inbox','Inbox','inbox'],NAV[3]].map(navBtn).join('')}${navBtn(['forms','Forms','form'])}${navBtn(['team','Team','users'])}${navBtn(['settings','Settings','settings'])}${isMgr()?navBtn(['activity','Access log','log']):''}
    <span class="grow"></span><div class="clinicbox"><div class="small" style="font-weight:700">${esc(c.name)}</div><div class="note small">${esc(S.myName)} · ${ROLE[S.role]}</div>
    ${S.clinics.length>1?`<button class="btn sm ghost" style="padding:0;margin-top:6px" data-go="switch">Switch clinic</button>`:''}</div></aside>`;
  const tb = ([k,l,i]) => `<button data-go="${k}" aria-current="${(tab===k||(k==='more'&&['forms','team','settings','activity','more','dashboard','calendar','plan'].includes(tab)))?'page':'false'}" aria-label="${l}">${I(i)}${k==='inbox'?unreadBadge():''}</button>`;
  const tabbar = `<nav class="tabbar staff" aria-label="Main">${tb(NAV[0])}${tb(['inbox','Inbox','inbox'])}<button class="cta" data-new="book"><span class="orb">${I('plus')}</span>Book</button>${tb(NAV[2])}${tb(NAV[4])}</nav>`;
  app.innerHTML = `<div class="ws">${side}<main class="main">${opts.top||''}<div class="wrap">${trialBar()}${inner}</div></main></div>${tabbar}`;
}
const pageTop = (title, right='') => `<div class="top ws-top" style="background:transparent"><div class="grow"><h1 class="disp" style="font-size:34px">${title}</h1></div>${right}</div>`;

/* ---------- auth ---------- */
function staffAuth(mode='in'){
  app.innerHTML = `<div class="top clear"><a class="iconbtn" href="#login" aria-label="Back">${I('back')}</a><a class="brand" href="#">${LOCKUP}</a></div>
  <div class="wrap" style="max-width:460px"><div class="orbart sm" style="min-height:120px;margin-bottom:6px">${PULSE}</div>
    <h1 class="disp" style="margin-top:20px;font-size:40px">${mode==='up'?'Create your<br><b>clinic account</b>':'Clinic<br><b>sign in</b>'}</h1>
    <p class="note" style="margin-top:6px">${mode==='up'?'For doctors, clinic managers and reception staff.':'Welcome back.'}</p>${mode==='up'?`<a class="trialpill" href="#pricing">${I('clock')} 7-day free trial · ${esc((PLANS_FALLBACK.find(p=>p.tier===(LS.get('mds.tier')||'clinic'))||PLANS_FALLBACK[1]).name)} plan <span>Change</span></a>`:''}
    <label for="a-e">Email</label><input id="a-e" type="email" autocomplete="email">
    <label for="a-p">Password</label><input id="a-p" type="password" autocomplete="${mode==='up'?'new-password':'current-password'}" placeholder="${mode==='up'?'At least 10 characters':''}">
    <button class="btn pri wide" style="margin-top:18px" data-auth="${mode}">${mode==='up'?'Create account':'Sign in'}</button>
    <p class="center note" style="margin-top:16px">${mode==='up'?'Already have an account? <a href="#" data-auth="toin">Sign in</a>':'New here? <a href="#" data-auth="toup">Create an account</a>'}</p>
    ${mode==='in'?'<p class="center note"><a href="#" data-auth="reset">Forgot password?</a></p>':''}
    ${FOOT()}</div>`;
}
document.addEventListener('click', async e => {
  const t=e.target.closest('[data-auth]'); if(!t) return; e.preventDefault(); const a=t.dataset.auth;
  if(a==='toin') return staffAuth('in'); if(a==='toup') return staffAuth('up');
  const em=$('#a-e')?.value.trim(), pw=$('#a-p')?.value||'';
  if(a==='reset'){ if(!em) return toast('Enter your email first.'); try{ await q(sb.auth.resetPasswordForEmail(em,{redirectTo:location.origin+'/#app'})); toast('Check your email for a reset link.'); }catch(x){ toast(x.message); } return; }
  if(!/^\S+@\S+\.\S+$/.test(em)) return toast('Enter your email.');
  if(a==='up' && pw.length<10) return toast('Use at least 10 characters for your password.');
  busy(t,true);
  try{
    if(a==='up'){ const r=await q(sb.auth.signUp({email:em,password:pw,options:{emailRedirectTo:location.origin+'/#welcome'}})); if(!r.session){ busy(t,false); sheet(`${sheetHead('Confirm your email')}<p class="note">We sent a link to ${esc(em)}. Tap it to finish creating your account, then sign in.</p><button class="btn pri wide" style="margin-top:16px" data-close>OK</button>`); return; } }
    else await q(sb.auth.signInWithPassword({email:em,password:pw}));
    const { data } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if(data && data.nextLevel==='aal2' && data.currentLevel!=='aal2'){ busy(t,false); return mfaPrompt(); }
    S.session=(await sb.auth.getSession()).data.session; S.clinics=await rpc('my_clinics').catch(()=>[]); S.clinic=null; UI.signedIn=1; location.hash='#welcome';
  }catch(x){ toast(x.message); busy(t,false); }
});

/* ---------- onboarding ---------- */
function onboarding(){
  app.innerHTML = `<div class="top"><a class="brand" href="#">${LOCKUP}</a><span class="grow"></span><button class="btn sm" data-ob="out">Sign out</button></div>
  <div class="wrap">
    <h1 class="disp" style="margin-top:14px;font-size:40px">Set up your<br><b>clinic</b></h1><p class="note" style="margin-top:6px">Takes about two minutes. You can change everything later in Settings.</p>
    <div class="card" style="margin-top:18px">
      <label for="o-n" style="margin-top:0">Clinic name</label><input id="o-n" placeholder="Portmore Family Medical">
      <div class="grid2"><div><label for="o-me">Your name</label><input id="o-me" placeholder="Dr Andrea Brown" autocomplete="name"></div>
      <div><label for="o-t">Your title</label><input id="o-t" placeholder="General practitioner"></div></div>
      <label class="check" style="margin-top:12px"><input type="checkbox" id="o-doc" checked><span>I see patients at this clinic. <span class="note">Untick if you only manage the clinic.</span></span></label>
      <div class="grid2"><div><label for="o-p">Clinic phone</label><input id="o-p" type="tel" placeholder="876 555 0100"></div><div><label for="o-e">Clinic email</label><input id="o-e" type="email"></div></div>
      <label for="o-a">Address</label><input id="o-a" placeholder="Shop 12, Portmore Mall">
      <div class="grid2"><div><label for="o-pa">Parish</label><select id="o-pa">${PARISHES.map(p=>`<option>${p}</option>`).join('')}</select></div>
      <div><label for="o-ar">Area or town</label><input id="o-ar" list="areas" placeholder="Portmore"><datalist id="areas">${AREAS.map(a=>`<option value="${esc(a)}">`).join('')}</datalist></div></div>
      <label for="o-sp">Your specialty</label><select id="o-sp">${SPECIALTIES.map(p=>`<option>${p}</option>`).join('')}</select>
      <div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="btn sm" type="button" data-ob="geo">${I('pin')} Pin my clinic on the map</button><span class="note small" id="o-geo">Do this while you are at the clinic.</span></div>
      <label for="o-tier">Plan for your free trial</label><select id="o-tier">${PLANS_FALLBACK.map(p=>`<option value="${p.tier}" ${(LS.get('mds.tier')||'clinic')===p.tier?'selected':''}>${p.name} · ${jmd(p.monthly_jmd)} a month after the trial</option>`).join('')}</select>
      <p class="note small" style="margin-top:6px">7 days free, no card needed. <a href="#pricing" target="_blank">Compare plans</a></p>
      <label class="check" style="margin-top:14px"><input type="checkbox" id="o-dpa"><span>I agree to the <a href="#terms" target="_blank">terms</a> and the data processing terms: ${esc(BRAND.name)} stores patient data for my clinic, and my clinic remains responsible for its patient records.</span></label>
      <button class="btn pri wide" style="margin-top:18px" data-ob="create">Create my clinic</button>
    </div>
    <div class="card flat" style="margin-top:14px"><h3>Joining a clinic?</h3><p class="note" style="margin-top:4px">Ask your clinic manager for an invite code.</p>
      <div class="grid2"><div><label for="j-c">Invite code</label><input id="j-c" placeholder="6 letters" style="text-transform:uppercase"></div><div><label for="j-n">Your name</label><input id="j-n" autocomplete="name"></div></div>
      <button class="btn wide" style="margin-top:14px" data-ob="join">Join clinic</button></div>
  </div>`;
}
document.addEventListener('click', async e => {
  const t=e.target.closest('[data-ob]'); if(!t) return; const a=t.dataset.ob;
  if(a==='out'){ await sb.auth.signOut(); location.hash='#'; return; }
  if(a==='geo'){ getGeo(p=>{ UI.geo=p; $('#o-geo').textContent='Pinned. Patients will see you on the map.'; }); return; }
  if(a==='create'){
    if(!$('#o-dpa').checked) return toast('Please agree to the terms first.');
    busy(t,true);
    try{ const id=await rpc('create_clinic',{p:{tier:$('#o-tier').value,name:$('#o-n').value,my_name:$('#o-me').value,title:$('#o-t').value,i_am_doctor:$('#o-doc').checked,phone:$('#o-p').value,email:$('#o-e').value,address:$('#o-a').value,parish:$('#o-pa').value,area:$('#o-ar').value,specialty:$('#o-sp').value,lat:UI.geo?.lat??'',lng:UI.geo?.lng??''}});
      LS.set('docket.clinic',id); await loadClinic(); location.hash='#app/today'; route(); setTimeout(welcomeSheet,300);
    }catch(x){ toast(x.message); busy(t,false); }
  }
  if(a==='join'){ busy(t,true); try{ const id=await rpc('accept_invite',{p_code:$('#j-c').value,p_name:$('#j-n').value}); LS.set('docket.clinic',id); await loadClinic(); location.hash='#app/today'; route(); toast('Welcome to the team.'); }catch(x){ toast(x.message); busy(t,false); } }
});
function welcomeSheet(){
  sheet(`${sheetHead('Your clinic is ready')}<p class="note">We added standard forms, three visit types and your opening hours. Check them before you share your link.</p>
  <div class="list" style="margin-top:14px">
   <a class="li" href="#app/settings" data-close><span class="tile">${I('clock')}</span><div class="grow"><div class="t">Check hours and prices</div><div class="s">Settings</div></div>${I('chev')}</a>
   <a class="li" href="#app/forms" data-close><span class="tile">${I('form')}</span><div class="grow"><div class="t">Review your forms</div><div class="s">New patient, returning and child</div></div>${I('chev')}</a>
   <a class="li" href="#app/settings/link" data-close><span class="tile">${I('qr')}</span><div class="grow"><div class="t">Get your booking link and QR poster</div><div class="s">Share it with patients</div></div>${I('chev')}</a>
  </div>`);
}

/* ---------- Today ---------- */
async function pToday(){
  const d=today();
  shell('today', spin());
  const rows = await q(sb.from('appointments').select('*,file:files(id,full_name,file_no,phone,email,allergies,dob,staff_note),prov:providers(name)').eq('clinic_id',S.clinic.id).gte('starts_at',dayStart(d)).lt('starts_at',dayStart(addDays(d,1))).order('starts_at'));
  let pend=0; try{ pend = (await rpc('dashboard',{p_clinic:S.clinic.id,p_from:dayStart(d),p_to:dayStart(addDays(d,1))})).pending_forms; }catch(e){}
  UI.todayRows = rows;
  const tab = UI.ttab||'upcoming';
  const groups = { upcoming:rows.filter(r=>r.status==='booked'), waiting:rows.filter(r=>['arrived','with_doctor'].includes(r.status)), done:rows.filter(r=>['done','no_show','cancelled'].includes(r.status)) };
  const waiting = rows.filter(r=>r.status==='arrived');
  const hr=+fmt(Date.now(),{hour:'numeric',hour12:false}), greet=hr<12?'Good morning':hr<17?'Good afternoon':'Good evening';
  const left = groups.upcoming.filter(r=>new Date(r.ends_at)>new Date()), next = left[0], late = groups.upcoming.length-left.length;
  shell('today', `
    <div class="row between" style="margin-bottom:6px"><a class="mob-mark" href="#app" aria-label="MdSuite">${MARK()}</a><button class="btn sm pri hide-lg" data-go="desk">${I('door')} Front desk</button></div><div class="row between hello" style="align-items:flex-end"><div><p class="note">${dlong(Date.now())}</p><h1 class="disp" style="font-size:38px">${greet},<br><b>${esc(firstName(S.myName))}</b></h1></div><button class="btn pri" data-new="book" aria-label="New booking">${I('plus')}<span class="hide-sm">New booking</span></button></div>
    <div class="grid2">
      <div class="hero"><div class="row between"><span class="chip">${I('door')} Waiting room</span><span class="s small">${waiting.length} waiting</span></div>
        ${waiting.length?`<h2 style="margin-top:14px;color:#fff">${esc(waiting[0].file.full_name)}</h2><p class="s">${esc(waiting[0].visit_name)} · arrived ${tl(waiting[0].arrived_at||waiting[0].starts_at)}</p><div class="row" style="margin-top:14px"><button class="btn sm" data-file="${waiting[0].file.id}">Open file</button></div>`:`<h2 style="margin-top:14px;color:#fff">No one waiting</h2><p class="s">Mark patients arrived when they come in.</p>`}</div>
      <div class="card" style="border-radius:30px"><div class="row between"><span class="chip dark">${I('clock')} Next up</span><span class="note small">${left.length} still to come</span></div>
        ${next?`<h2 style="margin-top:14px">${esc(next.file.full_name)}</h2><p class="note">${tl(next.starts_at)} · ${esc(next.visit_name)}${S.providers.length>1?' · '+esc(next.prov.name):''}</p><div class="row" style="margin-top:14px"><button class="btn sm pri" data-st="arrived" data-id="${next.id}">Mark arrived</button><button class="btn sm" data-file="${next.file.id}">Open file</button></div>`:late?`<h2 style="margin-top:14px">${late} past their time</h2><p class="note">Mark them arrived, no-show or cancelled below.</p>`:`<h2 style="margin-top:14px">All clear</h2><p class="note">No more bookings today.</p>`}</div>
    </div>
    ${pend?`<button class="banner" style="width:100%;text-align:left" data-go="patients?f=forms">${I('form')}<div><b>${pend} form${pend===1?'':'s'} not yet reviewed.</b> ${isClin()?'Open the files to read and mark them reviewed.':'The doctor will review them.'}</div></button>`:''}
    <div class="sh"><h2>Today's schedule</h2></div><div class="seg" style="margin-bottom:12px">${[['upcoming','Upcoming'],['waiting','In clinic'],['done','Finished']].map(([k,l])=>`<button data-ttab="${k}" aria-pressed="${tab===k}">${l} ${groups[k].length}</button>`).join('')}</div>
    <div class="appts">${groups[tab].length?groups[tab].map(apptCard).join(''):`<div class="card flat empty"><div class="tile">${I('cal')}</div>${tab==='upcoming'?'Nothing left to come today.':tab==='waiting'?'No patients in the clinic right now.':'No finished visits yet today.'}</div>`}</div>
    <div class="row" style="margin-top:14px;flex-wrap:wrap"><button class="btn pri" data-go="desk">${I('door')} Front desk mode</button><button class="btn" data-new="walkin">${I('plus')} Add walk-in</button><button class="btn" data-go="calendar">${I('cal')} Full calendar</button></div>
  `);
}
function apptCard(a){
  const f=a.file||{}, st=STATUS[a.status];
  const acts = {
    booked:[['arrived','Mark arrived','pri'],['no_show','No-show',''],['cancelled','Cancel','']],
    arrived:[['with_doctor','Send in to doctor','pri']],
    with_doctor:[['checkout','Checkout','pri']],
  }[a.status]||[];
  const wa = f.phone && a.status==='booked' ? `https://wa.me/${waNum(f.phone)}?text=${encodeURIComponent(`Hi ${firstName(f.full_name)}, this is ${S.clinic.name}. Reminder of your ${a.visit_name} on ${dl(a.starts_at)} at ${tl(a.starts_at)}${S.providers.length>1?' with '+a.prov.name:''}. Reply YES to confirm or call us to change it.`)}` : '';
  return `<div class="appt s-${a.status}"><div class="tm">${tl(a.starts_at)}<small>${Math.round((new Date(a.ends_at)-new Date(a.starts_at))/6e4)} min</small></div>
   <div class="grow"><div class="row between" style="align-items:flex-start"><div><button class="nm" data-file="${f.id}" style="text-align:left">${esc(f.full_name)}</button><div class="sub">${esc(f.file_no)} · ${esc(a.visit_name)}${S.providers.length>1?' · '+esc(a.prov?.name||''):''}</div></div><span class="chip ${st[1]}">${st[0]}</span></div>
   ${a.reason?`<div class="sub" style="margin-top:4px">“${esc(a.reason.slice(0,90))}”</div>`:''}
   <div class="tags">${f.allergies && !/^\s*(none|no|n\/?a|nil)\s*$/i.test(f.allergies)?`<span class="chip red">${I('alert')} Allergy</span>`:''}${retChip(a)}${srcChip(a.source)}${depChip(a)}</div>${(a.staff_note||f.staff_note)?`<div class="qnote">${I('edit')} ${esc(a.staff_note||f.staff_note)}</div>`:''}
   ${acts.length||wa?`<div class="acts">${acts.map(([s,l,c])=>s==='checkout'?`<button class="btn sm ${c}" data-co="${a.id}">${I('receipt')} ${l}</button>`:`<button class="btn sm ${c}" data-st="${s}" data-id="${a.id}">${l}</button>`).join('')}${wa?`<a class="btn sm" target="_blank" rel="noopener" href="${wa}">${I('wa')} Remind</a>`:''}</div>`:''}
   </div></div>`;
}

/* ---------- calendar ---------- */
async function pCalendar(){
  UI.cday = UI.cday || today(); UI.cview = UI.cview || 'day'; UI.cprov = UI.cprov || '';
  const d=UI.cday, wk=UI.cview==='week';
  const from = wk ? addDays(d,-((dow(d)+6)%7)) : d, to = addDays(from, wk?7:1);
  shell('calendar', spin(), {top:pageTop('Calendar', `<button class="btn pri sm" data-new="book">${I('plus')} Book</button>`)});
  let qq = sb.from('appointments').select('*,file:files(id,full_name,file_no,phone,allergies),prov:providers(name)').eq('clinic_id',S.clinic.id).gte('starts_at',dayStart(from)).lt('starts_at',dayStart(to)).order('starts_at');
  if(UI.cprov) qq = qq.eq('provider_id',UI.cprov);
  const rows = await q(qq);
  const head = `<div class="row between" style="flex-wrap:wrap;gap:12px"><div class="seg"><button data-cview="day" aria-pressed="${!wk}">Day</button><button data-cview="week" aria-pressed="${wk}">Week</button></div>
    <div class="row"><button class="iconbtn" data-cnav="-1" aria-label="Previous">${I('back')}</button><button class="btn sm" data-cnav="0">Today</button><button class="iconbtn" data-cnav="1" aria-label="Next">${I('chev')}</button></div></div>
    <h2 style="margin:16px 0 4px">${wk?`${dl(from+'T12:00:00-05:00')} to ${dl(addDays(from,6)+'T12:00:00-05:00')}`:dlong(d+'T12:00:00-05:00')}</h2>
    ${S.providers.length>1?`<div class="pills" style="margin-top:10px"><button class="pill" data-cprov="" aria-pressed="${!UI.cprov}">All doctors</button>${S.providers.map(p=>`<button class="pill" data-cprov="${p.id}" aria-pressed="${UI.cprov===p.id}">${esc(p.name)}</button>`).join('')}</div>`:''}`;
  let body='';
  if(wk){
    body = `<div class="week" style="margin-top:14px">${[0,1,2,3,4,5,6].map(i=>{const dd=addDays(from,i), list=rows.filter(r=>ymd(r.starts_at)===dd); return `<div class="wd"><h4>${fmt(dd+'T12:00:00-05:00',{weekday:'short',day:'numeric'})} ${dd===today()?'<span class="chip" style="margin-left:4px">Today</span>':''}</h4>${list.map(r=>`<div class="mini s-${r.status}" data-file="${r.file.id}"><b>${tl(r.starts_at)}</b> ${esc(r.file.full_name)}</div>`).join('')||'<div class="note small">No bookings</div>'}</div>`}).join('')}</div>`;
  } else {
    const h = S.hours.find(x=>x.weekday===dow(d));
    const o = h&&!h.closed ? +h.opens.slice(0,2) : 8, c = h&&!h.closed ? Math.ceil(+h.closes.slice(0,2)+(+h.closes.slice(3,5)>0?1:0)) : 17;
    const hrs=[]; for(let x=Math.min(o,...rows.map(r=>+fmt(r.starts_at,{hour:'numeric',hour12:false}))); x<Math.max(c,...rows.map(r=>+fmt(r.starts_at,{hour:'numeric',hour12:false})+1)); x++) hrs.push(x);
    body = (h&&h.closed&&!rows.length) ? `<div class="card flat empty" style="margin-top:14px">The clinic is closed on this day.</div>` :
      `<div class="timeline" style="margin-top:14px">${hrs.map(x=>{const l=rows.filter(r=>+fmt(r.starts_at,{hour:'numeric',hour12:false})===x); return `<div class="hr ${l.length?'':'e'}">${(x%12)||12} ${x<12?'am':'pm'}</div><div class="slot ${l.length?'':'e'}">${l.map(apptCard).join('')}</div>`}).join('')}</div>`;
  }
  shell('calendar', head+body, {top:pageTop('Calendar', `<button class="btn pri sm" data-new="book">${I('plus')} Book</button>`)});
}

/* ---------- booking sheet (desk) ---------- */
async function bookSheet(mode, file, opts={}){
  const walk = mode==='walkin';
  UI.nb = {file:file||null, prov:opts.prov||(S.providers.length===1?S.providers[0].id:''), type:opts.type||S.types.find(t=>t.active)?.id||'', day:UI.cday||today(), time:'', source:walk?'walkin':(opts.source||'phone'), request:opts.request||null};
  const s = sheet(`${sheetHead(walk?'Add walk-in':'New booking')}
   <label>Patient</label><div id="nb-pt"></div>
   <div class="grid2"><div><label for="nb-prov">Doctor</label><select id="nb-prov">${S.providers.filter(p=>p.active).map(p=>`<option value="${p.id}" ${UI.nb.prov===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select></div>
   <div><label for="nb-type">Visit type</label><select id="nb-type">${S.types.filter(t=>t.active).map(t=>`<option value="${t.id}">${esc(t.name)} · ${money(t.price_jmd)}</option>`).join('')}</select></div></div>
   ${walk?'':`<div class="grid2"><div><label for="nb-day">Date</label><input id="nb-day" type="date" value="${UI.nb.day}"></div><div><label for="nb-time">Time</label><input id="nb-time" type="time" step="300"></div></div>
   <div id="nb-sug" style="margin-top:10px"></div>
   ${UI.nb.source==='request'?`<p class="note small" style="margin-top:10px">${I('inbox')} Booking request from the MdSuite directory</p>`:`<label>Booked by</label><div class="seg">${[['phone','Phone call'],['whatsapp','WhatsApp'],['desk','At the desk']].map(([k,l])=>`<button data-nbsrc="${k}" aria-pressed="${UI.nb.source===k}">${l}</button>`).join('')}</div>`}`}
   <label for="nb-r">Reason <span class="optl">(optional)</span></label><input id="nb-r">
   <button class="btn pri wide" style="margin-top:18px" id="nb-go">${walk?'Add to waiting room':'Book visit'}</button>`,{nofocus:true});
  if(!UI.nb.prov && S.providers[0]) UI.nb.prov=S.providers[0].id;
  const ptBox = s.querySelector('#nb-pt');
  const drawPt = () => {
    if(UI.nb.file){ ptBox.innerHTML = `<div class="summary">${AV(UI.nb.file.full_name)}<div class="grow"><b>${esc(UI.nb.file.full_name)}</b><div class="note small">${esc(UI.nb.file.file_no)}${UI.nb.file.phone?' · '+esc(UI.nb.file.phone):''}</div></div><button class="btn sm ghost" id="nb-clear">Change</button></div>`; s.querySelector('#nb-clear').onclick=()=>{UI.nb.file=null;drawPt();}; return; }
    ptBox.innerHTML = `<input id="nb-q" placeholder="Search name, phone or file number" autocomplete="off"><div id="nb-res"></div>
      <details style="margin-top:10px" ${opts.prefill?'open':''}><summary class="btn sm ghost" style="padding:0">New patient</summary>
       <div class="grid2"><div><label for="np-n">Full name</label><input id="np-n" value="${esc(opts.prefill?.full_name||'')}"></div><div><label for="np-d">Date of birth</label><input id="np-d" type="date" max="${today()}"></div>
       <div><label for="np-p">Phone</label><input id="np-p" type="tel" value="${esc(opts.prefill?.phone||'')}"></div><div><label for="np-e">Email <span class="optl">(for receipts)</span></label><input id="np-e" type="email" value="${esc(opts.prefill?.email||'')}"></div></div></details>`;
    let tm; s.querySelector('#nb-q').oninput = e => { clearTimeout(tm); const v=e.target.value.trim(); tm=setTimeout(async()=>{ const box=s.querySelector('#nb-res'); if(v.length<2){box.innerHTML='';return;} const r=await rpc('file_list',{p_clinic:S.clinic.id,p_q:v}).catch(()=>[]); box.innerHTML = r.length?`<div class="list" style="margin-top:8px">${r.slice(0,6).map(f=>`<button class="li" data-pick='${esc(JSON.stringify({id:f.id,full_name:f.full_name,file_no:f.file_no,phone:f.phone}))}'>${AV(f.full_name)}<div class="grow"><div class="t">${esc(f.full_name)}</div><div class="s">${esc(f.file_no)} · ${dobFmt(f.dob)}${f.phone?' · '+esc(f.phone):''}</div></div></button>`).join('')}</div>`:'<p class="note small" style="margin-top:8px">No match. Add them as a new patient below.</p>'; },250); };
  };
  drawPt();
  const sug = async () => { const box=s.querySelector('#nb-sug'); if(!box) return; UI.nb.prov=s.querySelector('#nb-prov').value; UI.nb.type=s.querySelector('#nb-type').value; UI.nb.day=s.querySelector('#nb-day').value;
    const sl = await rpc('free_slots',{p_slug:S.clinic.slug,p_provider:UI.nb.prov,p_type:UI.nb.type,p_day:UI.nb.day}).catch(()=>[]);
    box.innerHTML = sl.length?`<p class="note small" style="margin-bottom:8px">Free times</p><div class="times">${sl.slice(0,16).map(t=>`<button class="time" data-nbt="${fmt(t,{hour:'2-digit',minute:'2-digit',hour12:false})}">${tl(t)}</button>`).join('')}</div>`:'<p class="note small">No free online times that day. You can still type a time.</p>'; };
  if(!walk){ ['#nb-prov','#nb-type','#nb-day'].forEach(id=>s.querySelector(id).onchange=sug); sug(); }
  s.addEventListener('click', async e => {
    const t=e.target.closest('button'); if(!t) return;
    if(t.dataset.pick){ UI.nb.file=JSON.parse(t.dataset.pick); drawPt(); }
    if(t.dataset.nbt){ s.querySelector('#nb-time').value=t.dataset.nbt; s.querySelectorAll('[data-nbt]').forEach(b=>b.setAttribute('aria-pressed',b===t)); }
    if(t.dataset.nbsrc){ UI.nb.source=t.dataset.nbsrc; s.querySelectorAll('[data-nbsrc]').forEach(b=>b.setAttribute('aria-pressed',b===t)); }
    if(t.id==='nb-go'){
      const p = UI.nb.file?null:{full_name:s.querySelector('#np-n')?.value,dob:s.querySelector('#np-d')?.value,phone:s.querySelector('#np-p')?.value,email:s.querySelector('#np-e')?.value};
      if(!UI.nb.file && !(p.full_name||'').trim()) return toast('Pick a patient or add a new one.');
      let start=null; if(!walk){ const tm=s.querySelector('#nb-time').value; if(!tm) return toast('Pick a time.'); start=atJ(s.querySelector('#nb-day').value, tm); }
      busy(t,true);
      try{ const aid=await rpc('desk_booking',{p_clinic:S.clinic.id,p_provider:s.querySelector('#nb-prov').value,p_type:s.querySelector('#nb-type').value,p_start:start,p_patient:p||{},p_file:UI.nb.file?.id||null,p_source:UI.nb.source,p_reason:s.querySelector('#nb-r').value});
        if(UI.nb.request){ try{ await rpc('request_set',{p_id:UI.nb.request,p_status:'booked',p_appt:aid}); }catch(_){} }
        closeSheet(); toast(walk?'Checked in.':'Booked.'); if(location.hash==='#app/desk') pDesk(); else route();
      }catch(x){ toast(x.message); busy(t,false); }
    }
  });
}

/* ---------- checkout ---------- */
async function checkoutSheet(id){
  const a = (UI.todayRows||[]).find(r=>r.id===id) || await q(sb.from('appointments').select('*,file:files(id,full_name,file_no,email)').eq('id',id).single());
  UI.co = { items:[{name:a.visit_name,price:+a.price_jmd,qty:1}] };
  const s = sheet(`${sheetHead('Checkout')}<div class="summary">${AV(a.file.full_name)}<div class="grow"><b>${esc(a.file.full_name)}</b><div class="note small">${esc(a.file.file_no)} · ${esc(a.visit_name)}</div></div></div>
   <div id="co-items"></div><button class="btn sm ghost" style="padding:0;margin-top:8px" id="co-add">${I('plus')} Add a service</button>
   <div class="grid2"><div><label for="co-disc">Discount (J$)</label><input id="co-disc" inputmode="decimal" value="0"></div><div><label for="co-ins">Insurance covers (J$)</label><input id="co-ins" inputmode="decimal" value="0"></div></div>
   <div class="grid2"><div><label for="co-paid">Amount paid now (J$)</label><input id="co-paid" inputmode="decimal"></div><div><label for="co-m">Paid by</label><select id="co-m">${['Cash','Card','Bank transfer','Lynk','Insurance only','Not paid yet'].map(x=>`<option>${x}</option>`).join('')}</select></div></div>
   <label for="co-note">Note on receipt <span class="optl">(optional)</span></label><input id="co-note">
   <div class="card flat" style="margin-top:14px" id="co-sum"></div>
   <p class="note small" style="margin-top:10px">${a.file.email?`A receipt will be emailed to ${esc(a.file.email)}.`:'No email on file, so no receipt will be emailed. You can print it after.'}</p>
   <button class="btn pri wide" style="margin-top:14px" id="co-go">Complete visit</button>`,{nofocus:true});
  const draw = () => {
    s.querySelector('#co-items').innerHTML = UI.co.items.map((it,i)=>`<div class="grid2" style="grid-template-columns:1fr 120px auto;display:grid;gap:8px;margin-top:10px;align-items:center"><input data-ci="${i}" data-k="name" value="${esc(it.name)}" aria-label="Service"><input data-ci="${i}" data-k="price" inputmode="decimal" value="${it.price}" aria-label="Price"><button class="iconbtn" data-cdel="${i}" aria-label="Remove">${I('x')}</button></div>`).join('');
    sum();
  };
  const num = id => Math.max(0, parseFloat(s.querySelector(id).value)||0);
  const sum = () => { const sub=UI.co.items.reduce((t,i)=>t+(+i.price||0)*(i.qty||1),0), tot=Math.max(0,sub-num('#co-disc')), paidEl=s.querySelector('#co-paid');
    if(!paidEl.dataset.touched) paidEl.value = Math.max(0,tot-num('#co-ins'));
    const bal=tot-num('#co-ins')-num('#co-paid');
    s.querySelector('#co-sum').innerHTML = `<table class="inv"><tr><td>Subtotal</td><td>${money(sub)}</td></tr>${num('#co-disc')?`<tr><td>Discount</td><td>−${money(num('#co-disc'))}</td></tr>`:''}<tr class="tot"><td>Total</td><td>${money(tot)}</td></tr>${num('#co-ins')?`<tr><td>Insurance</td><td>−${money(num('#co-ins'))}</td></tr>`:''}<tr><td>Paid now</td><td>${money(num('#co-paid'))}</td></tr><tr class="tot"><td>Balance</td><td>${money(Math.max(0,bal))}</td></tr></table>`; };
  s.addEventListener('input', e => { const el=e.target; if(el.dataset.ci){ UI.co.items[+el.dataset.ci][el.dataset.k] = el.dataset.k==='price'?(parseFloat(el.value)||0):el.value; } if(el.id==='co-paid') el.dataset.touched=1; sum(); });
  s.addEventListener('change', e => { if(e.target.id==='co-m' && /Not paid|Insurance only/.test(e.target.value)){ const p=s.querySelector('#co-paid'); p.value=0; p.dataset.touched=1; sum(); } });
  s.addEventListener('click', async e => {
    const t=e.target.closest('button'); if(!t) return;
    if(t.id==='co-add'){ UI.co.items.push({name:'',price:0,qty:1}); draw(); s.querySelector(`[data-ci="${UI.co.items.length-1}"]`).focus(); }
    if(t.dataset.cdel){ if(UI.co.items.length===1) return toast('Keep at least one item.'); UI.co.items.splice(+t.dataset.cdel,1); draw(); }
    if(t.id==='co-go'){
      const items=UI.co.items.filter(i=>i.name.trim()); if(!items.length) return toast('Add at least one service.');
      busy(t,true);
      try{ const m=s.querySelector('#co-m').value; const r=await rpc('checkout',{p_appt:id,p_items:items,p_discount:num('#co-disc'),p_insurance:num('#co-ins'),p_paid:num('#co-paid'),p_method:/Not paid/.test(m)?null:m,p_note:s.querySelector('#co-note').value});
        closeSheet(); sheet(`${sheetHead('Visit complete')}<div class="banner green">${I('check')}<div><b>${esc(r.number)}</b> · ${money(r.total)} · ${r.status==='paid'?'Paid':r.status==='part'?'Part paid':'Unpaid'}<br>${r.emailed?'The receipt is being emailed to the patient.':'No email on file.'}</div></div>
          <div class="row" style="margin-top:16px;flex-wrap:wrap"><button class="btn" data-inv="${r.id}" data-close>${I('print')} View and print</button><button class="btn pri grow" data-close>Done</button></div>`);
        route();
      }catch(x){ toast(x.message); busy(t,false); }
    }
  });
  draw();
}
async function invoiceView(id){
  const inv = await q(sb.from('invoices').select('*,file:files(full_name,file_no,phone,email),appt:appointments(starts_at,visit_name,prov:providers(name))').eq('id',id).single());
  const c=S.clinic, bal=Math.max(0,inv.total-inv.insurance_cover-inv.paid);
  shell('patients', `<div class="noprint row" style="margin-bottom:14px"><button class="btn sm" onclick="history.back()">${I('back')} Back</button><button class="btn sm pri" onclick="window.print()">${I('print')} Print or save as PDF</button></div>
   <div class="card" style="max-width:680px"><div class="row between" style="align-items:flex-start"><div><h2>${esc(c.name)}</h2><p class="note small">${esc([c.address,c.parish].filter(Boolean).join(', '))}${c.phone?'<br>'+esc(c.phone):''}</p></div>
   <div style="text-align:right"><h2>${inv.status==='paid'?'Receipt':'Invoice'}</h2><p class="note small">${esc(inv.number)}<br>${dl(inv.created_at)}</p></div></div>
   <div style="margin-top:20px"><b>${esc(inv.file.full_name)}</b><p class="note small">File ${esc(inv.file.file_no)}${inv.appt?` · ${esc(inv.appt.visit_name)} with ${esc(inv.appt.prov?.name||'')}, ${dl(inv.appt.starts_at)}`:''}</p></div>
   <table class="inv" style="margin-top:16px">${inv.items.map(i=>`<tr><td>${esc(i.name)}</td><td>${money(i.price*(i.qty||1))}</td></tr>`).join('')}
   ${+inv.discount?`<tr><td>Discount</td><td>−${money(inv.discount)}</td></tr>`:''}<tr class="tot"><td>Total</td><td>${money(inv.total)}</td></tr>
   ${+inv.insurance_cover?`<tr><td>Insurance</td><td>−${money(inv.insurance_cover)}</td></tr>`:''}<tr><td>Paid${inv.method?' ('+esc(inv.method)+')':''}</td><td>${money(inv.paid)}</td></tr><tr class="tot"><td>Balance due</td><td>${money(bal)}</td></tr></table>
   ${inv.note?`<p class="note" style="margin-top:12px">${esc(inv.note)}</p>`:''}<div class="row between inv-foot"><p class="note small">Thank you for visiting ${esc(c.name)}.</p><span class="powered">${MARK()}<span class="wm"><b>Md</b>Suite</span></span></div></div>`);
}

/* ---------- patients ---------- */
async function pPatients(){
  const params = new URLSearchParams(location.hash.split('?')[1]||'');
  UI.pf = params.get('f') || UI.pf || 'all'; UI.psort = UI.psort || 'last';
  shell('patients', spin(), {top:pageTop('Patients', `<button class="btn pri sm" data-new="book">${I('plus')} New</button>`)});
  const all = await rpc('file_list',{p_clinic:S.clinic.id,p_q:UI.pq||null});
  const wk = Date.now()-7*864e5;
  const F = { all:()=>true, week:f=>f.last_visit&&new Date(f.last_visit)>wk, forms:f=>f.pending_forms>0, missed:f=>f.no_shows>0, kids:f=>f.is_child, dupes:f=>f.possible_match };
  let list = all.filter(F[UI.pf]||F.all);
  if(UI.pdoc) list = list.filter(f=>(f.doctors||[]).includes(UI.pdoc));
  const sorters = { last:(a,b)=>new Date(b.last_visit||b.created_at)-new Date(a.last_visit||a.created_at), name:(a,b)=>a.full_name.localeCompare(b.full_name), file:(a,b)=>a.file_no.localeCompare(b.file_no), new:(a,b)=>new Date(b.created_at)-new Date(a.created_at) };
  list.sort(sorters[UI.psort]);
  const chips = [['all','All'],['week','Seen this week'],['forms','Forms to review'],['missed','Missed visits'],['kids','Children'],['dupes','Possible duplicates']];
  shell('patients', `
    <div class="row" style="gap:8px"><div class="grow" style="position:relative"><input id="pq" placeholder="Search name, file number, phone or date of birth" value="${esc(UI.pq||'')}" style="padding-left:42px" autocomplete="off"><span style="position:absolute;left:14px;top:13px;color:var(--mute)">${I('search')}</span></div>
    <select id="psort" style="width:auto">${[['last','Last visit'],['name','Name A to Z'],['file','File number'],['new','Newest patients']].map(([k,l])=>`<option value="${k}" ${UI.psort===k?'selected':''}>${l}</option>`).join('')}</select></div>
    <div class="pills" style="margin-top:12px">${chips.map(([k,l])=>`<button class="pill" data-pf="${k}" aria-pressed="${UI.pf===k}">${l}${k!=='all'?' '+all.filter(F[k]).length:''}</button>`).join('')}
     ${S.providers.length>1?`<select id="pdoc" style="width:auto;border-radius:999px;padding:8px 14px"><option value="">All doctors</option>${S.providers.map(p=>`<option value="${p.id}" ${UI.pdoc===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select>`:''}</div>
    <p class="note small" style="margin:14px 0 8px">${list.length} patient${list.length===1?'':'s'}</p>
    ${list.length?`<div class="list">${list.map(f=>`<button class="li" data-file="${f.id}">${AV(f.full_name)}<div class="grow"><div class="t">${esc(f.full_name)}</div><div class="s">${esc(f.file_no)}${f.legacy_no?' · old file '+esc(f.legacy_no):''} · ${f.dob?age(f.dob)+' yrs':''} · ${f.last_visit?'Last visit '+dl(f.last_visit):'New patient'}</div>
      <div class="tags">${f.pending_forms?'<span class="chip amber">Form to review</span>':''}${f.has_allergy?'<span class="chip red">Allergy on record</span>':''}${f.is_child?'<span class="chip blue">Child</span>':''}${f.possible_match?'<span class="chip amber">Possible duplicate</span>':''}${!f.last_visit&&!f.next_visit?'':''}${f.next_visit?'<span class="chip">Booked '+dl(f.next_visit)+'</span>':''}</div></div>${I('chev')}</button>`).join('')}</div>`
    :`<div class="card flat empty"><div class="tile">${I('folder')}</div>${UI.pq?'No patient matches that search.':'No patients here yet. Files are created automatically when patients book.'}</div>`}
  `, {top:pageTop('Patients', `<button class="btn pri sm" data-new="book">${I('plus')} New</button>`)});
  const inp=$('#pq'); if(inp && UI.pqFocus){ inp.focus(); inp.setSelectionRange(inp.value.length,inp.value.length); }
}
let pqT; document.addEventListener('input', e => { if(e.target.id==='pq'){ clearTimeout(pqT); UI.pq=e.target.value.trim(); UI.pqFocus=1; pqT=setTimeout(pPatients,300); } });
document.addEventListener('change', e => { if(e.target.id==='psort'){ UI.psort=e.target.value; pPatients(); } if(e.target.id==='pdoc'){ UI.pdoc=e.target.value; pPatients(); } });

/* ---------- patient file ---------- */
async function pFile(id){
  shell('patients', spin());
  let D; try{ D = await rpc('open_file',{p_file:id}); }catch(e){ shell('patients',`<div class="empty">${esc(e.message)}</div>`); return; }
  UI.D = D; const f=D.file, tab=UI.ftab||'profile';
  const pend = D.forms.filter(x=>!x.reviewed_at).length;
  const tabs = [['profile','Profile'],['forms',`Forms${pend?' ('+pend+')':''}`],['visits',`Visits (${D.visits.length})`]].concat(D.activity?[['activity','Activity']]:[]);
  let body='';
  if(tab==='profile'){
    const fld=(k,l,type='text')=>`<div><label for="fp-${k}">${l}</label>${type==='area'?`<textarea id="fp-${k}" data-fp="${k}">${esc(f[k]||'')}</textarea>`:`<input id="fp-${k}" data-fp="${k}" type="${type}" value="${esc(f[k]||'')}">`}</div>`;
    body = `<div class="card"><div class="grid2">${fld('full_name','Full name')}${fld('dob','Date of birth','date')}${fld('phone','Phone','tel')}${fld('email','Email','email')}
      <div><label for="fp-sex">Sex</label><select id="fp-sex" data-fp="sex"><option value="">Not stated</option>${['Female','Male'].map(x=>`<option ${f.sex===x?'selected':''}>${x}</option>`).join('')}</select></div>${fld('legacy_no','Old paper file number')}
      ${fld('emergency_name','Emergency contact')}${fld('emergency_phone','Emergency phone','tel')}${f.guardian_name!=null||age(f.dob)<18?fld('guardian_name','Parent or guardian'):''}${fld('insurance','Insurance')}</div>
      <div class="grid2">${fld('allergies','Allergies','area')}${fld('medications','Current medications','area')}</div>
      <button class="btn pri" style="margin-top:16px" data-fsave>Save changes</button></div>
      ${D.children.length?`<div class="sh"><h2>Children</h2></div><div class="list">${D.children.map(k=>`<button class="li" data-file="${k.id}">${AV(k.full_name)}<div class="grow"><div class="t">${esc(k.full_name)}</div><div class="s">${esc(k.file_no)}</div></div>${I('chev')}</button>`).join('')}</div>`:''}
      <div class="card" style="margin-top:14px"><div class="row between"><h3>Staff note</h3><span class="note small">Only staff see this</span></div><textarea id="fp-note" maxlength="500" placeholder="Prefers mornings. Needs receipt for insurance. Comes with mother.">${esc(f.staff_note||'')}</textarea><button class="btn sm" style="margin-top:8px" data-fnote>${I('check')} Save note</button></div>
      <div class="card flat" style="margin-top:14px"><div class="row between" style="gap:12px;flex-wrap:wrap"><div><h3>WhatsApp messages</h3><p class="note small" style="margin-top:2px">${f.wa_consent_at?'Agreed '+dl(f.wa_consent_at)+' to be messaged on WhatsApp about visits.':'Has not agreed to WhatsApp messages yet.'}</p></div><button class="btn sm" data-fwa="${f.wa_consent_at?0:1}">${f.wa_consent_at?'Withdraw':'Record consent'}</button></div></div>
      <div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="btn sm" data-fwl>${I('clock')} Add to waitlist</button></div>
      <p class="note small" style="margin-top:14px">${f.marketing_opt_in?'Agreed to receive updates and offers.':'Has not agreed to receive offers.'} File created ${dl(f.created_at)}.${f.last_visit_import?' Last visit before MdSuite: '+dl(f.last_visit_import)+'.':''}</p>`;
  }
  if(tab==='forms'){
    body = D.forms.length ? D.forms.map(s=>`<div class="card" style="margin-bottom:12px"><div class="row between" style="align-items:flex-start"><div><h3>${esc(s.name)}</h3><p class="note small">Signed by ${esc(s.signature)} · ${dl(s.signed_at)}, ${tl(s.signed_at)}</p></div>${s.reviewed_at?'<span class="chip">Reviewed</span>':'<span class="chip amber">Not reviewed</span>'}</div>
      ${s.answers?`<dl class="kv" style="margin-top:14px">${(s.fields||[]).map(q=>`<dt>${esc(q.label)}</dt><dd>${esc(s.answers[q.key]||'—')}</dd>`).join('')||Object.entries(s.answers).map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
       <div class="row noprint" style="margin-top:14px">${!s.reviewed_at?`<button class="btn sm pri" data-rev="${s.id}">${I('check')} Mark reviewed</button>`:''}<button class="btn sm" onclick="window.print()">${I('print')} Print</button></div>`
      :`<p class="note" style="margin-top:10px">${I('shield')} Only doctors and managers can read form answers.</p>`}</div>`).join('') : `<div class="card flat empty"><div class="tile">${I('form')}</div>No forms yet.</div>`;
  }
  if(tab==='visits'){
    body = D.visits.length ? `<div class="list">${D.visits.map(v=>`<div class="li"><span class="tile">${I(v.invoice?'receipt':'cal')}</span><div class="grow"><div class="t">${esc(v.visit)}</div><div class="s">${dl(v.starts_at)}, ${tl(v.starts_at)} · ${esc(v.provider)}${v.reason?' · '+esc(v.reason.slice(0,60)):''}</div><div class="tags">${srcChip(v.source)}</div>
      ${v.invoice?`<div class="tags"><span class="chip ${v.invoice.status==='paid'?'':'amber'}">${esc(v.invoice.number)} · ${money(v.invoice.total)}</span></div>`:''}</div>
      <span class="chip ${STATUS[v.status][1]}">${STATUS[v.status][0]}</span>${v.invoice?`<button class="iconbtn" data-inv="${v.invoice.id}" aria-label="View receipt">${I('receipt')}</button>`:''}${v.status==='with_doctor'?`<button class="btn sm pri" data-co="${v.id}">Checkout</button>`:''}</div>`).join('')}</div>` : `<div class="card flat empty">No visits yet.</div>`;
  }
  if(tab==='activity'){
    body = `<p class="note small" style="margin-bottom:10px">Every time someone opens or changes this file, it is recorded here.</p><div class="list">${D.activity.map(l=>`<div class="li"><span class="tile">${I('log')}</span><div class="grow"><div class="t">${esc(l.action)}${l.detail?' · <span class="light">'+esc(l.detail)+'</span>':''}</div><div class="s">${esc(l.who)} · ${dl(l.at)}, ${tl(l.at)}</div></div></div>`).join('')}</div>`;
  }
  shell('patients', `
    <button class="btn sm ghost noprint" style="padding:0;margin-bottom:10px" data-go="patients">${I('back')} Patients</button>
    <div class="row" style="align-items:center;gap:16px;flex-wrap:wrap">${AV(f.full_name,"lg")}<div class="grow"><h1 style="font-size:26px">${esc(f.full_name)}</h1>
      <p class="note">${esc(f.file_no)} · ${f.dob?dobFmt(f.dob)+' ('+age(f.dob)+' yrs)':''}${f.phone?' · '+esc(f.phone):''}</p>
      <div class="tags">${f.allergies&&!/^\s*(none|no|n\/?a|nil)\s*$/i.test(f.allergies)?`<span class="chip red">${I('alert')} Allergy: ${esc(f.allergies.slice(0,40))}</span>`:''}${pend?'<span class="chip amber">Form to review</span>':''}${f.legacy_no?`<span class="chip grey">Old file ${esc(f.legacy_no)}</span>`:''}</div></div>
      <div class="row noprint fileacts" style="flex-wrap:wrap"><button class="btn sm pri" data-new="bookfile">${I('cal')} Book</button>${(f.phone||f.email)?`<button class="btn sm" data-msgfile>${I('inbox')} Message</button>`:''}</div></div>
    ${D.match?`<div class="banner">${I('merge')}<div class="grow"><b>Possible match: ${esc(D.match.full_name)}, ${esc(D.match.file_no)}</b><br>Same name and birthday${D.match.phone?', different phone ('+esc(D.match.phone)+')':''}. Is this the same person?
      <div class="row" style="margin-top:10px"><button class="btn sm dark" data-match="1">Yes, merge files</button><button class="btn sm" data-match="0">No, different person</button></div></div></div>`:''}
    <div class="tabs noprint">${tabs.map(([k,l])=>`<button data-ftab="${k}" aria-pressed="${tab===k}">${l}</button>`).join('')}</div>
    ${body}`);
}
document.addEventListener('click', async e => {
  const t=e.target.closest('button'); if(!t || !location.hash.startsWith('#app')) return;
  if(t.dataset.ftab){ UI.ftab=t.dataset.ftab; return pFile(UI.D.file.id); }
  if(t.hasAttribute('data-fsave')){ const p={}; $$('[data-fp]').forEach(el=>p[el.dataset.fp]=el.value.trim()); busy(t,true); try{ await rpc('update_file',{p_file:UI.D.file.id,p}); toast('Saved.'); pFile(UI.D.file.id); }catch(x){ toast(x.message); busy(t,false); } }
  if(t.dataset.rev){ busy(t,true); try{ await rpc('review_form',{p_id:t.dataset.rev}); toast('Marked reviewed.'); pFile(UI.D.file.id); }catch(x){ toast(x.message); busy(t,false); } }
  if(t.dataset.match){ busy(t,true); try{ const id=await rpc('confirm_match',{p_file:UI.D.file.id,p_same:t.dataset.match==='1'}); toast(t.dataset.match==='1'?'Files merged.':'Marked as a different person.'); location.hash='#app/file/'+id; }catch(x){ toast(x.message); busy(t,false); } }
});

/* ---------- dashboard ---------- */
function sentCard(SC){
  const b=SC.by_source||{}, n=k=>+(b[k]||0), rows=[['From the MdSuite directory',n('directory')+n('request')],['From your booking link',n('link')],['From your QR poster',n('qr')],['From WhatsApp',n('whatsapp')],['Entered by staff',n('desk')+n('phone')+n('walkin')]];
  const mx=Math.max(1,...rows.map(r=>r[1]));
  return `<div class="sent"><div class="sent-h"><span class="chip">${I('chart')} This month</span><div class="big"><b>${SC.mdsuite}</b> bookings came through MdSuite</div><p>${SC.directory} of them found you in the MdSuite directory.</p></div>
    <div class="sent-b">${rows.map(([l,v])=>`<div class="sbar"><span>${l}</span><i><em style="width:${Math.max(v?4:0,100*v/mx)}%"></em></i><b>${v}</b></div>`).join('')}</div></div>`;
}
async function pDashboard(){
  UI.dr = UI.dr || 'week';
  const d=today(), from = UI.dr==='today'?d : UI.dr==='week'? addDays(d,-6) : addDays(d,-29), to=addDays(d,1);
  shell('dashboard', spin(), {top:pageTop('Dashboard')});
  const [D, SC] = await Promise.all([rpc('dashboard',{p_clinic:S.clinic.id,p_from:dayStart(from),p_to:dayStart(to)}), rpc('source_counts',{p_clinic:S.clinic.id}).catch(()=>null)]);
  const mx = Math.max(1,...D.by_day.map(x=>+x.revenue));
  const showRate = D.appointments? Math.round(100*D.no_show/Math.max(1,D.appointments)) : 0;
  shell('dashboard', `
    ${D.full===false?`<p class="note">This month so far</p>${upgradeCard('See any date range','Daily money charts and longer ranges are on the Clinic and Medical Centre plans.')}`:`<div class="seg">${[['today','Today'],['week','7 days'],['month','30 days']].map(([k,l])=>`<button data-dr="${k}" aria-pressed="${UI.dr===k}">${l}</button>`).join('')}</div>`}
    ${SC?sentCard(SC):''}
    <div class="stats" style="margin-top:16px">
      ${[['receipt','Collected',money(D.revenue)],['cal','Appointments',D.appointments],['users','New patients',D.new_patients],['alert','No-shows',D.no_show+(D.appointments?` <span class="note small">(${showRate}%)</span>`:'')]].map(([i,l,v],n)=>`<div class="stat ${n===0?'green':''}"><div class="tile">${I(i)}</div><div class="lb">${l}</div><div class="v">${v}</div></div>`).join('')}
    </div>
    ${UI.dr!=='today'&&D.full!==false?`<div class="card" style="margin-top:14px"><div class="row between"><h3>Money collected by day</h3><span class="note small">Billed ${money(D.billed)}</span></div>
      <div class="bars">${D.by_day.map(x=>`<div class="b"><i class="${+x.revenue?'':'z'}" style="height:${Math.max(2,(+x.revenue/mx)*100)}%" title="${money(x.revenue)}"></i><span>${UI.dr==='week'?fmt(x.day+'T12:00:00-05:00',{weekday:'narrow'}):(+x.day.slice(8)%5===1?+x.day.slice(8):'')}</span></div>`).join('')}</div></div>`:''}
    <div class="grid2" style="margin-top:14px">
      <div class="card flat"><h3>Booked online</h3><p class="v" style="font-size:24px;font-weight:700;margin-top:6px">${D.online}</p><p class="note small">Bookings that came through your link or QR code.</p></div>
      <div class="card flat"><h3>Forms waiting</h3><p class="v" style="font-size:24px;font-weight:700;margin-top:6px">${D.pending_forms}</p><p class="note small">Signed forms a doctor has not marked reviewed.</p></div>
    </div>
    ${D.email_pending?`<div class="banner">${I('mail')}<div><b>${D.email_pending} email${D.email_pending===1?'':'s'} waiting to send.</b> Email sending is not switched on yet. Use the WhatsApp remind button on each booking until it is.</div></div>`:''}
  `, {top:pageTop('Dashboard')});
}

/* ---------- more ---------- */
function pMore(){
  shell('more', `<div class="hello"><h1 class="disp" style="font-size:38px">More</h1><p class="note">${esc(S.clinic.name)} · ${ROLE[S.role]}</p></div>
  <div class="list">
   ${[['desk','door','Front desk mode','Search, register, check in and book in one screen'],['calendar','cal','Calendar','Day and week view of every booking'],['waitlist','clock','Waitlist','Patients waiting for an earlier time'],['inbox','inbox','Inbox','WhatsApp and email in one place'],['dashboard','chart','Dashboard','Bookings, patients and money collected'],['forms','form','Forms','Your intake form templates'],['team','users','Team','Staff, roles and invite codes'],['settings','settings','Settings','Clinic details, hours, prices, link and QR'],['settings/security','shield','2-step sign-in','Protect your account with a code']].concat(isMgr()?[['activity','log','Access log','Who opened which file, and when']]:[]).map(([k,i,t,s])=>`<button class="li" data-go="${k}"><span class="tile">${I(i)}</span><div class="grow"><div class="t">${t}</div><div class="s">${s}</div></div>${I('chev')}</button>`).join('')}
   <button class="li" data-qcard><span class="tile">${I('print')}</span><div class="grow"><div class="t">Front desk quick card</div><div class="s">Print the four-step card for reception</div></div>${I('chev')}</button>
   <button class="li" data-go="plan"><span class="tile">${I('receipt')}</span><div class="grow"><div class="t">Plan and billing</div><div class="s">${S.ps?esc(S.ps.plan.name)+' · '+({trial:'Free trial',active:'Active',grace:'Ended',expired:'Paused',suspended:'Suspended'})[S.ps.status]:'Your plan and payments'}</div></div>${I('chev')}</button>
   ${S.isAdmin?`<button class="li" data-go="admin"><span class="tile">${I('shield')}</span><div class="grow"><div class="t">MdSuite admin</div><div class="s">Confirm clinic payments</div></div>${I('chev')}</button>`:''}
   ${S.clinics.length>1?`<button class="li" data-go="switch"><span class="tile">${I('folder')}</span><div class="grow"><div class="t">Switch clinic</div></div>${I('chev')}</button>`:''}
   <button class="li" data-go="signout"><span class="tile">${I('logout')}</span><div class="grow"><div class="t">Sign out</div></div></button>
  </div>${FOOT()}`);
}

/* ---------- forms ---------- */
function pForms(){
  const ro = !isMgr();
  shell('forms', `${ro?'<p class="note">Only managers can edit forms.</p>':''}
   <div class="list">${S.templates.map(t=>`<button class="li" data-tpl="${t.id}"><span class="tile">${I('form')}</span><div class="grow"><div class="t">${esc(t.name)}</div><div class="s">${t.fields.length} questions · used for ${S.types.filter(v=>v.template_id===t.id).map(v=>esc(v.name)).join(', ')||'no visit type yet'}</div></div>${I('chev')}</button>`).join('')}</div>
   ${!ro?`<button class="btn" style="margin-top:14px" data-tplnew>${I('plus')} New form</button>`:''}
   <p class="note small" style="margin-top:14px">Questions marked "fills from profile" are filled in for returning patients automatically.</p>`, {top:pageTop('Forms')});
}
function tplEditor(id){
  const t = id ? JSON.parse(JSON.stringify(S.templates.find(x=>x.id===id))) : {name:'New form',kind:'new',fields:[{key:'reason',label:'What brings you in today?',type:'textarea',required:true}]};
  UI.tpl=t; const ro=!isMgr();
  const draw = () => { const s=$('.sheet'); s.querySelector('#tf').innerHTML = t.fields.map((f,i)=>`<div class="card flat" style="margin-top:10px;padding:14px"><div class="row"><input data-tf="${i}" data-k="label" value="${esc(f.label)}" ${ro?'disabled':''} aria-label="Question"><button class="iconbtn" data-tfdel="${i}" ${ro?'disabled':''} aria-label="Remove">${I('trash')}</button></div>
     <div class="row" style="margin-top:8px;flex-wrap:wrap"><select data-tf="${i}" data-k="type" style="width:auto" ${ro?'disabled':''}>${[['text','Short answer'],['textarea','Long answer'],['yesno','Yes or no'],['choice','Pick one'],['date','Date'],['number','Number']].map(([k,l])=>`<option value="${k}" ${f.type===k?'selected':''}>${l}</option>`).join('')}</select>
     <label class="row small" style="margin:0;gap:6px"><input type="checkbox" data-tf="${i}" data-k="required" ${f.required?'checked':''} ${ro?'disabled':''} style="width:18px;height:18px">Required</label>${f.profile?'<span class="chip">Fills from profile</span>':''}</div>
     ${f.type==='choice'?`<input data-tf="${i}" data-k="options" value="${esc((f.options||[]).join(', '))}" placeholder="Options, separated by commas" style="margin-top:8px" ${ro?'disabled':''}>`:''}</div>`).join(''); };
  sheet(`${sheetHead(ro?'Form':'Edit form')}<label for="tn">Form name</label><input id="tn" value="${esc(t.name)}" ${ro?'disabled':''}><div id="tf"></div>
   ${ro?'':`<button class="btn sm ghost" style="padding:0;margin-top:12px" id="tfadd">${I('plus')} Add question</button><button class="btn pri wide" style="margin-top:18px" id="tfsave">Save form</button>`}`,{nofocus:true});
  draw();
  const s=$('.sheet');
  s.addEventListener('input', e => { const el=e.target; if(el.id==='tn') t.name=el.value; if(el.dataset.tf){ const f=t.fields[+el.dataset.tf]; const k=el.dataset.k; f[k] = k==='required'?el.checked : k==='options'? el.value.split(',').map(x=>x.trim()).filter(Boolean) : el.value; if(k==='type') draw(); } });
  s.addEventListener('change', e => { const el=e.target; if(el.dataset.tf && (el.dataset.k==='type'||el.dataset.k==='required')){ t.fields[+el.dataset.tf][el.dataset.k] = el.dataset.k==='required'?el.checked:el.value; draw(); } });
  s.addEventListener('click', async e => { const b=e.target.closest('button'); if(!b) return;
    if(b.id==='tfadd'){ t.fields.push({key:'q'+Date.now().toString(36),label:'',type:'text',required:false}); draw(); }
    if(b.dataset.tfdel){ t.fields.splice(+b.dataset.tfdel,1); draw(); }
    if(b.id==='tfsave'){
      if(!t.name.trim()) return toast('Give the form a name.'); if(t.fields.some(f=>!f.label.trim())) return toast('Fill in every question or remove it.');
      busy(b,true);
      try{ if(t.id) await q(sb.from('templates').update({name:t.name,fields:t.fields}).eq('id',t.id)); else await q(sb.from('templates').insert({clinic_id:S.clinic.id,name:t.name,kind:'custom',fields:t.fields}));
        await loadClinic(); closeSheet(); toast('Form saved.'); pForms(); }catch(x){ toast(x.message); busy(b,false); } }
  });
}

/* ---------- team ---------- */
function pTeam(){
  shell('team', `<div class="list">${S.members.map(m=>`<div class="li">${AV(m.name)}<div class="grow"><div class="t">${esc(m.name)}${m.user_id===S.session.user.id?' <span class="light">(you)</span>':''}</div><div class="s">${ROLE[m.role]}${m.active?'':' · Removed'}</div></div>
     ${isMgr()&&m.user_id!==S.session.user.id&&m.active?`<select data-mrole="${m.user_id}" style="width:auto">${Object.entries(ROLE).map(([k,l])=>`<option value="${k}" ${m.role===k?'selected':''}>${l}</option>`).join('')}</select><button class="iconbtn" data-mdel="${m.user_id}" aria-label="Remove">${I('trash')}</button>`:''}</div>`).join('')}</div>
   ${S.ps&&S.ps.plan.max_logins!=null?`<p class="note small" style="margin-top:10px">${S.ps.usage.logins} of ${S.ps.plan.max_logins} team logins used on the ${esc(S.ps.plan.name)} plan.</p>`:''}
   ${isMgr()&&S.ps&&S.ps.plan.max_logins!=null&&S.ps.usage.logins>=S.ps.plan.max_logins?`<div style="margin-top:16px">${upgradeCard('All team logins are in use','Upgrade your plan to invite more people.')}</div>`:''}
   ${isMgr()&&!(S.ps&&S.ps.plan.max_logins!=null&&S.ps.usage.logins>=S.ps.plan.max_logins)?`<div class="card" style="margin-top:16px"><h3>Invite staff</h3><p class="note" style="margin-top:4px">Each person gets their own login. Receptionists see bookings and contact details. Only doctors and managers can read form answers.</p>
     <div class="row" style="margin-top:12px;flex-wrap:wrap"><select id="ir" style="width:auto">${Object.entries(ROLE).map(([k,l])=>`<option value="${k}" ${k==='receptionist'?'selected':''}>${l}</option>`).join('')}</select><button class="btn pri" data-invite>Create invite code</button></div><div id="icode"></div></div>`:''}
   <div class="sh"><h2>Doctors patients can book</h2></div>
   <div class="list">${S.providers.map(p=>`<div class="li">${AV(p.name)}<div class="grow"><div class="t">${esc(p.name)}</div><div class="s">${esc(p.specialty||'')}${p.title?' · '+esc(p.title):''}${p.active?'':' · Hidden from booking'}</div></div>${isMgr()||p.user_id===S.session.user.id?`<button class="btn sm" data-pved="${p.id}">Edit</button>`:''}${isMgr()?`<button class="btn sm" data-pvt="${p.id}">${p.active?'Hide':'Show'}</button>`:''}</div>`).join('')}</div>
   ${isMgr()&&S.ps&&S.ps.plan.max_doctors!=null&&S.providers.filter(p=>p.active).length>=S.ps.plan.max_doctors?`<div style="margin-top:12px">${upgradeCard('Doctor limit reached','Your '+esc(S.ps.plan.name)+' plan includes '+S.ps.plan.max_doctors+' doctor'+(S.ps.plan.max_doctors===1?'':'s')+'. Upgrade to add more.')}</div>`:isMgr()?`<button class="btn" style="margin-top:12px" data-pvadd>${I('plus')} Add a doctor without a login</button>`:''}`, {top:pageTop('Team')});
}
document.addEventListener('click', async e => {
  const t=e.target.closest('button'); if(!t||!location.hash.startsWith('#app')) return;
  if(t.hasAttribute('data-invite')){ busy(t,true); try{ const code=await rpc('create_invite',{p_clinic:S.clinic.id,p_role:$('#ir').value}); $('#icode').innerHTML=`<div class="banner green">${I('key')}<div>Invite code <b style="font-size:20px;letter-spacing:.12em">${code}</b><br>Valid for 7 days, one person. They create an account at ${esc(location.origin)}/#app and enter this code.</div></div>`; }catch(x){ toast(x.message); } busy(t,false); }
  if(t.dataset.mdel){ if(!confirm('Remove this person from the clinic? They lose access straight away.')) return; try{ await rpc('set_member',{p_clinic:S.clinic.id,p_user:t.dataset.mdel,p_role:null,p_active:false}); await loadClinic(); pTeam(); toast('Removed.'); }catch(x){ toast(x.message); } }
  if(t.dataset.pvt){ const p=S.providers.find(x=>x.id===t.dataset.pvt); try{ await q(sb.from('providers').update({active:!p.active}).eq('id',p.id)); await loadClinic(); pTeam(); }catch(x){ toast(x.message); } }
  if(t.hasAttribute('data-pvadd')){ const s=sheet(`${sheetHead('Add a doctor')}<label for="pv-n">Name</label><input id="pv-n" placeholder="Dr Kevin Grant"><label for="pv-t">Title</label><input id="pv-t" placeholder="Paediatrician"><button class="btn pri wide" style="margin-top:16px" id="pv-go">Add doctor</button>`);
    s.querySelector('#pv-go').onclick=async ev=>{ const n=s.querySelector('#pv-n').value.trim(); if(n.length<2) return toast('Enter a name.'); busy(ev.currentTarget,true); try{ await q(sb.from('providers').insert({clinic_id:S.clinic.id,name:n,title:s.querySelector('#pv-t').value.trim()||null,sort:S.providers.length})); await loadClinic(); closeSheet(); pTeam(); }catch(x){ toast(x.message); busy(ev.currentTarget,false); } }; }
});
document.addEventListener('change', async e => { if(e.target.dataset.mrole){ try{ await rpc('set_member',{p_clinic:S.clinic.id,p_user:e.target.dataset.mrole,p_role:e.target.value,p_active:true}); await loadClinic(); toast('Role updated.'); }catch(x){ toast(x.message); pTeam(); } } });

/* ---------- settings ---------- */
function pSettings(sub){
  const c=S.clinic, ro=!isMgr(), link=`${location.origin}/#c/${c.slug}`;
  const W=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  if(sub==='security') return pSecurity();
  if(sub==='channels') return pChannels();
  const daysLeft = Math.ceil((new Date(c.trial_ends)-Date.now())/864e5);
  const cw=S.chan?.whatsapp?.status||'off', cm=S.chan?.email?.status||'off';
  shell('settings', `
   <button class="card chlink" data-go="settings/channels"><span class="setup-ic">${I('wa')}${I('mail')}</span><div class="grow"><h3>Connected channels</h3><div class="s">WhatsApp: ${CHSTAT[cw][0]} · Email: ${CHSTAT[cm][0]}</div></div>${I('chev')}</button>
   <div class="card" id="link"><div class="row between"><h3>Booking link and QR poster</h3><span class="chip">${I('link')} Live</span></div>
     <p class="note" style="margin-top:4px">Put this link in your WhatsApp status and Instagram bio. Print the poster for the front desk.</p>
     <div class="row" style="margin-top:12px"><input readonly value="${esc(link)}" id="lk"><button class="btn" data-copy>Copy</button></div>
     <div class="row" style="margin-top:12px;flex-wrap:wrap"><a class="btn sm" href="${esc(link)}" target="_blank" rel="noopener">${I('chev')} Open booking page</a><button class="btn sm" data-poster>${I('qr')} Print QR poster</button></div></div>
   <div class="card" style="margin-top:14px"><div class="row between"><h3>Directory listing</h3><span class="chip ${c.listed?'':'grey'}">${c.listed?'Listed':'Hidden'}</span></div>
     <p class="note" style="margin-top:4px">Patients can find your doctors in the ${esc(BRAND.name)} directory by parish, area and specialty.</p>
     <label class="check"><input type="checkbox" data-cs="listed" ${c.listed?'checked':''} ${ro?'disabled':''}><span>Show my clinic in the directory</span></label>
     <div class="grid2"><div><label for="cs-area">Area or town</label><input id="cs-area" data-cs="area" list="areas" value="${esc(c.area||'')}" ${ro?'disabled':''}><datalist id="areas">${AREAS.map(a=>`<option value="${esc(a)}">`).join('')}</datalist></div>
     <div><label for="cs-ins">Insurance accepted</label><input id="cs-ins" data-cs="insurance" value="${esc((c.insurance||[]).join(', '))}" placeholder="Sagicor, Canopy, Guardian" ${ro?'disabled':''}></div></div>
     <div class="row" style="margin-top:12px;flex-wrap:wrap">${ro?'':`<button class="btn sm" data-geo>${I('pin')} ${c.lat!=null?'Move map pin to where I am now':'Pin clinic on the map'}</button>`}<span class="note small">${c.lat!=null?'Pinned on the map.':'Not on the map yet. Do this while you are at the clinic.'}</span></div>
     ${ro?'':'<button class="btn pri" style="margin-top:14px" data-csave>Save listing</button>'}</div>
   <div class="card" style="margin-top:14px"><h3>Clinic details</h3>
     <div class="grid2">${[['name','Clinic name'],['phone','Phone'],['email','Email'],['address','Address'],['parish','Parish']].map(([k,l])=>`<div><label for="cs-${k}">${l}</label><input id="cs-${k}" data-cs="${k}" value="${esc(c[k]||'')}" ${ro?'disabled':''}></div>`).join('')}
     <div><label for="cs-rs">Records system you use</label><select id="cs-rs" data-cs="records_system" ${ro?'disabled':''}>${['','AIS PAS-MD','CHART','Paper files','Other software'].map(x=>`<option value="${x}" ${(c.records_system||'')===x?'selected':''}>${x||'Choose one'}</option>`).join('')}</select></div>
     <div><label for="cs-rh">Email reminder, hours before visit</label><input id="cs-rh" data-cs="reminder_hours" type="number" min="2" max="72" value="${c.reminder_hours}" ${ro?'disabled':''}></div></div>
     <p class="note small" style="margin-top:8px">MdSuite works alongside your records system. You never need to move your medical records into it.</p>
     <label for="cs-about">About the clinic <span class="optl">(shown on your booking page)</span></label><textarea id="cs-about" data-cs="about" ${ro?'disabled':''}>${esc(c.about||'')}</textarea>
     ${ro?'':'<button class="btn pri" style="margin-top:14px" data-csave>Save details</button>'}</div>
   <div class="card" style="margin-top:14px"><h3>Opening hours</h3>
     ${S.hours.map(h=>`<div class="row" style="margin-top:10px;flex-wrap:wrap"><b style="width:100px">${W[h.weekday]}</b><label class="row small" style="margin:0;gap:6px"><input type="checkbox" data-hc="${h.weekday}" ${h.closed?'':'checked'} ${ro?'disabled':''} style="width:18px;height:18px">Open</label>
       <input type="time" data-ho="${h.weekday}" value="${h.opens.slice(0,5)}" style="width:auto" ${ro||h.closed?'disabled':''}><span class="note">to</span><input type="time" data-hcl="${h.weekday}" value="${h.closes.slice(0,5)}" style="width:auto" ${ro||h.closed?'disabled':''}></div>`).join('')}
     ${ro?'':'<button class="btn pri" style="margin-top:14px" data-hsave>Save hours</button>'}</div>
   <div class="card" style="margin-top:14px"><h3>Visit types and prices</h3><p class="note" style="margin-top:4px">The price fills in automatically at checkout. You can change it per patient.</p>
     ${S.types.map(v=>`<div class="vtrow">
       <input data-vt="${v.id}" data-k="name" value="${esc(v.name)}" ${ro?'disabled':''} aria-label="Name"><input data-vt="${v.id}" data-k="duration_min" type="number" value="${v.duration_min}" ${ro?'disabled':''} aria-label="Minutes"><input data-vt="${v.id}" data-k="price_jmd" inputmode="decimal" value="${+v.price_jmd}" ${ro?'disabled':''} aria-label="Price">
       <select data-vt="${v.id}" data-k="template_id" ${ro?'disabled':''} aria-label="Form"><option value="">No form</option>${S.templates.map(t=>`<option value="${t.id}" ${v.template_id===t.id?'selected':''}>${esc(t.name)}</option>`).join('')}</select>
       <div class="dep"><select data-vt="${v.id}" data-k="deposit_kind" ${ro?'disabled':''} aria-label="Deposit">${[['none','No deposit'],['fixed','Deposit J$'],['percent','Deposit %']].map(([k,l])=>`<option value="${k}" ${v.deposit_kind===k?'selected':''}>${l}</option>`).join('')}</select><input data-vt="${v.id}" data-k="deposit_value" inputmode="decimal" value="${+v.deposit_value||''}" placeholder="0" ${ro?'disabled':''} aria-label="Deposit amount"></div>
       <label class="row small" style="margin:0;gap:6px"><input type="checkbox" data-vt="${v.id}" data-k="active" ${v.active?'checked':''} ${ro?'disabled':''} style="width:18px;height:18px">On</label></div>`).join('')}
     <p class="note small" style="margin-top:6px">Name · minutes · price (J$) · form · deposit for online bookings</p>
     <label for="cs-dl">Your payment link for deposits <span class="optl">(for example your Fygaro or bank payment page)</span></label><input id="cs-dl" data-dlink value="${esc(c.deposit_link||'')}" placeholder="https://" ${ro?'disabled':''}>
     <p class="note small" style="margin-top:6px">Patients who book online get this link with the deposit amount. Mark deposits paid on the booking.</p>
     ${ro?'':`<div class="row" style="margin-top:14px"><button class="btn pri" data-vsave>Save visit types</button><button class="btn" data-vadd>${I('plus')} Add visit type</button></div>`}</div>
   <button class="card chlink" style="margin-top:14px" data-go="plan"><span class="tile">${I('receipt')}</span><div class="grow"><h3>Plan and billing</h3><div class="s">${S.ps?esc(S.ps.plan.name)+' plan · '+(S.ps.status==='trial'?Math.max(0,daysTo(S.ps.trial_ends))+' days left in free trial':S.ps.paid_until?'paid until '+dl(S.ps.paid_until):'active'):'See your plan'}</div></div>${I('chev')}</button>
   ${isMgr()&&!ENT().export?`<div style="margin-top:14px">${upgradeCard('Patient contact list','Download patients who agreed to receive offers. On the Clinic and Medical Centre plans.')}</div>`:''}
   ${isMgr()?`<div class="card" style="margin-top:14px"><h3>Import patient contacts</h3><p class="note" style="margin-top:4px">Bring in names, phone numbers, emails and last visit dates from a spreadsheet, so returning patients are recognised. Contact details only. Medical records stay in your own system.</p><button class="btn" style="margin-top:12px" data-import>${I('download')} Import from CSV</button></div>`:''}
   ${isMgr()&&ENT().export?`<div class="card" style="margin-top:14px"><h3>Patient contact list</h3><p class="note" style="margin-top:4px">Download patients who agreed to receive updates and offers. This download is recorded in the access log.</p><button class="btn" style="margin-top:12px" data-export>${I('download')} Download contact list</button></div>`:''}
   <div class="list" style="margin-top:14px"><button class="li" data-go="settings/security"><span class="tile">${I('shield')}</span><div class="grow"><div class="t">2-step sign-in</div><div class="s">Require a code from your phone when you sign in</div></div>${I('chev')}</button>
   <a class="li" href="#privacy"><span class="tile">${I('shield')}</span><div class="grow"><div class="t">Privacy notice</div><div class="s">What patients are told about their data</div></div>${I('chev')}</a></div>
  `, {top:pageTop('Settings')});
  if(sub==='link') setTimeout(()=>$('#link')?.scrollIntoView({behavior:'smooth'}),50);
}
document.addEventListener('change', e => { const el=e.target; if(el.dataset.hc!=null){ const d=el.dataset.hc; $(`[data-ho="${d}"]`).disabled=!el.checked; $(`[data-hcl="${d}"]`).disabled=!el.checked; } });
document.addEventListener('click', async e => {
  const t=e.target.closest('button'); if(!t||!location.hash.startsWith('#app')) return;
  if(t.hasAttribute('data-copy')){ try{ await navigator.clipboard.writeText($('#lk').value); toast('Link copied.'); }catch(x){ $('#lk').select(); } }
  if(t.hasAttribute('data-csave')){ const p={}; $$('[data-cs]').forEach(el=>{ const k=el.dataset.cs; p[k]= k==='listed'?el.checked : k==='insurance'? el.value.split(',').map(x=>x.trim()).filter(Boolean) : k==='reminder_hours'?Math.min(72,Math.max(2,+el.value||24)) : (el.value.trim()||null); }); if(!p.name) return toast('Enter the clinic name.'); busy(t,true); try{ await q(sb.from('clinics').update(p).eq('id',S.clinic.id)); await loadClinic(); toast('Saved.'); }catch(x){ toast(x.message); } busy(t,false); }
  if(t.hasAttribute('data-hsave')){ busy(t,true); try{ for(const h of S.hours){ const open=$(`[data-hc="${h.weekday}"]`).checked, o=$(`[data-ho="${h.weekday}"]`).value, c=$(`[data-hcl="${h.weekday}"]`).value; if(open && o>=c) throw new Error('Closing time must be after opening time.'); await q(sb.from('hours').update({closed:!open,opens:o,closes:c}).eq('clinic_id',S.clinic.id).eq('weekday',h.weekday)); } await loadClinic(); toast('Hours saved.'); }catch(x){ toast(x.message); } busy(t,false); }
  if(t.hasAttribute('data-vsave')){ busy(t,true); try{ for(const v of S.types){ const g=k=>$(`[data-vt="${v.id}"][data-k="${k}"]`); const row={name:g('name').value.trim(),duration_min:+g('duration_min').value,price_jmd:+g('price_jmd').value||0,template_id:g('template_id').value||null,active:g('active').checked,deposit_kind:g('deposit_kind').value,deposit_value:Math.max(0,Math.round(+g('deposit_value').value||0))}; if(row.deposit_kind==='percent'&&row.deposit_value>100) throw new Error('A deposit percentage can be at most 100.'); if(!row.name) throw new Error('Every visit type needs a name.'); if(row.duration_min<5||row.duration_min>240) throw new Error('Visit length must be 5 to 240 minutes.'); await q(sb.from('visit_types').update(row).eq('id',v.id)); } const dl_=($('[data-dlink]')?.value||'').trim(); if(dl_ && !/^https:\/\//.test(dl_)) throw new Error('The payment link must start with https://'); await q(sb.from('clinics').update({deposit_link:dl_||null}).eq('id',S.clinic.id)); await loadClinic(); toast('Visit types saved.'); pSettings(); }catch(x){ toast(x.message); busy(t,false); } }
  if(t.hasAttribute('data-vadd')){ try{ await q(sb.from('visit_types').insert({clinic_id:S.clinic.id,name:'New visit type',duration_min:20,price_jmd:5000,sort:S.types.length+1,template_id:S.templates[0]?.id||null})); await loadClinic(); pSettings(); }catch(x){ toast(x.message); } }
  if(t.hasAttribute('data-export')){ busy(t,true); try{ const r=await rpc('export_contacts',{p_clinic:S.clinic.id}); if(!r.length){ toast('No patients have agreed to updates yet.'); } else { const csv='Name,Email,Phone,File\n'+r.map(x=>[x.name,x.email,x.phone||'',x.file_no].map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(',')).join('\n'); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='contacts.csv'; a.click(); } }catch(x){ toast(x.message); } busy(t,false); }
  if(t.hasAttribute('data-poster')) poster();
  if(t.hasAttribute('data-geo')){ getGeo(async p=>{ try{ await q(sb.from('clinics').update({lat:p.lat,lng:p.lng}).eq('id',S.clinic.id)); await loadClinic(); toast('Clinic pinned on the map.'); pSettings(); }catch(x){ toast(x.message); } }); }
});
function poster(){
  const c=S.clinic, link=`${location.origin}/#c/${c.slug}?src=qr`;
  let svg=''; try{ const qr=qrcode(0,'M'); qr.addData(link); qr.make(); svg=qr.createSvgTag({cellSize:8,margin:2,scalable:true}); }catch(e){ svg='<p>QR unavailable</p>'; }
  const w=window.open('','_blank'); if(!w) return toast('Allow pop-ups to print the poster.');
  const pm=`<svg viewBox="4 3 388 171" style="height:20px;width:auto;vertical-align:-3px"><path fill="#9FD9C6" d="${MARKP[0]}"/><path fill="#118A6A" d="${MARKP[1]}"/><path fill="#3CC98F" d="${MARKP[2]}"/></svg>`;
  w.document.write(`<!doctype html><title>${esc(c.name)} poster</title><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;700&display=swap" rel="stylesheet"><style>body{font-family:Outfit,Arial,sans-serif;text-align:center;padding:40px;color:#0F1A16}h1{font-size:44px;margin:10px 0}p{font-size:22px;color:#33413B}.q{width:360px;height:360px;margin:30px auto}.q svg{width:100%;height:100%}.s{font-size:16px;color:#6B7C75;margin-top:30px}.pb{display:inline-flex;align-items:center;gap:8px;margin-top:40px;font-size:18px;font-weight:300;color:#0D1412}.pb b{font-weight:700}</style>
   <p style="color:#0B7A55;font-weight:bold;letter-spacing:.06em">SKIP THE CLIPBOARD</p><h1>${esc(c.name)}</h1><p>Scan to check in for today, or book a visit. Fill in your form on your phone.</p><div class="q">${svg}</div><p class="s">${esc(link)}</p><p class="pb">${pm}<span><b>Md</b>Suite</span></p><script>setTimeout(()=>print(),700)<\/script>`);
  w.document.close();
}
async function pSecurity(){
  shell('settings', spin(), {top:pageTop('2-step sign-in')});
  const { data } = await sb.auth.mfa.listFactors(); const f=(data?.totp||[]).find(x=>x.status==='verified');
  shell('settings', `<button class="btn sm ghost" style="padding:0;margin-bottom:10px" data-go="settings">${I('back')} Settings</button>
   <div class="card"><div class="row"><span class="tile">${I('shield')}</span><div class="grow"><h3>${f?'2-step sign-in is on':'Protect patient files with a code'}</h3><p class="note">${f?'You will be asked for a code from your authenticator app when you sign in.':'Recommended for everyone with access to patient files. You will need an authenticator app such as Google Authenticator or Microsoft Authenticator.'}</p></div></div>
   ${f?`<button class="btn danger" style="margin-top:14px" data-mfaoff="${f.id}">Turn off</button>`:`<button class="btn pri" style="margin-top:14px" data-mfaon>Turn on 2-step sign-in</button>`}<div id="mfa-box"></div></div>`, {top:pageTop('2-step sign-in')});
}
document.addEventListener('click', async e => {
  const t=e.target.closest('button'); if(!t) return;
  if(t.hasAttribute('data-mfaon')){ busy(t,true); try{
      const { data:old } = await sb.auth.mfa.listFactors(); for(const x of (old?.totp||[]).filter(x=>x.status!=='verified')) await sb.auth.mfa.unenroll({factorId:x.id});
      const r=await q(sb.auth.mfa.enroll({factorType:'totp',friendlyName:'MdSuite '+Date.now()}));
      $('#mfa-box').innerHTML=`<ol class="note" style="margin-top:14px;padding-left:18px"><li>Open your authenticator app and scan this code.</li><li>Type the 6-digit code it shows.</li></ol><div class="qrbox" style="margin-top:10px"><img src="${r.totp.qr_code}" alt="QR code for your authenticator app"></div><p class="note small" style="margin-top:8px;word-break:break-all">Can't scan? Enter this key: ${esc(r.totp.secret)}</p><label for="mfa-v">Code</label><input id="mfa-v" inputmode="numeric" maxlength="6"><button class="btn pri" style="margin-top:12px" data-mfaverify="${r.id}">Confirm</button>`;
      t.remove(); }catch(x){ toast(x.message); busy(t,false); } }
  if(t.dataset.mfaverify){ busy(t,true); try{ const ch=await q(sb.auth.mfa.challenge({factorId:t.dataset.mfaverify})); await q(sb.auth.mfa.verify({factorId:t.dataset.mfaverify,challengeId:ch.id,code:$('#mfa-v').value.trim()})); toast('2-step sign-in is on.'); pSecurity(); }catch(x){ toast(x.message); busy(t,false); } }
  if(t.dataset.mfaoff){ if(!confirm('Turn off 2-step sign-in? Your account will be easier to break into.')) return; try{ await q(sb.auth.mfa.unenroll({factorId:t.dataset.mfaoff})); toast('Turned off.'); pSecurity(); }catch(x){ toast(x.message); } }
});

/* ---------- access log ---------- */
async function pActivity(){
  shell('activity', spin(), {top:pageTop('Access log')});
  const r = await rpc('clinic_activity',{p_clinic:S.clinic.id});
  shell('activity', `<p class="note" style="margin-bottom:12px">The last 200 actions at your clinic. Keep this for your Data Protection Act records.</p>
   <div class="list">${r.map(l=>`<div class="li"><span class="tile">${I('log')}</span><div class="grow"><div class="t">${esc(l.action)}${l.patient?' · '+esc(l.patient)+' <span class="light">'+esc(l.file_no)+'</span>':''}</div><div class="s">${esc(l.who)} · ${dl(l.at)}, ${tl(l.at)}${l.detail?' · '+esc(l.detail):''}</div></div></div>`).join('')||'<div class="empty">Nothing yet.</div>'}</div>`, {top:pageTop('Access log')});
}

/* ---------- shared clicks ---------- */
document.addEventListener('click', async e => {
  if(!location.hash.startsWith('#app')) return;
  const t=e.target.closest('[data-go],[data-file],[data-st],[data-co],[data-new],[data-ttab],[data-cview],[data-cnav],[data-cprov],[data-pf],[data-dr],[data-inv],[data-tpl],[data-tplnew]'); if(!t) return;
  const d=t.dataset;
  if(d.go){ if(d.go==='signout'){ await sb.auth.signOut(); S.clinics=[]; location.hash=''; return; }
    if(d.go==='switch'){ const s=sheet(`${sheetHead('Switch clinic')}<div class="list">${S.clinics.map(c=>`<button class="li" data-sw="${c.id}"><div class="grow"><div class="t">${esc(c.name)}</div><div class="s">${ROLE[c.role]}</div></div>${c.id===S.clinic.id?I('check'):''}</button>`).join('')}</div>`); s.onclick=async ev=>{const b=ev.target.closest('[data-sw]'); if(!b) return; LS.set('docket.clinic',b.dataset.sw); closeSheet(); await loadClinic(); route();}; return; }
    if(d.go.startsWith('patients?')){ UI.pf=new URLSearchParams(d.go.split('?')[1]).get('f'); location.hash='#app/patients'; return; }
    location.hash='#app/'+d.go; return; }
  if(d.file){ UI.ftab='profile'; location.hash='#app/file/'+d.file; return; }
  if(d.st){ t.disabled=true; try{ await rpc('set_status',{p_appt:d.id,p_status:d.st}); toast({arrived:'Marked arrived.',with_doctor:'Sent in to the doctor.',no_show:'Marked no-show.',cancelled:'Cancelled.',done:'Marked seen.'}[d.st]); route(); if(d.st==='cancelled') offerWaitlist(d.id); }catch(x){ toast(x.message); t.disabled=false; } return; }
  if(d.co){ return checkoutSheet(d.co); }
  if(d.new){ if(d.new==='bookfile') return bookSheet('book',{id:UI.D.file.id,full_name:UI.D.file.full_name,file_no:UI.D.file.file_no,phone:UI.D.file.phone}); return bookSheet(d.new); }
  if(d.ttab){ UI.ttab=d.ttab; return pToday(); }
  if(d.cview){ UI.cview=d.cview; return pCalendar(); }
  if(d.cnav!=null){ const n=+d.cnav; UI.cday = n===0?today():addDays(UI.cday, n*(UI.cview==='week'?7:1)); return pCalendar(); }
  if(d.cprov!=null){ UI.cprov=d.cprov; return pCalendar(); }
  if(d.pf){ UI.pf=d.pf; UI.pqFocus=0; if(location.hash!=='#app/patients') location.hash='#app/patients'; else pPatients(); return; }
  if(d.dr){ UI.dr=d.dr; return pDashboard(); }
  if(d.inv){ closeSheet(); location.hash='#app/invoice/'+d.inv; return; }
  if(d.tpl){ return tplEditor(d.tpl); }
  if(t.hasAttribute('data-tplnew')) return tplEditor(null);
});

async function staffRoute(h){
  if(!S.session) return staffAuth('in');
  document.body.classList.remove('paywall');
  if(h.split('/')[1]==='admin') return pAdmin();
  if(S.isAdmin===undefined){ S.isAdmin=false; rpc('is_admin').then(v=>{ S.isAdmin=!!v; }).catch(()=>{}); }
  if(!S.clinic){ try{ await loadClinic(); }catch(e){ if(/MFA|code/.test(e.message)) return; toast(e.message); } }
  if(!S.clinic) return onboarding();
  const [, page, arg] = h.split('/');
  if(!S.ps || S.ps._for!==S.clinic.id || page==='plan' || !page || page==='today'){ await loadPlan(); if(S.ps) S.ps._for=S.clinic.id; }
  if(S.ps && !S.ps.active) return pPlan();
  try{
    if(!page || page==='today') return await pToday();
    if(page==='calendar') return await pCalendar();
    if(page==='patients') return await pPatients();
    if(page==='file') return await pFile(arg);
    if(page==='inbox') return await pInbox(arg);
    if(page==='plan') return await pPlan();
    if(page==='desk') return await pDesk();
    if(page==='waitlist') return await pWaitlist();
    if(page==='invoice') return await invoiceView(arg);
    if(page==='dashboard') return await pDashboard();
    if(page==='more') return pMore();
    if(page==='forms') return pForms();
    if(page==='team') return pTeam();
    if(page==='settings') return await pSettings(arg);
    if(page==='activity') return await pActivity();
    return await pToday();
  }catch(e){ shell(page||'today', `<div class="card flat empty"><div class="tile">${I('alert')}</div>${esc(e.message)}<div style="margin-top:12px"><button class="btn sm" onclick="route()">Try again</button></div></div>`); }
}

function getGeo(cb){
  if(!navigator.geolocation) return toast('Location is not available on this device.');
  toast('Getting your location');
  navigator.geolocation.getCurrentPosition(p=>cb({lat:+p.coords.latitude.toFixed(6),lng:+p.coords.longitude.toFixed(6)}), ()=>toast('Location was not allowed. Allow it in your browser settings and try again.'), {enableHighAccuracy:true,timeout:15000});
}
document.addEventListener('click', async e => {
  const t=e.target.closest('[data-pved]'); if(!t) return;
  const p=S.providers.find(x=>x.id===t.dataset.pved);
  const s=sheet(`${sheetHead('Doctor profile')}<p class="note">This is what patients see in the directory.</p>
   <label for="pe-n">Name</label><input id="pe-n" value="${esc(p.name)}">
   <div class="grid2"><div><label for="pe-sp">Specialty</label><select id="pe-sp">${SPECIALTIES.map(x=>`<option ${p.specialty===x?'selected':''}>${x}</option>`).join('')}</select></div><div><label for="pe-t">Title</label><input id="pe-t" value="${esc(p.title||'')}" placeholder="Consultant paediatrician"></div>
   <div><label for="pe-y">Years of experience</label><input id="pe-y" type="number" min="0" max="70" value="${p.years_exp??''}"></div><div><label for="pe-l">Languages</label><input id="pe-l" value="${esc(p.languages||'')}" placeholder="English, Spanish"></div></div>
   <label for="pe-b">About <span class="optl">(short)</span></label><textarea id="pe-b" maxlength="400" placeholder="Family doctor with a special interest in diabetes care.">${esc(p.bio||'')}</textarea>
   <button class="btn pri wide" style="margin-top:16px" id="pe-go">Save profile</button>`);
  s.querySelector('#pe-go').onclick=async ev=>{ const n=s.querySelector('#pe-n').value.trim(); if(n.length<2) return toast('Enter a name.'); busy(ev.currentTarget,true);
    try{ await q(sb.from('providers').update({name:n,specialty:s.querySelector('#pe-sp').value,title:s.querySelector('#pe-t').value.trim()||null,years_exp:s.querySelector('#pe-y').value?+s.querySelector('#pe-y').value:null,languages:s.querySelector('#pe-l').value.trim()||null,bio:s.querySelector('#pe-b').value.trim()||null}).eq('id',p.id)); await loadClinic(); closeSheet(); toast('Profile saved.'); pTeam(); }catch(x){ toast(x.message); busy(ev.currentTarget,false); } };
});

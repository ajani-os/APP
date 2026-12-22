/* ============ Patient side ============ */
const BK = {};
function saveVisit(tok, info){ const v = LS.get('docket.visits',[]).filter(x=>x.token!==tok); v.unshift({token:tok,...info}); LS.set('docket.visits',v.slice(0,30)); }

async function clinicPage(slug, qs){
  qs = qs || new URLSearchParams();
  app.innerHTML = spin();
  let C; try{ C = await rpc('clinic_public',{p_slug:slug}); }catch(e){ app.innerHTML=`<div class="wrap"><div class="empty">${esc(e.message)}</div></div>`; return; }
  if(!C){ app.innerHTML=`<div class="wrap"><div class="empty"><div class="tile">${I('alert')}</div><h2>Clinic not found</h2><p style="margin-top:6px">Check the link the clinic sent you.</p></div></div>`; return; }
  if(BK.slug!==slug) Object.assign(BK,{slug,step:0,type:null,prov:null,day:null,time:null,who:'me',p:{},a:{},consent:false,mk:false,wa:false,walkin:false});
  BK.src = qs.get('src')==='qr' ? 'qr' : (qs.get('src')==='request' || UI.fromDir) ? 'directory' : (BK.src||'link');
  if(qs.get('req')) BK.reqProv = qs.get('prov');
  BK.C = C;
  if(C.providers.length===1) BK.prov = C.providers[0].id;
  if(UI.handoff && UI.handoff.slug===slug){ Object.assign(BK,{prov:UI.handoff.prov,type:UI.handoff.type,day:UI.handoff.day,time:UI.handoff.time,step:3,walkin:false}); UI.handoff=null; }
  if(C.clinic.mode==='request'){ BK.C=C; return requestPage(C, qs.get('prov')); }
  if(S.session && !BK.prefilled){ try{ const pr = await q(sb.from('profiles').select('*').eq('id',S.session.user.id).maybeSingle()); if(pr) BK.p = {...pr, emergency: [pr.emergency_name,pr.emergency_phone].filter(Boolean).join(' ')}; else BK.p.email = S.session.user.email; }catch(e){} BK.prefilled=1; }
  bookRender();
}

function hoursText(H){
  const W=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], t=s=>{const [h,m]=s.split(':');const d=new Date(2000,0,1,+h,+m);return d.toLocaleTimeString('en-US',{hour:'numeric',minute:m==='00'?undefined:'2-digit'}).toLowerCase().replace(' ','')};
  return H.map(h=>`<div class="row between small" style="padding:4px 0"><span>${W[h.weekday]}</span><span class="${h.closed?'note':''}">${h.closed?'Closed':t(h.opens)+' to '+t(h.closes)}</span></div>`).join('');
}

function bookRender(){
  const C = BK.C, c = C.clinic, step = BK.step;
  const type = C.types.find(t=>t.id===BK.type), prov = C.providers.find(p=>p.id===BK.prov);
  const top = `<div class="top clear"><button class="iconbtn" data-bk="back" aria-label="Back">${I('back')}</button><div class="grow"><div class="ttl">${esc(c.name)}</div></div><span class="chip glass">${BK.walkin?'Check in':'Step '+step+' of 5'}</span></div>`;
  const bar = n => `<div class="steps">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</div>`;
  let body = '';
  if(!c.open){ app.innerHTML = top+`<div class="wrap"><div class="empty"><div class="tile">${I('phone')}</div><h2>Online booking is paused</h2><p style="margin-top:6px">Please call ${esc(c.name)}${c.phone?' at <a href="tel:'+esc(c.phone)+'">'+esc(c.phone)+'</a>':''} to book.</p></div></div>`; return; }
  if(step===0){
    app.innerHTML = `<div class="top clear"><a class="iconbtn" href="#find" aria-label="All doctors">${I('back')}</a><span class="grow"></span>${acctBtn()}</div>
    <div class="wrap">
      <div class="orbart" style="margin-top:4px">${PULSE}<div class="in" style="padding-top:30px"><span class="chip glass">${I('pin')} ${esc([c.area,c.parish].filter(Boolean).join(', ')||'Jamaica')}</span>
        <h1 class="disp" style="margin-top:16px;font-size:40px">${esc(c.name)}</h1>
        ${c.about?`<p class="note" style="margin-top:10px;max-width:420px">${esc(c.about)}</p>`:''}
        ${BK.src==='qr'?`<div class="qrpick"><button class="qrbig pri" data-bk="walkin"><span>${I('door')}</span><b>I'm at the clinic now</b><small>Check in and fill in your form</small></button><button class="qrbig" data-bk="start"><span>${I('cal')}</span><b>Book for another day</b><small>Pick a time that suits you</small></button></div>`
          :`<div class="row" style="margin-top:18px;flex-wrap:wrap"><button class="btn pri" data-bk="start">${I('cal')} Book a visit</button>${c.phone?`<a class="btn" href="tel:${esc(c.phone)}">${I('phone')} Call</a>`:''}</div>`}</div></div>
      <div class="sh"><h2>Doctors</h2></div>
      <div class="docs">${C.providers.map((p,i)=>`<a class="doc ${i===0?'feat':''}" href="#d/${p.id}" style="min-height:170px"><div class="sp">${esc(p.specialty||p.title||'')}</div><div class="nm">${esc(p.name)}</div><div class="ft"><span class="note">See times</span>${AV(p.name)}</div></a>`).join('')}</div>
      <div class="sh"><h2>Visits and prices</h2></div>
      <div class="list">${C.types.map(t=>`<div class="li"><div class="grow"><div class="t">${esc(t.name)}</div><div class="s">${t.duration_min} min</div></div><span style="font-size:17px">${money(t.price_jmd)}</span></div>`).join('')}</div>
      <div class="grid2" style="margin-top:14px">
        <div class="card flat"><h3>Opening hours</h3><div style="margin-top:8px">${hoursText(C.hours)}</div></div>
        <div class="card flat"><h3>Find us</h3><p class="note" style="margin-top:8px">${esc([c.address,c.parish].filter(Boolean).join(', '))||'Address not listed'}</p>
          <div class="row" style="margin-top:12px;flex-wrap:wrap">${c.address||c.lat!=null?`<a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${c.lat!=null?c.lat+','+c.lng:encodeURIComponent(c.name+' '+(c.address||'')+' '+(c.parish||'')+' Jamaica')}">${I('pin')} Directions</a>`:''}${c.phone?`<a class="btn sm" href="tel:${esc(c.phone)}">${I('phone')} Call</a>`:''}</div></div>
      </div>${FOOT()}</div>`;
    return;
  }
  if(step===1){
    if(BK.walkin && !BK.prov && C.providers.length>1) BK.prov='any';
    body = `${bar(1)}<h1 class="disp" style="font-size:38px">What do<br>you <b>need?</b></h1><p class="note" style="margin-top:6px">Pick the type of visit${C.providers.length>1?' and your doctor':''}.</p>
    <div style="margin-top:18px">${C.types.map(t=>`<button class="opt" data-type="${t.id}" aria-pressed="${BK.type===t.id}"><span class="rad"></span><span class="grow"><b>${esc(t.name)}</b><span class="note" style="display:block">${t.duration_min} min${t.deposit&&!BK.walkin?' · '+money(t.deposit)+' deposit to hold your time':''}</span></span><b>${money(t.price_jmd)}</b></button>`).join('')}</div>
    ${C.providers.length>1?`<label>Doctor</label><div class="pills">${BK.walkin?`<button class="pill" data-prov="any" aria-pressed="${BK.prov==='any'}">Whoever is free</button>`:''}${C.providers.map(p=>`<button class="pill" data-prov="${p.id}" aria-pressed="${BK.prov===p.id}">${esc(p.name)}</button>`).join('')}</div>`:''}
    <div class="footbar"><button class="btn pri wide" data-bk="next" ${BK.type&&BK.prov?'':'disabled'}>${BK.walkin?'Continue':'Choose a time'}</button></div>`;
  }
  if(step===2){
    const days=[]; for(let i=0;i<21;i++){ const d=addDays(today(),i); const h=C.hours.find(x=>x.weekday===dow(d)); days.push({d,closed:!h||h.closed}); }
    if(!BK.day){ const f=days.find(x=>!x.closed); BK.day=f&&f.d; }
    body = `${bar(2)}<h1 class="disp" style="font-size:38px">Pick a <b>time</b></h1><p class="note" style="margin-top:6px">${esc(type?.name||'')} with ${esc(prov?.name||'')}</p>
    <div class="daystrip" style="margin-top:18px">${days.map(x=>`<button class="day" data-day="${x.d}" aria-pressed="${BK.day===x.d}" ${x.closed?'disabled':''}><span>${fmt(x.d+'T12:00:00-05:00',{weekday:'short'})}</span><b>${+x.d.slice(8)}</b><span>${fmt(x.d+'T12:00:00-05:00',{month:'short'})}</span></button>`).join('')}</div>
    <div id="slots" style="margin-top:16px">${spin()}</div>
    <p class="center note small" style="margin-top:18px">Can't find a time that works? <a href="#" data-bk="waitlist">Join the waitlist</a> and we'll email you if one opens.</p>
    <div class="footbar"><button class="btn pri wide" data-bk="next" ${BK.time?'':'disabled'}>Continue</button></div>`;
  }
  if(step===3){
    const p=BK.p, child=BK.who==='child';
    body = `${bar(3)}<h1 class="disp" style="font-size:38px">${child?'Your child\'s <b>details</b>':'Your <b>details</b>'}</h1><p class="note" style="margin-top:6px">The clinic matches you to your file by your email.</p>${S.session?'':`<a class="banner green" href="#login" style="text-decoration:none">${I('user')}<div><b>Have an account?</b> Sign in and your details fill in for you.</div></a>`}
    <div class="seg" style="margin-top:16px"><button data-who="me" aria-pressed="${!child}">For me</button><button data-who="child" aria-pressed="${child}">For my child</button></div>
    ${child?`<label for="f-g">Your name (parent or guardian)</label><input id="f-g" data-p="guardian_name" value="${esc(p.guardian_name||'')}" autocomplete="name">`:''}
    <label for="f-n">${child?'Child\'s full name':'Full name'}</label><input id="f-n" data-p="full_name" value="${esc(p.full_name||'')}" autocomplete="${child?'off':'name'}">
    <label for="f-d">Date of birth</label><input id="f-d" type="date" data-p="dob" value="${esc(p.dob||'')}" max="${today()}">
    <label for="f-s">Sex <span class="optl">(optional)</span></label><select id="f-s" data-p="sex"><option value="">Prefer not to say</option>${['Female','Male'].map(x=>`<option ${p.sex===x?'selected':''}>${x}</option>`).join('')}</select>
    <label for="f-p">${child?'Your phone number':'Phone number'}</label><input id="f-p" type="tel" data-p="phone" value="${esc(p.phone||'')}" placeholder="876 555 0123" autocomplete="tel">
    <label for="f-e">Email <span class="optl">(used to find your file and send your receipt)</span></label><input id="f-e" type="email" data-p="email" value="${esc(p.email||'')}" autocomplete="email">
    <div class="footbar"><button class="btn pri wide" data-bk="next">Continue to form</button></div>`;
  }
  if(step===4){
    const f = type?.form, fields = f?.fields||[];
    body = `${bar(4)}<h1>${esc(f?.name||'A few questions')}</h1><p class="note" style="margin-top:6px">Only the doctor and clinic manager can see your answers.</p>
    <div style="margin-top:8px">${fields.length?fields.map(fieldHtml).join(''):`<label for="f-r">Reason for your visit</label><textarea id="f-r" data-a="reason">${esc(BK.a.reason||'')}</textarea>`}</div>
    <div class="footbar"><button class="btn pri wide" data-bk="next">Continue</button></div>`;
  }
  if(step===5){
    const sigOk = (BK.sig||'').trim().length>1;
    body = `${bar(5)}<h1 class="disp" style="font-size:38px">Review and <b>sign</b></h1>
    <div class="summary" style="margin-top:16px"><div class="tile">${I(BK.walkin?'door':'cal')}</div><div class="grow"><b>${esc(type.name)}</b><div class="note">${BK.walkin?'Today, checking in now'+(prov?' · '+esc(prov.name):''):dlong(BK.time)+', '+tl(BK.time)+' · '+esc(prov.name)}</div></div><b>${money(type.price_jmd)}</b></div>
    ${type.deposit&&!BK.walkin?`<div class="banner">${I('receipt')}<div>A <b>${money(type.deposit)}</b> deposit holds this time. You'll get the payment link in your confirmation.</div></div>`:''}
    <div class="summary"><div class="tile">${I('user')}</div><div class="grow"><b>${esc(BK.p.full_name)}</b><div class="note">Born ${dobFmt(BK.p.dob)} · ${esc(BK.p.phone)}</div></div><button class="btn sm ghost" data-bk="goto3">Edit</button></div>
    <label class="check"><input type="checkbox" id="cn" ${BK.consent?'checked':''}><span>I agree to share these details and my form answers with <b>${esc(c.name)}</b> so they can care for me, as set out in the <a href="#privacy" target="_blank">privacy notice</a>.</span></label>
    <label class="check"><input type="checkbox" id="wa" ${BK.wa?'checked':''}><span>${esc(c.name)} can message me on WhatsApp about my visits. <span class="note">Optional.</span></span></label>
    <label class="check"><input type="checkbox" id="mk" ${BK.mk?'checked':''}><span>Send me occasional health updates and offers from this clinic. <span class="note">Optional. You can stop any time.</span></span></label>
    <label for="sig">Sign by typing your full name</label><input id="sig" value="${esc(BK.sig||'')}" placeholder="${esc(BK.p.guardian_name||BK.p.full_name||'')}" autocomplete="off">
    <p class="hint">Typing your name here counts as your signature on today's form.</p>
    <div class="footbar"><button class="btn pri wide" data-bk="book" ${BK.consent&&sigOk?'':'disabled'}>${BK.walkin?'Check me in':'Confirm booking'}</button></div>`;
  }
  app.innerHTML = top + `<div class="wrap">${body}</div>`;
  if(step===2) loadSlots();
}

function fieldHtml(f){
  const v = BK.a[f.key] ?? profileFill(f) ?? '';
  const id = 'q_'+f.key, req = f.required?'':' <span class="optl">(optional)</span>';
  const lab = `<label for="${id}">${esc(f.label)}${req}</label>`, hint = f.hint?`<p class="hint">${esc(f.hint)}</p>`:'';
  if(f.type==='textarea') return lab+`<textarea id="${id}" data-a="${esc(f.key)}">${esc(v)}</textarea>`+hint;
  if(f.type==='yesno') return lab+`<div class="yn" data-yn="${esc(f.key)}">${['Yes','No'].map(o=>`<button type="button" aria-pressed="${v===o}">${o}</button>`).join('')}</div>`+hint;
  if(f.type==='choice') return lab+`<select id="${id}" data-a="${esc(f.key)}"><option value="">Choose one</option>${(f.options||[]).map(o=>`<option ${v===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`+hint;
  if(f.type==='date') return lab+`<input id="${id}" type="date" data-a="${esc(f.key)}" value="${esc(v)}">`+hint;
  if(f.type==='number') return lab+`<input id="${id}" inputmode="decimal" data-a="${esc(f.key)}" value="${esc(v)}">`+hint;
  return lab+`<input id="${id}" data-a="${esc(f.key)}" value="${esc(v)}">`+hint;
}
function profileFill(f){ const p=BK.p; if(!f.profile) return null; if(f.profile==='emergency') return p.emergency||null; return p[f.profile]||null; }

async function loadSlots(){
  const box=$('#slots'); if(!box) return;
  if(!BK.day){ box.innerHTML='<div class="empty">No open days in the next 3 weeks. Please call the clinic.</div>'; return; }
  try{
    const sl = await rpc('free_slots',{p_slug:BK.slug,p_provider:BK.prov,p_type:BK.type,p_day:BK.day});
    if(!sl.length){ box.innerHTML='<div class="empty">No times left on this day. Try another day.</div>'; return; }
    const parts={Morning:[],Afternoon:[],Evening:[]}; sl.forEach(t=>{const h=+fmt(t,{hour:'numeric',hour12:false}); (h<12?parts.Morning:h<17?parts.Afternoon:parts.Evening).push(t)});
    box.innerHTML = Object.entries(parts).filter(([,v])=>v.length).map(([k,v])=>`<h3 style="margin:14px 0 10px" class="note">${k}</h3><div class="times">${v.map(t=>`<button class="time" data-time="${t}" aria-pressed="${BK.time===t}">${tl(t)}</button>`).join('')}</div>`).join('');
  }catch(e){ box.innerHTML=`<div class="empty">${esc(e.message)}</div>`; }
}

function collect(){
  $$('[data-p]').forEach(el=>BK.p[el.dataset.p]=el.value.trim());
  $$('[data-a]').forEach(el=>BK.a[el.dataset.a]=el.value.trim());
  const s=$('#sig'); if(s) BK.sig=s.value;
}
function validStep(){
  const p=BK.p;
  if(BK.step===3){
    if(BK.who==='child' && (p.guardian_name||'').length<2) return 'Enter your name as parent or guardian.';
    if((p.full_name||'').split(/\s+/).length<2) return 'Enter first and last name.';
    if(!p.dob) return 'Enter the date of birth.';
    if((p.phone||'').replace(/\D/g,'').length<7) return 'Enter a phone number the clinic can reach.';
    if(!/^\S+@\S+\.\S+$/.test(p.email||'')) return 'Enter your email. The clinic uses it to find your file and send your receipt.';
  }
  if(BK.step===4){
    const f=BK.C.types.find(t=>t.id===BK.type)?.form; const miss=(f?.fields||[]).find(x=>x.required && !(BK.a[x.key]||'').trim());
    if(miss) return 'Please answer: '+miss.label;
  }
  return null;
}

document.addEventListener('input', e => {
  if(!location.hash.startsWith('#c/')) return;
  if(e.target.id==='sig'){ BK.sig=e.target.value; const b=$('[data-bk=book]'); if(b) b.disabled=!(BK.consent && BK.sig.trim().length>1); }
});
document.addEventListener('change', e => {
  if(!location.hash.startsWith('#c/')) return;
  if(e.target.id==='cn'||e.target.id==='mk'||e.target.id==='wa'){ BK.consent=$('#cn').checked; BK.mk=$('#mk').checked; BK.wa=$('#wa').checked; const b=$('[data-bk=book]'); if(b) b.disabled=!(BK.consent && (BK.sig||$('#sig').value||'').trim().length>1); }
});
document.addEventListener('click', async e => {
  if(!location.hash.startsWith('#c/')) return;
  const t = e.target.closest('button,[data-bk]'); if(!t) return;
  if(t.dataset.type){ BK.type=t.dataset.type; BK.time=null; return bookRender(); }
  if(t.dataset.prov){ BK.prov=t.dataset.prov; BK.time=null; return bookRender(); }
  if(t.dataset.day){ BK.day=t.dataset.day; BK.time=null; $$('.day').forEach(d=>d.setAttribute('aria-pressed',d.dataset.day===BK.day)); $('[data-bk=next]').disabled=true; return loadSlots(); }
  if(t.dataset.time){ BK.time=t.dataset.time; $$('.time').forEach(d=>d.setAttribute('aria-pressed',d.dataset.time===BK.time)); $('[data-bk=next]').disabled=false; return; }
  if(t.dataset.who){ collect(); if(t.dataset.who!==BK.who){ BK.who=t.dataset.who; if(BK.who==='child'){ BK.p={guardian_name:BK.p.full_name||'',phone:BK.p.phone,email:BK.p.email}; } else { BK.p={full_name:BK.p.guardian_name||'',phone:BK.p.phone,email:BK.p.email}; } } return bookRender(); }
  const yn = t.closest('[data-yn]'); if(yn){ BK.a[yn.dataset.yn]=t.textContent; yn.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===t)); return; }
  const a = t.dataset.bk; if(!a) return;
  if(a==='back'){ collect(); if(BK.step===0) location.hash=''; else { BK.step = (BK.walkin && BK.step===3) ? 1 : BK.step-1; if(BK.step===0) BK.walkin=false; bookRender(); } window.scrollTo(0,0); return; }
  if(a==='start'){ BK.walkin=false; if(BK.prov==='any') BK.prov=BK.C.providers.length===1?BK.C.providers[0].id:null; BK.step=1; bookRender(); return; }
  if(a==='walkin'){ BK.walkin=true; BK.time=null; BK.step=1; bookRender(); return; }
  if(a==='waitlist'){ e.preventDefault(); collect(); return waitlistJoin(); }
  if(a==='goto3'){ collect(); BK.step=3; bookRender(); return; }
  if(a==='next'){ collect(); const err=validStep(); if(err) return toast(err); BK.step = (BK.walkin && BK.step===1) ? 3 : BK.step+1; bookRender(); window.scrollTo(0,0); return; }
  if(a==='book'){
    collect(); busy(t,true);
    const p={...BK.p}; const em=(BK.a.emergency||'').trim();
    ['allergies','medications','insurance'].forEach(k=>{ if(BK.a[k]) p[k]=BK.a[k]; }); if(em){ p.emergency_name=em; }
    try{
      const walk=BK.walkin;
      const r = await rpc('book_visit',{p_slug:BK.slug,p_provider:BK.prov==='any'?null:BK.prov,p_type:BK.type,p_start:walk?null:BK.time,p_patient:p,p_answers:BK.a,p_signature:BK.sig,p_consent:BK.consent,p_marketing:BK.mk,p_reason:BK.a.reason||null,p_src:BK.src||'link',p_walkin:!!walk,p_wa_consent:!!BK.wa});
      const type=BK.C.types.find(x=>x.id===BK.type);
      saveVisit(r.token,{clinic:BK.C.clinic.name,visit:type.name,starts_at:walk?new Date().toISOString():BK.time,patient:BK.p.full_name});
      const slug=BK.slug; Object.keys(BK).forEach(k=>delete BK[k]);
      location.hash = '#v/'+r.token+(walk?'/in':'/new');
    }catch(x){ toast(x.message); busy(t,false); if(/taken/.test(x.message)){ BK.step=2; BK.time=null; bookRender(); } }
  }
});

/* ---------- free listing: request a booking ---------- */
function requestPage(C, provId){
  const c=C.clinic;
  app.innerHTML = `<div class="top clear"><button class="iconbtn" onclick="history.length>1?history.back():location.hash='#find'" aria-label="Back">${I('back')}</button><span class="grow"></span>${acctBtn()}</div>
  <div class="wrap">
    <div class="orbart sm" style="margin-top:4px">${PULSE}<div class="in" style="padding-top:26px"><span class="chip glass">${I('pin')} ${esc([c.area,c.parish].filter(Boolean).join(', ')||'Jamaica')}</span>
      <h1 class="disp" style="margin-top:14px;font-size:38px">Request a visit at<br><b>${esc(c.name)}</b></h1>
      <p class="note" style="margin-top:8px">Send your details and the clinic will contact you with a time.</p></div></div>
    <div class="card" style="margin-top:14px">
      <label for="rq-n" style="margin-top:0">Full name</label><input id="rq-n" autocomplete="name" value="${esc(BK.p?.full_name||'')}">
      <div class="grid2"><div><label for="rq-p">Phone</label><input id="rq-p" type="tel" autocomplete="tel" placeholder="876 555 0123" value="${esc(BK.p?.phone||'')}"></div><div><label for="rq-e">Email <span class="optl">(optional)</span></label><input id="rq-e" type="email" autocomplete="email" value="${esc(BK.p?.email||'')}"></div></div>
      ${C.providers.length?`<label for="rq-d">Doctor</label><select id="rq-d"><option value="">Any doctor</option>${C.providers.map(p=>`<option value="${p.id}" ${provId===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select>`:''}
      ${C.types.length?`<label for="rq-t">Visit</label><select id="rq-t"><option value="">Not sure</option>${C.types.map(t=>`<option value="${t.id}">${esc(t.name)} · ${money(t.price_jmd)}</option>`).join('')}</select>`:''}
      <label for="rq-w">When suits you?</label><input id="rq-w" placeholder="For example: Friday morning, or after 4pm on weekdays">
      <label for="rq-o">Anything the clinic should know? <span class="optl">(optional)</span></label><textarea id="rq-o" placeholder="Reason for the visit"></textarea>
      <label class="check" style="margin-top:12px"><input type="checkbox" id="rq-wa" checked><span>${esc(c.name)} can contact me on WhatsApp about this request.</span></label>
      <button class="btn pri wide" style="margin-top:16px" id="rq-go">${I('inbox')} Send request</button>
      <p class="note small center" style="margin-top:10px">Free. Your details go only to ${esc(c.name)}.</p>
    </div>
    ${c.phone?`<p class="center note" style="margin-top:14px">In a hurry? <a href="tel:${esc(c.phone)}">Call ${esc(c.phone)}</a></p>`:''}
    ${FOOT()}</div>`;
  $('#rq-go').onclick = async ev => {
    const v=id=>($('#'+id)?.value||'').trim();
    if(v('rq-n').split(/\s+/).length<2) return toast('Enter your first and last name.');
    if(v('rq-p').replace(/\D/g,'').length<7) return toast('Enter a phone number the clinic can reach.');
    busy(ev.currentTarget,true);
    try{ await rpc('request_booking',{p_slug:c.slug,p_provider:v('rq-d')||null,p_type:v('rq-t')||null,p_name:v('rq-n'),p_phone:v('rq-p'),p_email:v('rq-e')||null,p_preferred:v('rq-w')||null,p_note:v('rq-o')||null,p_wa:$('#rq-wa').checked});
      app.querySelector('.card').innerHTML=`<div class="center" style="padding:20px 6px"><div class="okmark" style="margin:0 auto">${I('check')}</div><h2 style="margin-top:16px">Request sent</h2><p class="note" style="margin-top:6px">${esc(c.name)} will contact you on ${esc(v('rq-p'))} with a time.</p><a class="btn" style="margin-top:16px" href="#find">Find another doctor</a></div>`; }
    catch(e){ toast(e.message); busy(ev.currentTarget,false); }
  };
}
function waitlistJoin(){
  const C=BK.C, prov=C.providers.find(p=>p.id===BK.prov), type=C.types.find(t=>t.id===BK.type);
  const s=sheet(`${sheetHead('Join the waitlist')}<p class="note">We'll email you if a time opens${prov?' with '+esc(prov.name):''}${type?' for a '+esc(type.name.toLowerCase()):''}. The first person to book gets it.</p>
    <label for="wj-n">Full name</label><input id="wj-n" value="${esc(BK.p.full_name||'')}" autocomplete="name">
    <div class="grid2"><div><label for="wj-e">Email</label><input id="wj-e" type="email" value="${esc(BK.p.email||'')}" autocomplete="email"></div><div><label for="wj-p">Phone <span class="optl">(optional)</span></label><input id="wj-p" type="tel" value="${esc(BK.p.phone||'')}"></div></div>
    <button class="btn pri wide" style="margin-top:16px" id="wj-go">Join waitlist</button>`);
  s.querySelector('#wj-go').onclick=async ev=>{ busy(ev.currentTarget,true);
    try{ await rpc('join_waitlist',{p_slug:BK.slug,p_provider:BK.prov&&BK.prov!=='any'?BK.prov:null,p_type:BK.type||null,p_name:s.querySelector('#wj-n').value,p_phone:s.querySelector('#wj-p').value,p_email:s.querySelector('#wj-e').value}); closeSheet(); toast("You're on the waitlist. We'll email you if a time opens."); }
    catch(e){ toast(e.message); busy(ev.currentTarget,false); } };
}

/* ---------- visit page ---------- */
async function visitPage(tok, isNew, isIn){
  app.innerHTML = spin();
  let V; try{ V = await rpc('visit_by_token',{p_token:tok}); }catch(e){ app.innerHTML=`<div class="wrap"><div class="empty">${esc(e.message)}</div></div>`; return; }
  if(!V){ app.innerHTML=`<div class="wrap"><div class="empty"><h2>Visit not found</h2><p>This link may be wrong. <a href="#me">My visits</a></p></div></div>`; return; }
  saveVisit(tok,{clinic:V.clinic.name,visit:V.visit,starts_at:V.starts_at,patient:V.patient});
  UI.V = V;
  const future = new Date(V.starts_at) > new Date(), live = V.status==='booked' && future;
  const ST = {booked:['Booked','blue'],arrived:['Checked in','amber'],with_doctor:['With the doctor',''],done:['Completed','grey'],no_show:['Missed','red'],cancelled:['Cancelled','red']}[V.status];
  const c = V.clinic, maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.name+' '+(c.address||'')+' '+(c.parish||'')+' Jamaica')}`;
  const inv = V.invoice;
  app.innerHTML = `<div class="top clear"><a class="iconbtn" href="#me" aria-label="My visits">${I('back')}</a><div class="ttl grow">Your visit</div></div>
  <div class="wrap">
    ${isIn?`<div class="banner green">${I('check')}<div><b>You're checked in.</b> Have a seat. Reception can see you in the queue and will call you shortly.</div></div>`:''}
    ${live&&V.deposit_due&&!V.deposit_paid&&V.deposit_link?`<div class="banner">${I('receipt')}<div class="grow"><b>Please pay your ${money(V.deposit_due)} deposit</b> to hold this time.</div><a class="btn sm pri" target="_blank" rel="noopener" href="${esc(V.deposit_link)}">Pay deposit</a></div>`:''}
    ${isNew?`<div class="banner green">${I('check')}<div><b>You're booked.</b> Your form has been sent to ${esc(c.name)}. Save this page, or find it later under My visits.</div></div>`:''}
    <div class="hero" style="margin-top:14px"><div class="row between"><span class="chip">${ST[0]}</span><span class="s small">Ref ${String(V.token).replace(/-/g,'').slice(0,6).toUpperCase()} · File ${esc(V.file_no)}</span></div>
      <h1 style="color:#fff;margin-top:14px;font-size:26px">${esc(V.visit)}</h1>
      <p class="s" style="margin-top:6px">${esc(V.provider)} · ${esc(c.name)}</p>
      <div class="row" style="margin-top:16px;gap:18px;flex-wrap:wrap"><span class="row" style="gap:8px">${I('cal')} ${dlong(V.starts_at)}</span><span class="row" style="gap:8px">${I('clock')} ${tl(V.starts_at)}</span></div></div>
    <div class="row" style="margin-top:14px;flex-wrap:wrap">
      ${live?`<button class="btn" data-v="ics">${I('cal')} Add to calendar</button>`:''}
      <a class="btn" target="_blank" rel="noopener" href="${maps}">${I('pin')} Directions</a>
      ${c.phone?`<a class="btn" href="tel:${esc(c.phone)}">${I('phone')} Call clinic</a>`:''}
    </div>
    ${inv?invoiceCard(inv,V):''}
    ${live?`<div class="sh"><h2>Need to change it?</h2></div><div class="list"><button class="li" data-v="move"><span class="tile">${I('clock')}</span><div class="grow"><div class="t">Change the time</div><div class="s">Pick another free time</div></div>${I('chev')}</button><button class="li" data-v="cancel"><span class="tile" style="background:var(--red-bg);color:var(--red)">${I('x')}</span><div class="grow"><div class="t">Cancel visit</div><div class="s">Let the clinic give the time to someone else</div></div>${I('chev')}</button></div>`:''}
    <div class="card flat" style="margin-top:18px"><h3>${esc(c.name)}</h3><p class="note" style="margin-top:6px">${esc([c.address,c.parish].filter(Boolean).join(', '))}</p>${c.phone?`<p class="note">${esc(c.phone)}</p>`:''}</div>
    ${FOOT()}
  </div>`;
}
function invoiceCard(inv,V){
  return `<div class="card" style="margin-top:16px" id="receipt"><div class="row between"><div><h3>${inv.status==='paid'?'Receipt':'Invoice'} ${esc(inv.number)}</h3><p class="note small">${dl(inv.created_at)}${inv.method?' · '+esc(inv.method):''}</p></div><span class="chip ${inv.status==='paid'?'':'amber'}">${inv.status==='paid'?'Paid':inv.status==='part'?'Part paid':'Unpaid'}</span></div>
  <table class="inv" style="margin-top:10px">${(inv.items||[]).map(i=>`<tr><td>${esc(i.name)}${(i.qty||1)!=1?' × '+i.qty:''}</td><td>${money(i.price*(i.qty||1))}</td></tr>`).join('')}
  ${+inv.discount?`<tr><td>Discount</td><td>−${money(inv.discount)}</td></tr>`:''}<tr class="tot"><td>Total</td><td>${money(inv.total)}</td></tr>
  ${+inv.insurance_cover?`<tr><td>Insurance</td><td>−${money(inv.insurance_cover)}</td></tr>`:''}<tr><td>Paid</td><td>${money(inv.paid)}</td></tr>
  <tr class="tot"><td>Balance</td><td>${money(Math.max(0,inv.total-inv.insurance_cover-inv.paid))}</td></tr></table>
  <button class="btn sm noprint" style="margin-top:12px" onclick="window.print()">${I('print')} Print or save as PDF</button></div>`;
}
function icsFor(V){
  const f = d => new Date(d).toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//MdSuite//EN','BEGIN:VEVENT',`UID:${V.token}@mdsuite`,`DTSTAMP:${f(Date.now())}`,`DTSTART:${f(V.starts_at)}`,`DTEND:${f(V.ends_at)}`,
    `SUMMARY:${V.visit} at ${V.clinic.name}`,`LOCATION:${[V.clinic.address,V.clinic.parish].filter(Boolean).join(', ')}`,`DESCRIPTION:With ${V.provider}. Manage: ${location.origin}/#v/${V.token}`,
    'BEGIN:VALARM','TRIGGER:-PT2H','ACTION:DISPLAY','DESCRIPTION:Doctor visit','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar'})); a.download='visit.ics'; a.click();
}
async function moveSheet(V){
  const days=[]; for(let i=0;i<21;i++) days.push(addDays(today(),i));
  UI.mv={day:days[0],time:null};
  const s=sheet(`${sheetHead('Change the time')}<p class="note">${esc(V.visit)} with ${esc(V.provider)}</p>
   <div class="daystrip" style="margin-top:14px">${days.map(d=>`<button class="day" data-mday="${d}" aria-pressed="${d===days[0]}"><span>${fmt(d+'T12:00:00-05:00',{weekday:'short'})}</span><b>${+d.slice(8)}</b><span>${fmt(d+'T12:00:00-05:00',{month:'short'})}</span></button>`).join('')}</div>
   <div id="mslots" style="margin-top:14px"></div><button class="btn pri wide" style="margin-top:16px" id="mgo" disabled>Move my visit</button>`,{nofocus:true});
  const load=async()=>{ const b=s.querySelector('#mslots'); b.innerHTML=spin(); const sl=await rpc('reschedule_slots',{p_token:V.token,p_day:UI.mv.day}).catch(()=>[]); b.innerHTML=sl.length?`<div class="times">${sl.map(t=>`<button class="time" data-mtime="${t}">${tl(t)}</button>`).join('')}</div>`:'<div class="empty">No free times this day.</div>'; };
  s.addEventListener('click', async e=>{ const t=e.target.closest('button'); if(!t) return;
    if(t.dataset.mday){ UI.mv.day=t.dataset.mday; UI.mv.time=null; s.querySelectorAll('[data-mday]').forEach(d=>d.setAttribute('aria-pressed',d===t)); s.querySelector('#mgo').disabled=true; load(); }
    if(t.dataset.mtime){ UI.mv.time=t.dataset.mtime; s.querySelectorAll('[data-mtime]').forEach(d=>d.setAttribute('aria-pressed',d===t)); s.querySelector('#mgo').disabled=false; }
    if(t.id==='mgo'){ busy(t,true); try{ await rpc('reschedule_by_token',{p_token:V.token,p_start:UI.mv.time}); closeSheet(); toast('Your visit has been moved.'); visitPage(V.token); }catch(x){ toast(x.message); busy(t,false); load(); } }
  });
  load();
}
document.addEventListener('click', async e => {
  const t=e.target.closest('[data-v]'); if(!t||!UI.V) return; const V=UI.V;
  if(t.dataset.v==='ics') icsFor(V);
  if(t.dataset.v==='move') moveSheet(V);
  if(t.dataset.v==='cancel'){
    const s=sheet(`${sheetHead('Cancel this visit?')}<p class="note">${esc(V.visit)} on ${dlong(V.starts_at)} at ${tl(V.starts_at)}.</p><div class="row" style="margin-top:18px"><button class="btn grow" data-close>Keep it</button><button class="btn dark grow" id="cgo">Cancel visit</button></div>`);
    s.querySelector('#cgo').onclick=async ev=>{ busy(ev.currentTarget,true); try{ await rpc('cancel_by_token',{p_token:V.token}); closeSheet(); toast('Visit cancelled.'); visitPage(V.token); }catch(x){ toast(x.message); busy(ev.currentTarget,false); } };
  }
});

/* ---------- My visits ---------- */
async function mePage(){
  const saved = LS.get('docket.visits',[]);
  let acct = [], sharing = [];
  if(S.session && !S.clinics.length){ try{ acct = await rpc('my_visits'); sharing = await rpc('my_sharing'); }catch(e){} }
  const all = [...acct]; saved.forEach(v=>{ if(!all.find(a=>a.token===v.token)) all.push(v); });
  const up = all.filter(v=>new Date(v.starts_at)>new Date() && v.status!=='cancelled').sort((a,b)=>new Date(a.starts_at)-new Date(b.starts_at));
  const past = all.filter(v=>!up.includes(v)).sort((a,b)=>new Date(b.starts_at)-new Date(a.starts_at));
  const row = v => `<a class="li" href="#v/${v.token}"><span class="tile">${I(v.invoice?'receipt':'cal')}</span><div class="grow"><div class="t">${esc(v.visit)}</div><div class="s">${dl(v.starts_at)}, ${tl(v.starts_at)} · ${esc(v.clinic)}${v.patient?' · '+esc(firstName(v.patient)):''}</div></div>${v.status==='cancelled'?'<span class="chip red">Cancelled</span>':''}${I('chev')}</a>`;
  app.innerHTML = `<div class="top clear"><a class="brand" href="#">${BRANDMARK}</a><span class="grow"></span>${acctBtn()}</div>
  <div class="wrap">
    <h1 class="disp" style="margin-top:6px">My <b>visits</b></h1>
    <div class="sh"><h2>Upcoming</h2></div>
    ${up.length?`<div class="list">${up.map(row).join('')}</div>`:`<div class="card flat empty"><div class="tile">${I('cal')}</div>No upcoming visits.<div style="margin-top:12px"><a class="btn pri sm" href="#find">Find a doctor</a></div></div>`}
    ${past.length?`<div class="sh"><h2>Past and receipts</h2></div><div class="list">${past.map(row).join('')}</div>`:''}
    ${S.session && !S.clinics.length ? `
      <div class="sh"><h2>Clinics that hold your details</h2></div>
      ${sharing.length?`<div class="list">${sharing.map(x=>`<div class="li"><span class="tile">${I('folder')}</span><div class="grow"><div class="t">${esc(x.clinic)}</div><div class="s">File ${esc(x.file_no)} · ${esc(x.patient)}</div></div></div>`).join('')}</div>`:'<p class="note">None yet.</p>'}
      <div class="row" style="margin-top:18px;flex-wrap:wrap"><button class="btn" data-me="out">${I('logout')} Sign out</button><button class="btn danger" data-me="del">${I('trash')} Delete my account</button></div>`
    : `<div class="card flat" style="margin-top:22px"><h3>See your visits on any phone</h3><p class="note" style="margin-top:6px">Visits booked on this phone are saved here. Sign in with your email to keep them across phones.</p>
      <label for="me-e">Email</label><input id="me-e" type="email" autocomplete="email"><button class="btn pri wide" style="margin-top:12px" data-me="code">Email me a sign-in code</button></div>`}
    ${FOOT()}</div>${ptTabs('me')}`;
}
document.addEventListener('click', async e => {
  const t=e.target.closest('[data-me]'); if(!t) return; const a=t.dataset.me;
  if(a==='code'){
    const em=$('#me-e').value.trim(); if(!/^\S+@\S+\.\S+$/.test(em)) return toast('Enter your email.');
    busy(t,true);
    try{ await q(sb.auth.signInWithOtp({email:em,options:{shouldCreateUser:true,emailRedirectTo:location.origin+'/#welcome'}}));
      const s=sheet(`${sheetHead('Check your email')}<p class="note">We sent a code to ${esc(em)}. Enter it below, or tap the link in the email.</p><label for="otp">Code</label><input id="otp" inputmode="numeric" maxlength="8" autocomplete="one-time-code"><button class="btn pri wide" style="margin-top:14px" id="otpgo">Sign in</button>`);
      s.querySelector('#otpgo').onclick=async ev=>{ busy(ev.currentTarget,true); try{ await q(sb.auth.verifyOtp({email:em,token:s.querySelector('#otp').value.trim(),type:'email'})); closeSheet(); UI.signedIn=1; location.hash='#welcome'; }catch(x){ toast(x.message); busy(ev.currentTarget,false); } };
    }catch(x){ toast(x.message); } busy(t,false);
  }
  if(a==='out'){ await sb.auth.signOut(); location.hash='#me'; route(); }
  if(a==='del'){
    const s=sheet(`${sheetHead('Delete your account?')}<p class="note">This removes your ${esc(BRAND.name)} profile and sign-in. Records you already gave a clinic stay with that clinic, as the law requires. Ask the clinic directly if you want those changed.</p><div class="row" style="margin-top:18px"><button class="btn grow" data-close>Keep account</button><button class="btn dark grow" id="dgo">Delete</button></div>`);
    s.querySelector('#dgo').onclick=async ev=>{ busy(ev.currentTarget,true); try{ await rpc('delete_my_account'); await sb.auth.signOut(); LS.set('docket.visits',[]); closeSheet(); toast('Your account has been deleted.'); location.hash=''; }catch(x){ toast(x.message); busy(ev.currentTarget,false); } };
  }
});

/* ============ Directory ============ */
const FIND = { parish:LS.get('docket.parish',''), spec:'', q:'', view:'list', near:false, pos:null };
function kmBetween(a,b){ const R=6371,r=x=>x*Math.PI/180; const d1=r(b.lat-a.lat), d2=r(b.lng-a.lng); const h=Math.sin(d1/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(d2/2)**2; return 2*R*Math.asin(Math.sqrt(h)); }
const freeLabel = t => { if(!t) return ''; const d=ymd(t); return d===today()?'Today '+tl(t):d===addDays(today(),1)?'Tomorrow':fmt(t,{weekday:'short'}); };
async function findPage(){
  const qs=new URLSearchParams(location.hash.split('?')[1]||''); if(qs.get('q')!=null){ FIND.q=qs.get('q'); }
  if(!UI.findShell){ app.innerHTML = spin(); }
  let list=[], meta={specialties:[]};
  try{ [list, meta] = await Promise.all([rpc('directory',{p_parish:FIND.parish||null,p_specialty:FIND.spec||null,p_q:FIND.q||null}), UI.meta?Promise.resolve(UI.meta):rpc('directory_meta')]); UI.meta=meta; }catch(e){ app.innerHTML=`<div class="wrap"><div class="empty">${esc(e.message)}</div></div>`; return; }
  if(FIND.near && FIND.pos){ list.forEach(d=>d.km = d.lat!=null? kmBetween(FIND.pos,{lat:d.lat,lng:d.lng}) : null); list.sort((a,b)=>(a.km??1e9)-(b.km??1e9)); }
  UI.dir=list;
  const todayN = list.filter(d=>d.next_free && ymd(d.next_free)===today()).length;
  const specs = ['', ...new Set([...(meta.specialties||[]), ...SPECIALTIES.slice(0,4)])];
  const card = (d,i) => `<a class="doc ${i===0&&!FIND.q?'feat':''}" href="#d/${d.id}">
     <div><div class="sp">${esc(d.specialty)}</div><div class="yr">${esc(d.clinic)}</div>${d.mode==='request'?`<span class="free req">Request a visit</span>`:d.next_free?`<span class="free">${esc(freeLabel(d.next_free))}</span>`:''}</div>
     <div class="nm">${esc(d.name.replace(/^Dr\.?\s+/i,'Dr. '))}</div>
     <div class="ft"><div class="note">${d.km!=null&&FIND.near?d.km.toFixed(1)+' km away':esc(d.area||d.parish||'')}${d.from_price?'<br>from '+money(d.from_price):''}</div>${AV(d.name)}</div></a>`;
  app.innerHTML = `<div class="top clear"><a class="brand" href="#">${BRANDMARK}</a><span class="grow"></span>${acctBtn()}</div>
  <div class="wrap wide">
    <div class="row between" style="align-items:flex-end;flex-wrap:wrap;gap:14px;margin-top:4px">
      <h1 class="disp">Find a<br><b>doctor</b></h1>
      <div class="seg"><button data-fv="list" aria-pressed="${FIND.view==='list'}">List</button><button data-fv="map" aria-pressed="${FIND.view==='map'}">Map</button></div></div>
    <form class="searchbar" style="margin-top:18px" id="fq-f">${I('search')}<input id="fq" value="${esc(FIND.q)}" placeholder="Doctor, clinic, area or specialty" autocomplete="off" aria-label="Search"></form>
    <div class="pills" style="margin-top:12px">
      <button class="pill" data-near aria-pressed="${FIND.near}">${I('pin')} Near me</button>
      <select class="pill" id="fparish" aria-label="Parish"><option value="">All parishes</option>${PARISHES.map(p=>`<option ${FIND.parish===p?'selected':''}>${p}</option>`).join('')}</select>
      ${specs.map(s=>`<button class="pill" data-spec="${esc(s)}" aria-pressed="${FIND.spec===s}">${s?esc(s):'All'}</button>`).join('')}
    </div>
    <div class="row between" style="margin:16px 2px 10px"><span class="note">${list.length} doctor${list.length===1?'':'s'}${FIND.parish?' in '+esc(FIND.parish):''}</span>${todayN?`<span class="chip">${todayN} with times today</span>`:''}</div>
    ${FIND.view==='map'?`<div id="map"></div><p class="note small" style="margin-top:8px">Only clinics that have pinned their location show on the map.</p>`:
      list.length?`<div class="docs">${list.map(card).join('')}</div>`:`<div class="card empty"><div class="tile">${I('search')}</div>No doctors match yet. Try another area or clear the filters.<div style="margin-top:12px"><button class="btn sm" data-fclear>Clear filters</button></div></div>`}
    <div class="card" style="margin-top:22px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div class="grow"><h3>Run a clinic?</h3><p class="note">List your doctors here and take bookings online. 7 days free.</p></div><a class="btn dark" href="#pricing">See plans</a></div>
    ${FOOT()}
  </div>${ptTabs('find')}`;
  if(FIND.view==='map') drawMap(list);
}
function drawMap(list){
  const el=document.getElementById('map'); if(!el) return;
  if(!window.L){ el.innerHTML='<div class="empty">The map could not load. Check your connection.</div>'; return; }
  const pts=list.filter(d=>d.lat!=null);
  const m=L.map(el,{zoomControl:false,attributionControl:true}).setView(FIND.pos?[FIND.pos.lat,FIND.pos.lng]:[18.05,-77.1], FIND.pos?12:9);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',{attribution:'© OpenStreetMap © CARTO',maxZoom:19}).addTo(m);
  const icon=L.divIcon({className:'',html:'<div style="width:22px;height:22px;border-radius:50%;background:linear-gradient(135deg,#0B7D55,#4CC991);border:3px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.25)"></div>',iconSize:[22,22],iconAnchor:[11,11]});
  pts.forEach(d=>L.marker([d.lat,d.lng],{icon}).addTo(m).bindPopup(`<b>${esc(d.name)}</b><br>${esc(d.clinic)}<br>${esc(d.specialty)}<br><a href="#d/${d.id}">See times</a>`));
  if(pts.length>1 && !FIND.pos) m.fitBounds(pts.map(d=>[d.lat,d.lng]),{padding:[40,40]});
  if(FIND.pos) L.circleMarker([FIND.pos.lat,FIND.pos.lng],{radius:7,color:'#0D1412',fillColor:'#0D1412',fillOpacity:1}).addTo(m);
}
document.addEventListener('submit', e => { if(e.target.id==='fq-f'){ e.preventDefault(); FIND.q=$('#fq').value.trim(); history.replaceState(null,'','#find'); findPage(); } });
document.addEventListener('change', e => { if(e.target.id==='fparish'){ FIND.parish=e.target.value; LS.set('docket.parish',FIND.parish); findPage(); } });
let fqT; document.addEventListener('input', e => { if(e.target.id==='fq'){ clearTimeout(fqT); fqT=setTimeout(()=>{ FIND.q=e.target.value.trim(); const pos=e.target.selectionStart; findPage().then(()=>{ const i=$('#fq'); if(i){ i.focus(); i.setSelectionRange(pos,pos); } }); },400); } });
document.addEventListener('click', e => {
  if(!location.hash.startsWith('#find')) return;
  const t=e.target.closest('button'); if(!t) return;
  if(t.dataset.fv){ FIND.view=t.dataset.fv; findPage(); }
  if(t.dataset.spec!=null){ FIND.spec=t.dataset.spec; findPage(); }
  if(t.hasAttribute('data-fclear')){ Object.assign(FIND,{parish:'',spec:'',q:'',near:false}); LS.set('docket.parish',''); history.replaceState(null,'','#find'); findPage(); }
  if(t.hasAttribute('data-near')){
    if(FIND.near){ FIND.near=false; return findPage(); }
    if(!navigator.geolocation) return toast('Location is not available on this device. Pick a parish instead.');
    toast('Finding doctors near you');
    navigator.geolocation.getCurrentPosition(p=>{ FIND.pos={lat:p.coords.latitude,lng:p.coords.longitude}; FIND.near=true; findPage(); }, ()=>toast('Location was not allowed. Pick a parish instead.'), {timeout:10000,maximumAge:600000});
  }
});

/* ============ Doctor profile ============ */
async function doctorPage(id){
  app.innerHTML = spin();
  let D, C;
  try{ D = await rpc('doctor_public',{p_id:id}); if(D) C = await rpc('clinic_public',{p_slug:D.clinic.slug}); }catch(e){ app.innerHTML=`<div class="wrap"><div class="empty">${esc(e.message)}</div></div>`; return; }
  if(!D){ app.innerHTML=`<div class="wrap"><div class="empty"><h2>Doctor not found</h2><p style="margin-top:8px"><a href="#find">Find another doctor</a></p></div></div>`; return; }
  UI.doc={D,C,type:C.types[0]?.id,day:null,time:null};
  const c=D.clinic, nm=D.name.replace(/^Dr\.?\s+/i,'Dr. ').split(' ');
  const days=[]; for(let i=0;i<14;i++){ const d=addDays(today(),i); const h=C.hours.find(x=>x.weekday===dow(d)); days.push({d,closed:!h||h.closed}); }
  UI.doc.day = (D.next_free && ymd(D.next_free)) || days.find(x=>!x.closed)?.d;
  const maps=`https://www.google.com/maps/search/?api=1&query=${c.lat!=null?c.lat+','+c.lng:encodeURIComponent(c.name+' '+(c.address||'')+' '+(c.parish||'')+' Jamaica')}`;
  app.innerHTML = `<div class="top clear"><button class="iconbtn" onclick="history.length>1?history.back():location.hash='#find'" aria-label="Back">${I('back')}</button><span class="grow"></span><button class="iconbtn" data-share aria-label="Share">${I('link')}</button></div>
  <div class="wrap">
    <div class="orbart sm" style="margin-top:4px">${PULSE}<div class="in" style="padding-top:26px">
      <span class="chip glass">${esc(D.specialty)}</span>
      <h1 class="disp" style="margin-top:14px;font-size:42px">${esc(nm.slice(0,Math.ceil(nm.length/2)).join(' '))}<br>${esc(nm.slice(Math.ceil(nm.length/2)).join(' '))}</h1>
      <p class="note" style="margin-top:6px">${esc(D.title||'')}${D.years_exp?' · '+D.years_exp+'+ years':''}</p></div></div>
    <div class="card" style="margin-top:12px;display:grid;grid-template-columns:auto 1px 1fr;gap:16px;align-items:center">
      <div><div style="font-size:24px;letter-spacing:-.03em">${D.from_price?money(D.from_price):'Ask'}</div><div class="note small">from, per visit</div></div><i style="background:var(--line);height:40px"></i>
      <a href="${maps}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none"><div style="font-size:17px;font-weight:500">${esc(c.name)}</div><div class="note small">${esc([c.address,c.area,c.parish].filter(Boolean).join(', '))}</div></a></div>
    ${D.bio?`<p style="margin-top:16px;color:var(--ink-2)">${esc(D.bio)}</p>`:''}
    <div class="row" style="margin-top:12px;flex-wrap:wrap">${(c.insurance||[]).map(x=>`<span class="chip glass">${I('shield')} ${esc(x)}</span>`).join('')}${D.languages?`<span class="chip glass">${esc(D.languages)}</span>`:''}</div>
    <div class="sh"><h2>Visit type</h2></div>
    <div class="pills">${C.types.map(t=>`<button class="pill" data-dtype="${t.id}" aria-pressed="${UI.doc.type===t.id}">${esc(t.name)} · ${money(t.price_jmd)}</button>`).join('')}</div>
    <div class="sh"><h2>Schedule</h2><span class="note small">${D.next_free?'Next free: '+esc(freeLabel(D.next_free)):''}</span></div>
    <div class="daystrip">${days.map(x=>`<button class="day" data-dday="${x.d}" aria-pressed="${UI.doc.day===x.d}" ${x.closed?'disabled':''}><span>${fmt(x.d+'T12:00:00-05:00',{weekday:'short'})}</span><b>${+x.d.slice(8)}</b><span>${fmt(x.d+'T12:00:00-05:00',{month:'short'})}</span></button>`).join('')}</div>
    <div id="dslots" style="margin-top:12px">${spin()}</div>
    <div class="card flat" style="margin-top:20px"><h3>Opening hours</h3><div style="margin-top:8px">${hoursText(C.hours)}</div></div>
    ${FOOT()}
  </div>
  <nav class="tabbar" aria-label="Book"><a href="${maps}" target="_blank" rel="noopener" aria-label="Directions">${I('pin')}</a><button class="cta" data-dbook disabled><span class="orb">${I('cal')}</span><span class="cl">Pick a time</span></button>${c.phone?`<a href="tel:${esc(c.phone)}" aria-label="Call">${I('phone')}</a>`:''}</nav>`;
  if(D.mode==='request'){
    const ds=$('.daystrip'); if(ds){ ds.previousElementSibling?.remove(); ds.remove(); }
    $('#dslots').outerHTML=`<div class="card reqcard"><div class="tile">${I('inbox')}</div><div class="grow"><h3>Booking by request</h3><p class="note small">Send ${esc(D.name)}'s clinic a request. They'll contact you with a time.</p></div></div>`;
    const b=$('[data-dbook]'); if(b) b.outerHTML=`<a class="cta" href="#c/${esc(c.slug)}?req=1&prov=${D.id}"><span class="orb">${I('inbox')}</span><span class="cl">Request a visit</span></a>`;
    return;
  }
  loadDocSlots();
}
async function loadDocSlots(){
  const b=$('#dslots'); if(!b) return; const U=UI.doc;
  if(!U.day){ b.innerHTML='<p class="note">No open days in the next two weeks.</p>'; return; }
  b.innerHTML=spin();
  const sl = await rpc('free_slots',{p_slug:U.D.clinic.slug,p_provider:U.D.id,p_type:U.type,p_day:U.day}).catch(()=>[]);
  b.innerHTML = sl.length?`<div class="times">${sl.map(t=>`<button class="time" data-dtime="${t}" aria-pressed="${U.time===t}">${tl(t)}</button>`).join('')}</div>`:'<p class="note">No free times on this day. Try another day.</p>';
}
document.addEventListener('click', async e => {
  if(!location.hash.startsWith('#d/')) return;
  const t=e.target.closest('button'); if(!t) return; const U=UI.doc;
  if(t.dataset.dtype){ U.type=t.dataset.dtype; U.time=null; $$('[data-dtype]').forEach(x=>x.setAttribute('aria-pressed',x===t)); bookBtn(); loadDocSlots(); }
  if(t.dataset.dday){ U.day=t.dataset.dday; U.time=null; $$('[data-dday]').forEach(x=>x.setAttribute('aria-pressed',x===t)); bookBtn(); loadDocSlots(); }
  if(t.dataset.dtime){ U.time=t.dataset.dtime; $$('[data-dtime]').forEach(x=>x.setAttribute('aria-pressed',x===t)); bookBtn(); }
  if(t.hasAttribute('data-dbook')){ if(!U.time) return toast('Pick a time first.'); UI.handoff={slug:U.D.clinic.slug,prov:U.D.id,type:U.type,day:U.day,time:U.time}; location.hash='#c/'+U.D.clinic.slug; }
  if(t.hasAttribute('data-share')){ const url=location.href; try{ if(navigator.share) await navigator.share({title:U.D.name,url}); else { await navigator.clipboard.writeText(url); toast('Link copied.'); } }catch(x){} }
});
function bookBtn(){ const b=$('[data-dbook]'); if(!b) return; b.disabled=!UI.doc.time; b.querySelector('.cl').textContent = UI.doc.time ? 'Book '+tl(UI.doc.time) : 'Pick a time'; }

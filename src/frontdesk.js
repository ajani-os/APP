/* ============ Front Desk Mode: find, register, check in, book, today's queue ============ */
const SRC = { directory:['From MdSuite','src-md'], request:['MdSuite request','src-md'], link:['Booking link','src-md'], qr:['QR check-in','src-md'],
  whatsapp:['WhatsApp','src-wa'], desk:['At the desk',''], phone:['Phone call',''], walkin:['Walk-in',''] };
const srcChip = s => SRC[s] ? `<span class="chip ${SRC[s][1]}">${SRC[s][0]}</span>` : '';
function monthsAgo(iso){ const m=Math.round((Date.now()-new Date(iso))/(864e5*30.4)); return m<1?'this month':m===1?'1 month ago':m<24?m+' months ago':Math.round(m/12)+' years ago'; }
const retChip = a => a.status==='booked'||a.status==='arrived' ? (a.prev_visit_at ? `<span class="chip ret">${I('folder')} Returning · last visit ${monthsAgo(a.prev_visit_at)}</span>` : `<span class="chip grey">First visit</span>`) : '';
const depChip = a => a.deposit_due ? `<button class="chip ${a.deposit_paid?'':'amber'}" data-dep="${a.id}" data-paid="${a.deposit_paid?1:0}" title="Tap to change">${a.deposit_paid?I('check')+' Deposit paid':'Deposit '+money(a.deposit_due)+' due'}</button>` : '';
const bookingRef = tok => String(tok||'').replace(/-/g,'').slice(0,6).toUpperCase();

const FD = { rows:[], timer:null };
async function loadToday(){
  const d=today();
  FD.rows = await q(sb.from('appointments').select('*,file:files(id,full_name,file_no,phone,email,allergies,dob,staff_note,wa_consent_at),prov:providers(name)').eq('clinic_id',S.clinic.id).gte('starts_at',dayStart(d)).lt('starts_at',dayStart(addDays(d,1))).order('starts_at'));
  UI.todayRows = FD.rows;
  return FD.rows;
}
function qRow(a){
  const f=a.file||{};
  const act = a.status==='booked' ? `<button class="tap pri" data-fd="arrived" data-id="${a.id}">${I('check')}<span>Check in</span></button>`
    : (a.status==='arrived'||a.status==='with_doctor') ? `<button class="tap dark" data-fd="done" data-id="${a.id}">${I('check')}<span>Seen</span></button>` : '';
  return `<div class="qrow s-${a.status}${FD.flash===a.id?' flash':''}">
    <div class="qt">${tl(a.starts_at)}</div>
    <div class="grow" style="min-width:0"><button class="qn" data-file="${f.id}">${esc(f.full_name||'')}</button>
      <div class="qs">${esc(a.visit_name)}${S.providers.length>1&&a.prov?' · '+esc(a.prov.name):''} · Ref ${bookingRef(a.token)}</div>
      <div class="tags">${retChip(a)}${srcChip(a.source)}${depChip(a)}${f.allergies&&!/^\s*(none|no|n\/?a|nil)\s*$/i.test(f.allergies)?`<span class="chip red">${I('alert')} Allergy</span>`:''}</div>
      ${(a.staff_note||f.staff_note)?`<div class="qnote">${I('edit')} ${esc(a.staff_note||f.staff_note)}</div>`:''}</div>
    <div class="qa">${act}<button class="iconbtn" data-fdmore="${a.id}" aria-label="More">${I('more')}</button></div></div>`;
}
function queueHtml(){
  const R=FD.rows, waiting=R.filter(r=>['arrived','with_doctor'].includes(r.status)), coming=R.filter(r=>r.status==='booked'), seen=R.filter(r=>['done','no_show','cancelled'].includes(r.status));
  const sec=(t,rows,empty)=>`<div class="qsec"><div class="qh"><h2>${t}</h2><span class="nb ${rows.length?'':'z'}">${rows.length}</span></div>${rows.length?rows.map(qRow).join(''):`<p class="note small qempty">${empty}</p>`}</div>`;
  return sec('Waiting now',waiting,'Nobody waiting. QR check-ins show up here by themselves.')+sec('Still to come today',coming,'No more bookings today.')+sec('Done',seen,'Nothing finished yet.');
}

async function pDesk(){
  clearInterval(FD.timer);
  app.innerHTML = `<div class="desk"><div class="dtop"><a class="brand" href="#app">${MARK()}</a><div class="grow"><b>Front desk</b><div class="s">${esc(S.clinic.name)} · ${dlong(Date.now())}</div></div><a class="btn sm" href="#app">Exit</a></div>
    <div class="dwrap">
      <div class="dsearch">${I('search')}<input id="fd-q" placeholder="Name, phone or booking ref" autocomplete="off" aria-label="Search patients"></div>
      <div id="fd-res"></div>
      <div class="dacts">
        <button class="dact" data-fda="register"><span class="di">${I('user')}</span><b>Register new patient</b></button>
        <button class="dact" data-fda="walkin"><span class="di">${I('door')}</span><b>Check in walk-in</b></button>
        <button class="dact pri" data-fda="book"><span class="di">${I('cal')}</span><b>Book appointment</b></button>
      </div>
      <p class="note small dhint">${I('qr')} New patients can scan your QR poster to fill in their form and join the queue themselves.</p>
      <div id="fd-queue">${spin()}</div>
    </div></div>`;
  document.body.classList.add('deskmode');
  try{ await loadToday(); $('#fd-queue').innerHTML = queueHtml(); }catch(e){ $('#fd-queue').innerHTML=`<div class="empty">${esc(e.message)}</div>`; }
  FD.timer = setInterval(async()=>{ if(location.hash!=='#app/desk') return clearInterval(FD.timer); if(document.hidden) return; try{ await loadToday(); const qd=$('#fd-queue'); if(qd) qd.innerHTML=queueHtml(); }catch(e){} }, 20000);
  setTimeout(()=>$('#fd-q')?.focus(),50);
}
addEventListener('hashchange',()=>{ if(location.hash!=='#app/desk'){ clearInterval(FD.timer); document.body.classList.remove('deskmode'); } });

async function deskSearch(v){
  const box=$('#fd-res'); if(!box) return;
  v=v.trim(); if(v.length<2){ box.innerHTML=''; return; }
  const today_ = FD.rows.filter(a=>[a.file?.full_name,a.file?.phone,a.file?.file_no,bookingRef(a.token)].join(' ').toLowerCase().includes(v.toLowerCase()));
  const [files, refs] = await Promise.all([rpc('file_list',{p_clinic:S.clinic.id,p_q:v}).catch(()=>[]), /^[A-Za-z0-9]{4,8}$/.test(v)?rpc('find_booking',{p_clinic:S.clinic.id,p_ref:v}).catch(()=>[]):[]]);
  const ids=new Set(today_.map(a=>a.file?.id));
  const others=(files||[]).filter(f=>!ids.has(f.id)).slice(0,6);
  const refRows=(refs||[]).filter(r=>!today_.find(a=>a.id===r.id));
  box.innerHTML = (today_.length||others.length||refRows.length) ? `<div class="list dres">
    ${today_.map(a=>`<div class="li">${AV(a.file.full_name)}<div class="grow"><div class="t">${esc(a.file.full_name)}</div><div class="s">Today ${tl(a.starts_at)} · ${esc(a.visit_name)} · ${STATUS[a.status][0]}</div></div>${a.status==='booked'?`<button class="tap pri sm" data-fd="arrived" data-id="${a.id}">${I('check')}<span>Check in</span></button>`:''}</div>`).join('')}
    ${refRows.map(r=>`<div class="li">${AV(r.full_name)}<div class="grow"><div class="t">${esc(r.full_name)}</div><div class="s">${dl(r.starts_at)}, ${tl(r.starts_at)} · ${esc(r.visit_name)}</div></div><button class="btn sm" data-file="${r.file_id}">Open</button></div>`).join('')}
    ${others.map(f=>`<div class="li">${AV(f.full_name)}<div class="grow"><div class="t">${esc(f.full_name)}</div><div class="s">${esc(f.file_no)}${f.phone?' · '+esc(f.phone):''}</div></div><button class="btn sm" data-fdbook='${esc(JSON.stringify({id:f.id,full_name:f.full_name,file_no:f.file_no,phone:f.phone}))}'>Book</button><button class="btn sm" data-fdwalk='${esc(JSON.stringify({id:f.id,full_name:f.full_name,file_no:f.file_no,phone:f.phone}))}'>Check in</button></div>`).join('')}
    </div>` : `<div class="card flat dnone"><p class="note">No patient found for “${esc(v)}”.</p><button class="btn sm pri" data-fda="register">${I('plus')} Register them</button></div>`;
}

function registerSheet(){
  const s=sheet(`${sheetHead('Register new patient')}
    <label for="rp-n">Full name</label><input id="rp-n" autocomplete="off">
    <div class="grid2"><div><label for="rp-d">Date of birth</label><input id="rp-d" type="date" max="${today()}"></div><div><label for="rp-p">Phone</label><input id="rp-p" type="tel" inputmode="tel"></div></div>
    <label for="rp-e">Email <span class="optl">(for receipts and reminders)</span></label><input id="rp-e" type="email">
    <label class="check" style="margin-top:12px"><input type="checkbox" id="rp-wa"><span>Patient agrees the clinic can message them on WhatsApp about their visits.</span></label>
    <div class="grid2" style="margin-top:16px"><button class="btn wide" id="rp-go">Save patient</button><button class="btn pri wide" id="rp-in">Save and check in</button></div>`);
  const go = async (checkin, btn) => {
    const p={full_name:s.querySelector('#rp-n').value,dob:s.querySelector('#rp-d').value,phone:s.querySelector('#rp-p').value,email:s.querySelector('#rp-e').value,wa_consent:s.querySelector('#rp-wa').checked};
    if((p.full_name||'').trim().split(/\s+/).length<2) return toast('Enter first and last name.');
    if(!p.dob) return toast('Enter the date of birth.');
    busy(btn,true);
    try{ const f=await rpc('register_patient',{p_clinic:S.clinic.id,p_patient:p}); closeSheet(); toast('Saved '+f.file_no+'.');
      if(checkin) bookSheet('walkin',f); else if(location.hash==='#app/desk') pDesk(); }
    catch(e){ toast(e.message); busy(btn,false); }
  };
  s.querySelector('#rp-go').onclick=e=>go(false,e.currentTarget); s.querySelector('#rp-in').onclick=e=>go(true,e.currentTarget);
}

function moreSheet(id){
  const a=(UI.todayRows||FD.rows).find(r=>r.id===id); if(!a) return;
  const f=a.file||{};
  const s=sheet(`${sheetHead(esc(f.full_name||'Booking'))}<p class="note">${tl(a.starts_at)} · ${esc(a.visit_name)} · Ref ${bookingRef(a.token)}</p>
    <label for="mn-n">Staff note <span class="optl">(only staff see this)</span></label><textarea id="mn-n" maxlength="500" placeholder="Prefers mornings. Needs receipt for insurance. Comes with mother.">${esc(f.staff_note||'')}</textarea>
    <button class="btn sm" style="margin-top:8px" id="mn-save">${I('check')} Save note</button>
    <div class="list" style="margin-top:16px">
      ${a.status==='booked'?`<button class="li" data-mn="no_show"><span class="tile">${I('alert')}</span><div class="grow"><div class="t">Mark no-show</div></div></button>
      <button class="li" data-mn="cancelled"><span class="tile">${I('x')}</span><div class="grow"><div class="t">Cancel booking</div><div class="s">You can offer the time to the waitlist</div></div></button>`:''}
      ${a.status==='arrived'?`<button class="li" data-mn="with_doctor"><span class="tile">${I('steth')}</span><div class="grow"><div class="t">Send in to doctor</div></div></button>`:''}
      ${['arrived','with_doctor'].includes(a.status)?`<button class="li" data-mn="checkout"><span class="tile">${I('receipt')}</span><div class="grow"><div class="t">Checkout and receipt</div></div></button>`:''}
      <button class="li" data-file="${f.id}"><span class="tile">${I('folder')}</span><div class="grow"><div class="t">Open patient file</div></div></button>
    </div>`);
  s.querySelector('#mn-save').onclick=async ev=>{ busy(ev.currentTarget,true); try{ await rpc('set_note',{p_kind:'file',p_id:f.id,p_note:s.querySelector('#mn-n').value}); f.staff_note=s.querySelector('#mn-n').value; toast('Note saved.'); busy(ev.currentTarget,false); const qd=$('#fd-queue'); if(qd) qd.innerHTML=queueHtml(); }catch(e){ toast(e.message); busy(ev.currentTarget,false); } };
  s.querySelectorAll('[data-mn]').forEach(b=>b.onclick=async()=>{ const st=b.dataset.mn; if(st==='checkout'){ closeSheet(); return checkoutSheet(a.id); }
    busy(b,true); try{ await rpc('set_status',{p_appt:a.id,p_status:st}); closeSheet(); toast({no_show:'Marked no-show.',cancelled:'Cancelled.',with_doctor:'Sent in to the doctor.'}[st]); if(st==='cancelled') await offerWaitlist(a.id); refreshAfter(); }catch(e){ toast(e.message); busy(b,false); } });
}
function refreshAfter(){ if(location.hash==='#app/desk') pDesk(); else route(); }

async function offerWaitlist(apptId){
  let n=0; try{ n=await rpc('waitlist_for_appt',{p_appt:apptId}); }catch(e){}
  if(!n) return;
  const s=sheet(`${sheetHead('Fill this time?')}<p class="note">${n} ${n===1?'person is':'people are'} on the waitlist for this doctor and visit. Send them one message that this time is free. Whoever books first gets it.</p>
    <button class="btn pri wide" style="margin-top:16px" id="wl-go">${I('mail')} Tell the waitlist</button><button class="btn ghost wide" style="margin-top:8px" data-close>Not now</button>`);
  s.querySelector('#wl-go').onclick=async ev=>{ busy(ev.currentTarget,true); try{ const k=await rpc('notify_waitlist',{p_appt:apptId}); closeSheet(); toast(k?`Sent to ${k} ${k===1?'person':'people'}.`:'Nobody to tell.'); }catch(e){ toast(e.message); busy(ev.currentTarget,false); } };
}

/* printable "four commands" card for the setup visit */
function quickCard(){
  const w=window.open('','_blank'); if(!w) return toast('Allow pop-ups to print the card.');
  const c=[['1','Find a patient','Type a name, phone number or booking ref in the search box.'],['2','Register a new patient','Tap Register new patient. Name, birthday, phone. Done.'],['3','Check someone in','Tap Check in next to their name. When the doctor is done, tap Seen.'],['4','Book an appointment','Tap Book appointment, pick the patient, doctor and a free time.']];
  w.document.write(`<!doctype html><title>MdSuite front desk card</title><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap" rel="stylesheet"><style>
  body{font-family:Outfit,Arial,sans-serif;color:#0D1412;margin:0;padding:30px}.card{max-width:680px;margin:auto;border:2px solid #0E6E62;border-radius:24px;padding:28px}
  h1{font-size:30px;margin:0 0 4px}p.s{color:#56655F;margin:0 0 20px}.r{display:flex;gap:16px;align-items:flex-start;padding:14px 0;border-top:1px solid #DDE7E2}
  .n{width:44px;height:44px;border-radius:50%;background:#0E6E62;color:#fff;display:grid;place-items:center;font-weight:700;font-size:20px;flex:none}b{font-size:19px}.r div div{color:#33413B;margin-top:2px}
  .f{margin-top:18px;font-size:14px;color:#56655F}.f b{font-size:14px}</style>
  <div class="card"><h1>Front desk: 4 things</h1><p class="s">${esc(S.clinic.name)} · Open MdSuite and tap <b>Front desk</b></p>
  ${c.map(([n,t,d])=>`<div class="r"><span class="n">${n}</span><div><b>${t}</b><div>${d}</div></div></div>`).join('')}
  <p class="f"><b>No smartphone?</b> Register them yourself (step 2), then check them in. <b>New patient with a phone?</b> Point them to the QR poster.</p>
  <p class="f">Help: ${esc(BRAND.supportWhatsApp?'WhatsApp '+BRAND.supportWhatsApp:BRAND.supportEmail||'MdSuite support')}</p></div><script>setTimeout(()=>print(),600)<\/script>`);
  w.document.close();
}

/* waitlist page */
async function pWaitlist(){
  shell('more', spin(), {top:pageTop('Waitlist')});
  const L = await rpc('waitlist_list',{p_clinic:S.clinic.id}).catch(e=>{ toast(e.message); return []; });
  shell('more', `<p class="note" style="max-width:620px">Patients join the waitlist from your booking page when they can't find a time. When a booking is cancelled, MdSuite offers to tell them the time is free.</p>
    <div class="list" style="margin-top:14px">${L.length?L.map(w=>`<div class="li">${AV(w.name)}<div class="grow"><div class="t">${esc(w.name)}</div><div class="s">${esc([w.provider||'Any doctor',w.visit||'Any visit'].join(' · '))}${w.status==='notified'?' · told about a time '+dl(w.notified_at):''} · joined ${dl(w.created_at)}</div></div><button class="btn sm ghost" data-wlrm="${w.id}">Remove</button></div>`).join(''):`<div class="empty small" style="padding:30px">Nobody on the waitlist.</div>`}</div>`, {top:pageTop('Waitlist')});
}

document.addEventListener('click', async e=>{
  if(!location.hash.startsWith('#app')) return;
  const t=e.target;
  const fd=t.closest('[data-fd]'); if(fd){ busy(fd,true); try{ await rpc('set_status',{p_appt:fd.dataset.id,p_status:fd.dataset.fd}); FD.flash=fd.dataset.id; setTimeout(()=>{ FD.flash=null; },1500); toast(fd.dataset.fd==='arrived'?'Checked in.':'Marked seen.'); refreshAfter(); }catch(x){ toast(x.message); busy(fd,false); } return; }
  const fa=t.closest('[data-fda]'); if(fa){ const k=fa.dataset.fda; if(k==='register') return registerSheet(); return bookSheet(k); }
  const fb=t.closest('[data-fdbook]'); if(fb) return bookSheet('book',JSON.parse(fb.dataset.fdbook));
  const fw=t.closest('[data-fdwalk]'); if(fw) return bookSheet('walkin',JSON.parse(fw.dataset.fdwalk));
  const fm=t.closest('[data-fdmore]'); if(fm) return moreSheet(fm.dataset.fdmore);
  const dp=t.closest('[data-dep]'); if(dp){ e.stopPropagation(); busy(dp,true); try{ await rpc('set_deposit_paid',{p_appt:dp.dataset.dep,p_paid:dp.dataset.paid!=='1'}); toast(dp.dataset.paid!=='1'?'Deposit marked paid.':'Deposit marked unpaid.'); refreshAfter(); }catch(x){ toast(x.message); busy(dp,false); } return; }
  const wr=t.closest('[data-wlrm]'); if(wr){ busy(wr,true); try{ await rpc('waitlist_remove',{p_id:wr.dataset.wlrm}); pWaitlist(); }catch(x){ toast(x.message); busy(wr,false); } return; }
  if(t.closest('[data-qcard]')) return quickCard();
});
document.addEventListener('input', e=>{ if(e.target.id==='fd-q'){ clearTimeout(FD.st); FD.st=setTimeout(()=>deskSearch(e.target.value),220); } });

/* patient file actions: note, WhatsApp consent, waitlist */
function csvParse(txt){
  const rows=[]; let row=[], cur='', q=false;
  for(let i=0;i<txt.length;i++){ const ch=txt[i];
    if(q){ if(ch==='"'){ if(txt[i+1]==='"'){ cur+='"'; i++; } else q=false; } else cur+=ch; }
    else if(ch==='"') q=true; else if(ch===','){ row.push(cur); cur=''; } else if(ch==='\n'||ch==='\r'){ if(ch==='\r'&&txt[i+1]==='\n') i++; row.push(cur); rows.push(row); row=[]; cur=''; } else cur+=ch; }
  if(cur||row.length){ row.push(cur); rows.push(row); }
  return rows.filter(r=>r.some(x=>x.trim()));
}
function toISO(d){ d=(d||'').trim(); if(!d) return ''; if(/^\d{4}-\d{2}-\d{2}$/.test(d)) return d; const m=d.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/); if(m){ let y=+m[3]; if(y<100) y+=2000; return `${y}-${String(+m[2]).padStart(2,'0')}-${String(+m[1]).padStart(2,'0')}`; } const t=new Date(d); return isNaN(t)?'':ymd(t); }
function importSheet(){
  const s=sheet(`${sheetHead('Import patient contacts')}
    <p class="note">Upload a CSV file (save your spreadsheet as CSV). We read these columns: <b>name</b>, <b>phone</b>, <b>email</b> and <b>last visit</b>. Any other columns are ignored, so no medical information is brought in.</p>
    <input type="file" id="im-f" accept=".csv,text/csv" style="margin-top:14px">
    <div id="im-prev" style="margin-top:12px"></div>
    <button class="btn pri wide" style="margin-top:14px" id="im-go" disabled>Import</button>`);
  let rows=[];
  s.querySelector('#im-f').onchange = async ev => {
    const f=ev.target.files[0]; if(!f) return; if(f.size>3e6) return toast('That file is too big. Split it into smaller files.');
    const all=csvParse(await f.text()); if(all.length<2) return toast('No rows found in that file.');
    const h=all[0].map(x=>x.toLowerCase().trim()), col=(...k)=>h.findIndex(x=>k.some(kk=>x.includes(kk)));
    const ci={name:col('name','patient'),phone:col('phone','mobile','cell','tel'),email:col('email','e-mail'),last:col('last','visit','date')};
    if(ci.name<0) return toast('We need a column called "name".');
    rows=all.slice(1).map(r=>({name:(r[ci.name]||'').trim(),phone:ci.phone>=0?(r[ci.phone]||'').trim():'',email:ci.email>=0?(r[ci.email]||'').trim():'',last_visit:ci.last>=0?toISO(r[ci.last]):''})).filter(r=>r.name);
    if(rows.length>3000){ rows=rows.slice(0,3000); toast('Importing the first 3,000. Do the rest in a second file.'); }
    s.querySelector('#im-prev').innerHTML=`<div class="banner green">${I('check')}<div><b>${rows.length} contacts ready.</b> Columns found: ${Object.entries(ci).filter(([,v])=>v>=0).map(([k])=>k==='last'?'last visit':k).join(', ')}.</div></div>
      <div class="list" style="margin-top:8px">${rows.slice(0,4).map(r=>`<div class="li"><div class="grow"><div class="t">${esc(r.name)}</div><div class="s">${esc([r.phone,r.email,r.last_visit&&'last visit '+r.last_visit].filter(Boolean).join(' · '))}</div></div></div>`).join('')}</div>`;
    s.querySelector('#im-go').disabled=false;
  };
  s.querySelector('#im-go').onclick=async ev=>{ busy(ev.currentTarget,true); try{ const r=await rpc('import_contacts',{p_clinic:S.clinic.id,p_rows:rows}); closeSheet(); toast(`Done. ${r.added} new, ${r.updated} already on file, ${r.skipped} skipped.`); }catch(e){ toast(e.message); busy(ev.currentTarget,false); } };
}
function waitlistSheet(file){
  const s=sheet(`${sheetHead('Add to waitlist')}<p class="note">${esc(file.full_name)} gets an email if a time opens up.</p>
    <div class="grid2"><div><label for="wl-p">Doctor</label><select id="wl-p"><option value="">Any doctor</option>${S.providers.filter(p=>p.active).map(p=>`<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div>
    <div><label for="wl-t">Visit</label><select id="wl-t"><option value="">Any visit</option>${S.types.filter(t=>t.active).map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></div></div>
    <button class="btn pri wide" style="margin-top:16px" id="wl-go">Add to waitlist</button>`);
  s.querySelector('#wl-go').onclick=async ev=>{ busy(ev.currentTarget,true); try{ await rpc('waitlist_add',{p_clinic:S.clinic.id,p_file:file.id,p_provider:s.querySelector('#wl-p').value||null,p_type:s.querySelector('#wl-t').value||null}); closeSheet(); toast('Added to the waitlist.'); }catch(e){ toast(e.message); busy(ev.currentTarget,false); } };
}
document.addEventListener('click', async e=>{
  if(!location.hash.startsWith('#app')) return;
  const t=e.target;
  if(t.closest('[data-import]')) return importSheet();
  const n=t.closest('[data-fnote]'); if(n){ busy(n,true); try{ await rpc('set_note',{p_kind:'file',p_id:UI.D.file.id,p_note:$('#fp-note').value}); toast('Note saved.'); }catch(x){ toast(x.message); } busy(n,false); return; }
  const w=t.closest('[data-fwa]'); if(w){ busy(w,true); try{ await rpc('set_wa_consent',{p_file:UI.D.file.id,p_ok:w.dataset.fwa==='1'}); toast(w.dataset.fwa==='1'?'Consent recorded.':'Consent withdrawn.'); route(); }catch(x){ toast(x.message); busy(w,false); } return; }
  if(t.closest('[data-fwl]')) return waitlistSheet(UI.D.file);
});

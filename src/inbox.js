/* ============ Inbox: WhatsApp + email in one place ============ */
const IB = { ch:'', q:'', status:'open', list:[], D:null, timer:null, draft:{} };
const CHN = { whatsapp:['WhatsApp','wa','wa'], email:['Email','mail','em'] };
const CHSTAT = { off:['Not connected','grey'], pending:['Setting up','amber'], connected:['Connected',''], error:['Needs attention','red'] };
const wide = () => matchMedia('(min-width:980px)').matches;

async function loadChannels(){ try{ S.chan = await rpc('channels_get',{p_clinic:S.clinic.id}); }catch(e){ S.chan = S.chan||{whatsapp:{status:'off'},email:{status:'off'},unread:0}; } return S.chan; }
const unreadBadge = () => (S.chan&&S.chan.unread) ? `<span class="nb">${S.chan.unread>99?'99+':S.chan.unread}</span>` : '';

function prettyContact(t){
  if(t.channel==='email') return esc(t.contact);
  const d=String(t.contact||''); return d.length===11&&d[0]==='1' ? `${d.slice(1,4)} ${d.slice(4,7)} ${d.slice(7)}` : esc(d);
}
function ago(iso){
  const d=new Date(iso), s=(Date.now()-d)/1e3;
  if(s<60) return 'now'; if(s<3600) return Math.floor(s/60)+'m';
  if(ymd(d)===today()) return tl(iso);
  if(s<6*864e2*10) return fmt(d,{weekday:'short'});
  return fmt(d,{day:'numeric',month:'short'});
}
const chBadge = c => `<span class="chb ${CHN[c][2]}" aria-label="${CHN[c][0]}">${I(CHN[c][1])}</span>`;

function threadRow(t, cur){
  return `<button class="th ${t.unread?'unr':''}" data-th="${t.id}" aria-current="${cur===t.id?'true':'false'}">
    <span class="thav">${AV(t.name)}${chBadge(t.channel)}</span>
    <div class="grow"><div class="row between"><b class="thn">${esc(t.name)}</b><span class="tht">${ago(t.last_at)}</span></div>
    <div class="row between"><span class="thp">${t.last_dir==='out'?'<span class="you">You: </span>':''}${esc(t.channel==='email'&&t.subject&&!t.preview?t.subject:(t.preview||''))}</span>${t.unread?`<span class="nb">${t.unread}</span>`:''}</div>
    ${t.file_no?`<div class="thf">${I('folder')} ${esc(t.file_no)}</div>`:`<div class="thf muted">${I('user')} Not linked to a file</div>`}</div></button>`;
}

function setupStrip(){
  const w=S.chan?.whatsapp?.status||'off', m=S.chan?.email?.status||'off';
  if((w==='connected'||!ENT().wa)&&m==='connected') return '';
  return `<button class="setup" data-go="settings/channels"><span class="setup-ic">${I('wa')}${I('mail')}</span><div class="grow"><b>${w==='off'&&m==='off'?'Connect WhatsApp and email':'Finish connecting your channels'}</b>
    <div class="s">WhatsApp: ${CHSTAT[w][0]} · Email: ${CHSTAT[m][0]}</div></div>${I('chev')}</button>`;
}

function listPane(cur){
  const seg = [['','All'],['whatsapp','WhatsApp'],['email','Email']];
  return `<div class="ibl">
    <div class="ibl-h">
      <div class="searchbar">${I('search')}<input id="ib-q" placeholder="Search name, number or message" value="${esc(IB.q)}" aria-label="Search messages"></div>
      <div class="row between" style="margin-top:10px;gap:8px"><div class="pills">${seg.map(([k,l])=>`<button class="pill" data-ibch="${k}" aria-pressed="${IB.ch===k}">${l}</button>`).join('')}</div>
      <button class="pill" data-ibst aria-pressed="${IB.status==='done'}" title="Show conversations marked done">${I('check')} Done</button></div>
    </div>
    ${setupStrip()}
    ${(IB.reqs||[]).length?`<div class="rqs"><div class="rqh">${I('inbox')} Booking requests <span class="nb">${IB.reqs.length}</span></div>${IB.reqs.map(r=>`<button class="rq" data-rq="${r.id}">${AV(r.name)}<div class="grow"><div class="row between"><b>${esc(r.name)}</b><span class="tht">${ago(r.created_at)}</span></div><div class="thp">${esc([r.visit,r.provider,r.preferred].filter(Boolean).join(' · ')||'Wants a visit')}</div><div class="tags">${r.match?`<span class="chip ret">${I('folder')} Matches ${esc(r.match.file_no)}${r.match.last?' · last visit '+monthsAgo(r.match.last):''}</span>`:'<span class="chip grey">New patient</span>'}${r.status==='offered'?'<span class="chip blue">Times sent</span>':''}</div></div></button>`).join('')}</div>`:''}
    <div class="ibl-list" id="ib-list">${IB.list.length?IB.list.map(t=>threadRow(t,cur)).join(''):`<div class="empty small" style="padding:40px 16px"><div class="tile">${I('inbox')}</div>${IB.status==='done'?'Nothing marked done yet.':IB.q?'No messages match your search.':'No messages yet. When patients message your WhatsApp or reply to your emails, they show up here.'}</div>`}</div>
  </div>`;
}

function bubbles(msgs, ch){
  let out='', day='';
  for(const m of msgs){
    const d=ymd(new Date(m.created_at));
    if(d!==day){ day=d; out+=`<div class="dayline"><span>${d===today()?'Today':dl(m.created_at)}</span></div>`; }
    const tick = m.direction!=='out' ? '' : m.status==='read' ? `<span class="tk rd">${I('check')}${I('check')}</span>` : m.status==='delivered' ? `<span class="tk">${I('check')}${I('check')}</span>` : m.status==='sent' ? `<span class="tk">${I('check')}</span>` : m.status==='failed' ? `<span class="tk bad">${I('alert')}</span>` : `<span class="tk">${I('clock')}</span>`;
    out+=`<div class="bub ${m.direction}${m.status==='failed'?' failed':''}">
      ${ch==='email'&&m.subject?`<div class="bsub">${esc(m.subject)}</div>`:''}<div class="btx">${esc(m.body||'')}</div>
      <div class="bmeta">${m.direction==='out'&&m.sent_by_name?esc(m.sent_by_name)+' · ':''}${tl(m.created_at)}${tick}</div>
      ${m.status==='failed'?`<div class="berr">Not sent${m.error?': '+esc(m.error):''}</div>`:m.status==='queued'&&ch==='email'?`<div class="bq">Waiting to send</div>`:''}</div>`;
  }
  return out || `<div class="empty small" style="margin:auto">No messages yet. Say hello.</div>`;
}

function composer(D){
  const t=D.thread, st=D.channel_status;
  if(t.channel==='whatsapp' && !ENT().wa) return `<div class="cmp-note">${I('key')}<div>Replying on WhatsApp from MdSuite is on the Clinic and Medical Centre plans. ${isMgr()?'<a href="#app/plan">See plans</a>.':'Ask your manager about upgrading.'}${D.file?.phone?` Or <a href="https://wa.me/${waNum(D.file.phone)}" target="_blank" rel="noopener">open WhatsApp on this device</a>.`:''}</div></div>`;
  if(t.channel==='whatsapp' && st!=='connected') return `<div class="cmp-note">${I('wa')}<div>WhatsApp is not connected yet. <a href="#app/settings/channels">Connect it</a> to reply from here.${D.file?.phone?` Or <a href="https://wa.me/${waNum(D.file.phone)}" target="_blank" rel="noopener">open WhatsApp on this device</a>.`:''}</div></div>`;
  if(t.channel==='whatsapp' && !D.window_ends) return `<div class="cmp-note">${I('clock')}<div><b>The 24-hour reply window has closed.</b> WhatsApp only lets businesses reply within 24 hours of the patient's last message. When they message again, you can reply here. Reminder templates are coming soon.</div></div>`;
  const left = D.window_ends ? Math.max(0,Math.round((new Date(D.window_ends)-Date.now())/36e5)) : 0;
  return `<div class="cmp">
    ${t.channel==='email'?`<input id="cm-sub" class="cm-sub" placeholder="Subject" value="${esc(IB.draft[t.id+'s']??(t.subject?(/^re:/i.test(t.subject)?t.subject:'Re: '+t.subject):''))}" aria-label="Subject">`:''}
    <div class="cm-row"><textarea id="cm-body" rows="1" placeholder="${t.channel==='email'?'Write an email':'Message on WhatsApp'}" aria-label="Message">${esc(IB.draft[t.id]||'')}</textarea>
    <button class="sendbtn" id="cm-send" aria-label="Send">${I('send')}</button></div>
    <div class="cm-foot">${t.channel==='whatsapp'?`${I('clock')} Reply window open for ${left<1?'under an hour':left+' more hour'+(left===1?'':'s')}`:`${I('mail')} Sent from ${esc(S.clinic.name)} via MdSuite`}</div>
  </div>`;
}

function threadPane(D){
  if(!D) return `<div class="ibt empty-pane"><div class="empty"><div class="tile">${I('inbox')}</div>Pick a conversation</div></div>`;
  const t=D.thread, f=D.file, name=f?.full_name||t.contact_name||prettyContact(t);
  return `<div class="ibt">
    <div class="ibt-h">
      <button class="iconbtn hide-lg" data-go="inbox" aria-label="Back to inbox">${I('back')}</button>
      <span class="thav">${AV(name)}${chBadge(t.channel)}</span>
      <div class="grow" style="min-width:0"><b class="ibt-n">${esc(name)}</b><div class="s">${CHN[t.channel][0]} · ${prettyContact(t)}</div></div>
      <button class="btn sm pri" data-thbook>${I('cal')}<span class="hide-sm"> Book</span></button>
      <button class="btn sm" data-thdone="${t.status==='done'?'open':'done'}">${t.status==='done'?'Reopen':I('check')+'<span class="hide-sm"> Done</span>'}</button>
    </div>
    <div class="ibt-ctx">${f?`<button class="chip" data-file="${f.id}">${I('folder')} ${esc(f.file_no)} · Open file</button>${D.next_visit?`<span class="chip blue">${I('cal')} Next visit ${dl(D.next_visit.starts_at)}, ${tl(D.next_visit.starts_at)}</span>`:''}`
      :`<button class="chip amber" data-thlink>${I('link')} Link to a patient file</button>`}</div>
    <div class="ibt-msgs" id="ib-msgs">${bubbles(D.messages,t.channel)}</div>
    ${composer(D)}
  </div>`;
}

async function loadList(){
  [IB.list, IB.reqs] = await Promise.all([rpc('inbox_list',{p_clinic:S.clinic.id,p_channel:IB.ch||null,p_q:IB.q||null,p_status:IB.status}), rpc('requests_list',{p_clinic:S.clinic.id}).catch(()=>[])]);
}

async function pInbox(id){
  clearInterval(IB.timer);
  const first = !document.querySelector('.ibx');
  if(first) shell('inbox', spin(), {top:pageTop('Inbox', `<button class="btn pri sm" data-ibnew>${I('plus')}<span class="hide-sm"> New message</span></button>`)});
  await Promise.all([loadChannels(), loadList()]);
  IB.D = null;
  if(id){ try{ IB.D = await rpc('thread_open',{p_thread:id}); }catch(e){ toast(e.message); } }
  else if(wide() && IB.list[0]){ /* desktop: show the empty pane until one is picked */ }
  drawInbox(id);
  IB.timer = setInterval(()=>{ if(!location.hash.startsWith('#app/inbox')) return clearInterval(IB.timer); if(document.hidden) return; refreshInbox(); }, 15000);
}
function drawInbox(id){
  const one = !!id && !wide();
  const body = `<div class="ibx ${id?'has-t':''}">${one?'':listPane(id)}${(id||wide())?threadPane(IB.D):''}</div>`;
  shell('inbox', body, {top: one ? '' : pageTop('Inbox', `<button class="btn pri sm" data-ibnew>${I('plus')}<span class="hide-sm"> New message</span></button>`)});
  document.body.classList.toggle('in-thread', one);
  const m=document.getElementById('ib-msgs'); if(m) m.scrollTop=m.scrollHeight;
  const ta=document.getElementById('cm-body'); if(ta){ grow(ta); if(wide()) ta.focus(); }
}
async function refreshInbox(){
  const id = IB.D?.thread?.id;
  try{
    await Promise.all([loadChannels(), loadList()]);
    const L=document.getElementById('ib-list'); if(L) L.innerHTML = IB.list.length?IB.list.map(t=>threadRow(t,id)).join(''):L.innerHTML;
    if(id){ const before=IB.D.messages.length; IB.D = await rpc('thread_open',{p_thread:id});
      const M=document.getElementById('ib-msgs'); if(M && IB.D.messages.length!==before){ M.innerHTML=bubbles(IB.D.messages,IB.D.thread.channel); M.scrollTop=M.scrollHeight; } }
    document.querySelectorAll('[data-go="inbox"] .nb, .nav[data-go="inbox"] .nb').forEach(n=>n.remove());
  }catch(e){}
}
function grow(ta){ ta.style.height='auto'; ta.style.height=Math.min(160,ta.scrollHeight)+'px'; }

async function sendNow(){
  const D=IB.D, t=D.thread, ta=document.getElementById('cm-body'), body=ta.value.trim(), sub=document.getElementById('cm-sub')?.value.trim();
  if(!body) return ta.focus();
  if(t.channel==='email' && !sub) return toast('Add a subject.');
  const btn=document.getElementById('cm-send'); busy(btn,true);
  try{
    const r = await rpc('send_message',{p_thread:t.id,p_body:body,p_subject:sub||null});
    IB.draft[t.id]=''; IB.draft[t.id+'s']=undefined;
    if(r.channel==='whatsapp'){ try{ const x=await sb.functions.invoke('wa-send',{body:{id:r.id}}); if(x?.data&&x.data.ok===false) toast('WhatsApp did not accept the message. Check the error under it.'); }catch(e){ toast('Message saved, but WhatsApp could not be reached. It will show as not sent.'); } }
    IB.D = await rpc('thread_open',{p_thread:t.id});
    const M=document.getElementById('ib-msgs'); M.innerHTML=bubbles(IB.D.messages,t.channel); M.scrollTop=M.scrollHeight;
    ta.value=''; grow(ta);
    await loadList(); const L=document.getElementById('ib-list'); if(L) L.innerHTML=IB.list.map(x=>threadRow(x,t.id)).join('');
  }catch(e){
    if(/WINDOW_CLOSED/.test(e.message)){ toast('The 24-hour WhatsApp reply window has closed.'); return pInbox(t.id); }
    toast(e.message);
  }finally{ busy(btn,false); }
}

/* new message: pick a patient, then a channel */
function newMessageSheet(fileId){
  const s = sheet(`${sheetHead('New message')}<div id="nm-body">${fileId?'':`<div class="searchbar">${I('search')}<input id="nm-q" placeholder="Search patients by name, file number or phone" aria-label="Search patients"></div><div class="list" id="nm-res" style="margin-top:12px">${spin()}</div>`}</div>`);
  const pick = async (f) => {
    const wa = S.chan?.whatsapp?.status==='connected';
    s.querySelector('#nm-body').innerHTML = `<div class="row" style="gap:12px;margin-bottom:14px">${AV(f.full_name)}<div><b>${esc(f.full_name)}</b><div class="note small">${esc(f.file_no||'')}</div></div></div>
      <div class="list">
       <button class="li" data-nmch="whatsapp" ${f.phone?'':'disabled'}><span class="tile wa">${I('wa')}</span><div class="grow"><div class="t">WhatsApp</div><div class="s">${f.phone?esc(f.phone)+(wa?'':' · opens WhatsApp on this device'):'No phone number on file'}</div></div>${I('chev')}</button>
       <button class="li" data-nmch="email" ${f.email?'':'disabled'}><span class="tile">${I('mail')}</span><div class="grow"><div class="t">Email</div><div class="s">${f.email?esc(f.email):'No email on file'}</div></div>${I('chev')}</button>
      </div>${wa?'':`<p class="note small" style="margin-top:12px">Connect WhatsApp in Settings to message patients from inside MdSuite.</p>`}`;
    s.querySelectorAll('[data-nmch]').forEach(b=>b.onclick=async()=>{
      const ch=b.dataset.nmch;
      if(ch==='whatsapp' && !wa){ window.open(`https://wa.me/${waNum(f.phone)}`,'_blank','noopener'); return; }
      busy(b,true);
      try{ const id=await rpc('thread_for_file',{p_file:f.id,p_channel:ch}); closeSheet(); location.hash='#app/inbox/'+id; }catch(e){ toast(e.message); busy(b,false); }
    });
  };
  if(fileId){ const f=UI.D?.file; if(f) pick(f); return; }
  let all=[]; const draw=()=>{ const qv=(s.querySelector('#nm-q').value||'').toLowerCase().trim(); const r=all.filter(f=>!qv||[f.full_name,f.file_no,f.phone,f.email].join(' ').toLowerCase().includes(qv)).slice(0,30);
    s.querySelector('#nm-res').innerHTML = r.length?r.map(f=>`<button class="li" data-nmf="${f.id}">${AV(f.full_name)}<div class="grow"><div class="t">${esc(f.full_name)}</div><div class="s">${esc(f.file_no)}${f.phone?' · '+esc(f.phone):''}</div></div>${I('chev')}</button>`).join(''):`<div class="empty small">No patients found.</div>`;
    s.querySelectorAll('[data-nmf]').forEach(b=>b.onclick=()=>pick(all.find(x=>x.id===b.dataset.nmf))); };
  rpc('file_list',{p_clinic:S.clinic.id,p_q:null}).then(r=>{ all=r||[]; draw(); }).catch(e=>toast(e.message));
  s.querySelector('#nm-q').oninput=draw; setTimeout(()=>s.querySelector('#nm-q').focus(),50);
}

function linkFileSheet(){
  const t=IB.D.thread;
  const s=sheet(`${sheetHead('Link to a patient file')}<p class="note">Pick the patient this conversation belongs to. Their file will show next to the chat.</p>
    <div class="searchbar" style="margin-top:12px">${I('search')}<input id="lf-q" placeholder="Search patients" aria-label="Search patients"></div><div class="list" id="lf-res" style="margin-top:12px">${spin()}</div>`);
  let all=[]; const draw=()=>{ const qv=(s.querySelector('#lf-q').value||'').toLowerCase().trim(); const r=all.filter(f=>!qv||[f.full_name,f.file_no,f.phone,f.email].join(' ').toLowerCase().includes(qv)).slice(0,30);
    s.querySelector('#lf-res').innerHTML=r.map(f=>`<button class="li" data-lf="${f.id}">${AV(f.full_name)}<div class="grow"><div class="t">${esc(f.full_name)}</div><div class="s">${esc(f.file_no)}${f.phone?' · '+esc(f.phone):''}</div></div>${I('chev')}</button>`).join('')||`<div class="empty small">No patients found.</div>`;
    s.querySelectorAll('[data-lf]').forEach(b=>b.onclick=async()=>{ busy(b,true); try{ await rpc('thread_set',{p_thread:t.id,p_status:null,p_file:b.dataset.lf}); closeSheet(); toast('Linked to file.'); pInbox(t.id); }catch(e){ toast(e.message); busy(b,false); } }); };
  rpc('file_list',{p_clinic:S.clinic.id,p_q:null}).then(r=>{ all=r||[]; draw(); });
  s.querySelector('#lf-q').oninput=draw;
}

/* ---------- Settings: connected channels ---------- */
async function pChannels(){
  shell('settings', spin(), {top:pageTop('Connected channels')});
  await loadChannels();
  const W=S.chan.whatsapp, E=S.chan.email, ro=!isMgr();
  const chip = st => `<span class="chip ${CHSTAT[st][1]}">${st==='connected'?I('check')+' ':''}${CHSTAT[st][0]}</span>`;
  const wa = !ENT().wa ? `<p class="note">Answer patients' WhatsApp messages from MdSuite, linked to their files.</p>${upgradeCard('On the Clinic and Medical Centre plans','Your '+esc(ENT().name)+' plan includes the email inbox. Upgrade to add WhatsApp.')}`
    : W.status==='off' ? `
      <label for="ch-wa">Clinic WhatsApp number</label><input id="ch-wa" type="tel" inputmode="tel" value="${esc(W.address?prettyContact({channel:'whatsapp',contact:W.address}):(S.clinic.phone||''))}" placeholder="876 555 0100" ${ro?'disabled':''}>
      <p class="note small" style="margin-top:6px">Use the number patients already message. You can keep the WhatsApp Business app on the front desk phone. Messages sent from the phone also show up here.</p>
      <label class="check" style="margin-top:12px"><input type="checkbox" id="ch-wa-ok" ${ro?'disabled':''}><span>This clinic owns this number, and patients agreed to be contacted on WhatsApp.</span></label>
      ${ro?'<p class="note small">Only a manager can connect WhatsApp.</p>':`<button class="btn pri" style="margin-top:14px" data-chgo="whatsapp">${I('wa')} Connect WhatsApp</button>`}`
    : W.status==='pending' ? `
      <div class="steps">
        <div class="stp done"><span>${I('check')}</span><div><b>Number received</b><div class="s">${prettyContact({channel:'whatsapp',contact:W.address})}</div></div></div>
        <div class="stp cur"><span>2</span><div><b>Approve on Meta</b><div class="s">We send you a link to approve MdSuite on Meta, the company behind WhatsApp. You confirm with a code on the clinic phone.</div></div></div>
        <div class="stp"><span>3</span><div><b>Live in your inbox</b><div class="s">Chats start showing up here, linked to patient files.</div></div></div>
      </div>
      ${ro?'':`<button class="btn sm ghost" style="margin-top:10px;padding:0" data-choff="whatsapp">Cancel setup</button>`}`
    : `<div class="li flat"><span class="tile wa">${I('wa')}</span><div class="grow"><div class="t">${prettyContact({channel:'whatsapp',contact:W.address})}</div><div class="s">Connected ${W.connected_at?dl(W.connected_at):''}</div></div></div>
      ${ro?'':`<button class="btn sm" style="margin-top:12px" data-choff="whatsapp">Disconnect</button>`}`;
  const addr = E.inbox_address;
  const em = E.status==='connected' ? `
      <div class="li flat"><span class="tile">${I('mail')}</span><div class="grow"><div class="t">${esc(addr||'')}</div><div class="s">Patients' replies land in your inbox</div></div>${addr?`<button class="iconbtn" data-copy="${esc(addr)}" aria-label="Copy address">${I('link')}</button>`:''}</div>
      ${ro?'':`<button class="btn sm" style="margin-top:12px" data-choff="email">Turn off</button>`}`
    : `<label for="ch-em">Sender name</label><input id="ch-em" value="${esc(E.display_name||S.clinic.name)}" ${ro?'disabled':''}>
      <p class="note small" style="margin-top:6px">${E.status==='pending'?'Your inbox address is being set up. Emails you send still go out now, and patients can reply once the address is live.':`Emails go out as “${esc(S.clinic.name)} via MdSuite”. When patients reply, the reply lands in your inbox next to their file.`}</p>
      ${ro?'':`<button class="btn ${E.status==='pending'?'':'pri'}" style="margin-top:14px" data-chgo="email">${I('mail')} ${E.status==='pending'?'Save':'Turn on email inbox'}</button>`}`;
  shell('settings', `
    <button class="btn sm ghost" style="padding:0;margin-bottom:12px" data-go="settings">${I('back')} Settings</button>
    <p class="note" style="max-width:620px">Answer WhatsApp and email from MdSuite. Every conversation is matched to the patient's file, so your team sees who they're talking to and when they're booked.</p>
    <div class="grid2" style="margin-top:16px;align-items:start">
      <div class="card chcard"><div class="row between"><div class="row" style="gap:12px"><span class="tile big wa">${I('wa')}</span><div><h3>WhatsApp Business</h3><div class="s">Official WhatsApp Business Platform</div></div></div>${ENT().wa?chip(W.status):`<span class="chip grey">${I('key')} Not on your plan</span>`}</div>
        <div style="margin-top:16px">${wa}</div>
        <div class="soon">${I('phone')} WhatsApp calls in MdSuite are coming later.</div></div>
      <div class="card chcard"><div class="row between"><div class="row" style="gap:12px"><span class="tile big">${I('mail')}</span><div><h3>Email</h3><div class="s">Send and receive from your inbox</div></div></div>${chip(E.status)}</div>
        <div style="margin-top:16px">${em}</div></div>
    </div>
    <div class="card flat" style="margin-top:16px"><h3>Good to know</h3>
      <ul class="howlist">
        <li><b>The 24-hour rule.</b> WhatsApp lets you reply freely for 24 hours after a patient's last message. After that, only approved reminder templates can be sent.</li>
        <li><b>Who can see messages.</b> Everyone on your team can read and reply. Opening a patient's conversation is recorded in their file's activity.</li>
        <li><b>Health details.</b> Ask patients not to send sensitive results over WhatsApp unless they're comfortable. Your privacy notice explains this.</li>
      </ul></div>`, {top:pageTop('Connected channels')});
}

function requestSheet(r){
  const s=sheet(`${sheetHead('Booking request')}
    <div class="summary">${AV(r.name)}<div class="grow"><b>${esc(r.name)}</b><div class="note small">${esc(r.phone)}${r.email?' · '+esc(r.email):''}</div></div></div>
    ${r.match?`<div class="banner green">${I('folder')}<div><b>Matches an existing file: ${esc(r.match.file_no)}.</b>${r.match.last?' Last visit '+monthsAgo(r.match.last)+'.':''}</div></div>`:''}
    <div class="list" style="margin-top:10px">${[['Visit',r.visit],['Doctor',r.provider],['Prefers',r.preferred],['Note',r.note],['Sent',dl(r.created_at)+', '+tl(r.created_at)],['WhatsApp',r.wa_consent?'Agreed to WhatsApp messages':'No WhatsApp consent']].filter(x=>x[1]).map(([k,v])=>`<div class="li"><div class="grow"><div class="s">${k}</div><div class="t">${esc(v)}</div></div></div>`).join('')}</div>
    <div class="grid2" style="margin-top:16px"><button class="btn pri wide" id="rq-book">${I('cal')} Book them in</button><button class="btn wide" id="rq-offer">${I('clock')} Send times</button></div>
    <div id="rq-out"></div>
    <button class="btn ghost wide" style="margin-top:8px" id="rq-close">Close request</button>`);
  s.querySelector('#rq-book').onclick=()=>{ closeSheet(); bookSheet('book', r.match?{id:r.match.id,full_name:r.name,file_no:r.match.file_no,phone:r.phone}:null, {source:'request',request:r.id,prov:r.provider_id,type:r.visit_type_id,prefill:{full_name:r.name,phone:r.phone,email:r.email}}); };
  s.querySelector('#rq-offer').onclick=async ev=>{ busy(ev.currentTarget,true);
    try{ const o=await rpc('request_offer',{p_id:r.id}); const times=(o.slots||[]).map(t=>`${dl(t)} ${tl(t)}`);
      const msg=`Hi ${r.name.split(' ')[0]}, this is ${S.clinic.name}. Thanks for your request. We can see you:\n${times.map(x=>'• '+x).join('\n')}\nReply with the one that suits you, or book here: ${o.link}`;
      s.querySelector('#rq-out').innerHTML=`<div class="banner green" style="margin-top:12px">${I('check')}<div>${o.emailed?'Times emailed to the patient.':'This patient has no email.'} ${times.length?'Open times: '+esc(times.join(', ')):'No open times in the next 2 weeks.'}</div></div><a class="btn wide" style="margin-top:8px" target="_blank" rel="noopener" href="https://wa.me/${waNum(r.phone)}?text=${encodeURIComponent(msg.replace(/\\n/g,'\n'))}">${I('wa')} Send the times on WhatsApp</a>`;
      busy(ev.currentTarget,false); loadList().then(()=>{ if(location.hash.startsWith('#app/inbox')) drawInbox(IB.D?.thread?.id); }); }
    catch(e){ toast(e.message); busy(ev.currentTarget,false); } };
  s.querySelector('#rq-close').onclick=async ev=>{ busy(ev.currentTarget,true); try{ await rpc('request_set',{p_id:r.id,p_status:'closed',p_appt:null}); closeSheet(); await loadList(); drawInbox(IB.D?.thread?.id); }catch(e){ toast(e.message); busy(ev.currentTarget,false); } };
}
document.addEventListener('click', async e=>{
  const t=e.target;
  const rq=t.closest('[data-rq]'); if(rq){ const r=(IB.reqs||[]).find(x=>x.id===rq.dataset.rq); if(r) requestSheet(r); return; }
  if(t.closest('[data-thbook]')){ const D=IB.D, th=D.thread, f=D.file; return bookSheet('book', f?{id:f.id,full_name:f.full_name,file_no:f.file_no,phone:f.phone}:null, {source:th.channel==='whatsapp'?'whatsapp':'desk', prefill:{full_name:th.contact_name||'', phone:th.channel==='whatsapp'?th.contact:'', email:th.channel==='email'?th.contact:''}}); }
  const th=t.closest('[data-th]'); if(th){ location.hash='#app/inbox/'+th.dataset.th; return; }
  const ch=t.closest('[data-ibch]'); if(ch){ IB.ch=ch.dataset.ibch; await loadList(); drawInbox(IB.D?.thread?.id); return; }
  if(t.closest('[data-ibst]')){ IB.status=IB.status==='open'?'done':'open'; await loadList(); drawInbox(IB.D?.thread?.id); return; }
  if(t.closest('[data-ibnew]')) return newMessageSheet();
  if(t.closest('#cm-send')) return sendNow();
  if(t.closest('[data-thlink]')) return linkFileSheet();
  const dn=t.closest('[data-thdone]'); if(dn){ const id=IB.D.thread.id; busy(dn,true); try{ await rpc('thread_set',{p_thread:id,p_status:dn.dataset.thdone,p_file:null}); toast(dn.dataset.thdone==='done'?'Marked done.':'Reopened.'); if(dn.dataset.thdone==='done'&&!wide()) location.hash='#app/inbox'; else pInbox(id); }catch(err){ toast(err.message); busy(dn,false); } return; }
  if(t.closest('[data-msgfile]')) return newMessageSheet(UI.D?.file?.id);
  const cp=t.closest('[data-copy]'); if(cp){ try{ await navigator.clipboard.writeText(cp.dataset.copy); toast('Copied.'); }catch(_){ toast(cp.dataset.copy); } return; }
  const go=t.closest('[data-chgo]'); if(go){
    const k=go.dataset.chgo;
    if(k==='whatsapp' && !document.getElementById('ch-wa-ok').checked) return toast('Tick the box to confirm.');
    busy(go,true);
    try{ S.chan = await rpc('channel_request',{p_clinic:S.clinic.id,p_kind:k,p_address:k==='whatsapp'?document.getElementById('ch-wa').value:null,p_name:k==='email'?document.getElementById('ch-em').value:null});
      toast(k==='whatsapp'?'Got it. We will send you a link to approve the connection.':S.chan.email.status==='connected'?'Email inbox is on.':'Saved.'); pChannels(); }
    catch(err){ toast(err.message); busy(go,false); }
    return;
  }
  const off=t.closest('[data-choff]'); if(off){
    const k=off.dataset.choff;
    const s=sheet(`${sheetHead(k==='whatsapp'?'Disconnect WhatsApp?':'Turn off email inbox?')}<p class="note">${k==='whatsapp'?'You will stop seeing new WhatsApp messages here. Past conversations stay in your inbox. Your WhatsApp Business app keeps working on your phone.':'Patients\' email replies will stop coming into MdSuite. Past conversations stay.'}</p><button class="btn dark wide" style="margin-top:16px" id="off-go">${k==='whatsapp'?'Disconnect':'Turn off'}</button>`);
    s.querySelector('#off-go').onclick=async ev=>{ busy(ev.currentTarget,true); try{ S.chan=await rpc('channel_disconnect',{p_clinic:S.clinic.id,p_kind:k}); closeSheet(); pChannels(); }catch(err){ toast(err.message); busy(ev.currentTarget,false); } };
  }
});
document.addEventListener('input', e=>{
  if(e.target.id==='cm-body'){ grow(e.target); if(IB.D) IB.draft[IB.D.thread.id]=e.target.value; }
  if(e.target.id==='cm-sub' && IB.D) IB.draft[IB.D.thread.id+'s']=e.target.value;
  if(e.target.id==='ib-q'){ clearTimeout(IB.qt); IB.qt=setTimeout(async()=>{ IB.q=e.target.value; await loadList(); const L=document.getElementById('ib-list'); if(L) L.innerHTML=IB.list.length?IB.list.map(t=>threadRow(t,IB.D?.thread?.id)).join(''):`<div class="empty small" style="padding:40px 16px">No messages match your search.</div>`; },250); }
});
document.addEventListener('keydown', e=>{
  if(e.target.id==='cm-body' && e.key==='Enter' && (e.metaKey||e.ctrlKey)){ e.preventDefault(); sendNow(); }
});
addEventListener('hashchange',()=>{ if(!location.hash.startsWith('#app/inbox')){ clearInterval(IB.timer); document.body.classList.remove('in-thread'); } });

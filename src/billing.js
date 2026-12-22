/* ============ Plans, pricing and billing ============ */
const PLANS_FALLBACK = [
  {tier:'solo',name:'Solo',blurb:'For one doctor running their own practice',monthly_jmd:7500,yearly_jmd:75000,max_doctors:1,max_logins:2,wa:false,wa_month:0,export:false,dash_full:false,sort:1},
  {tier:'clinic',name:'Clinic',blurb:'For practices with a small team',monthly_jmd:15000,yearly_jmd:150000,max_doctors:5,max_logins:6,wa:true,wa_month:500,export:true,dash_full:true,sort:2},
  {tier:'centre',name:'Medical Centre',blurb:'For larger centres with many doctors',monthly_jmd:30000,yearly_jmd:300000,max_doctors:null,max_logins:null,wa:true,wa_month:2000,export:true,dash_full:true,sort:3}];
const EVERY_PLAN = ['Your own booking page and QR poster','Listing in the MdSuite doctor directory','Online intake forms with e-signature','Patient files and full visit history','Email confirmations, reminders and receipts','Calendar, check-in and checkout','Access log and 2-step sign-in'];
const BILL = { cycle: LS.get('mds.cycle')||'monthly', plans:null };
const jmd = n => 'J$'+Number(n).toLocaleString('en-JM');
const lim = (n, one, many) => n==null ? `Unlimited ${many}` : `${n} ${n===1?one:many}`;

function planLines(p){
  return [
    lim(p.max_doctors,'doctor','doctors'),
    lim(p.max_logins,'team login','team logins'),
    p.wa ? `WhatsApp and email inbox, ${p.wa_month.toLocaleString()} WhatsApp replies a month` : 'Email inbox (WhatsApp on Clinic and up)',
    p.dash_full ? 'Full dashboard with any date range' : 'This month\'s dashboard',
    p.export ? 'Patient contact list export' : null,
    p.tier==='solo' ? 'Set it up yourself in minutes' : p.tier==='clinic' ? 'Guided setup call' : 'We set it up and help move your paper files',
    p.tier==='centre' ? 'Priority support' : null,
  ].filter(Boolean);
}
async function getPlans(){
  if(BILL.plans) return BILL.plans;
  try{ const r = await q(sb.from('plans').select('*').order('sort')); BILL.plans = (r&&r.length)?r:PLANS_FALLBACK; }catch(e){ BILL.plans = PLANS_FALLBACK; }
  return BILL.plans;
}
const priceOf = p => BILL.cycle==='yearly' ? p.yearly_jmd : p.monthly_jmd;
const cycleToggle = () => `<div class="seg cyc" role="group" aria-label="Billing"><button data-cyc="monthly" aria-pressed="${BILL.cycle==='monthly'}">Monthly</button><button data-cyc="yearly" aria-pressed="${BILL.cycle==='yearly'}">Yearly <span class="save">2 months free</span></button></div>`;

function planCard(p, opts={}){
  const pop = p.tier==='clinic', cur = opts.current===p.tier;
  const per = BILL.cycle==='yearly' ? '/year' : '/month';
  const sub = BILL.cycle==='yearly' ? `That's ${jmd(Math.round(p.yearly_jmd/12))} a month` : `or ${jmd(p.yearly_jmd)} a year`;
  return `<div class="pcard ${pop?'pop':''} ${cur?'cur':''}">
    ${pop?'<span class="pbadge">Most popular</span>':''}${cur?'<span class="pbadge cur">Your plan</span>':''}
    <h3>${esc(p.name)}</h3><p class="pblurb">${esc(p.blurb||'')}</p>
    <div class="pprice"><b>${jmd(priceOf(p))}</b><span>${per}</span></div><p class="psub">${sub}</p>
    ${opts.cta||''}
    <ul class="plist">${planLines(p).map(l=>`<li>${I('check')}<span>${esc(l)}</span></li>`).join('')}</ul>
  </div>`;
}

/* ---------- public pricing page ---------- */
async function pPricing(){
  const plans = await getPlans();
  const draw = () => {
    app.innerHTML = `<div class="top clear"><a class="brand" href="#">${LOCKUP}</a><span class="grow"></span><a class="btn sm" href="#login?as=clinic">Clinic sign in</a></div>
    <div class="wrap wide pricing">
      <div class="phero"><span class="chip">${I('clock')} 7-day free trial · no card needed</span>
        <h1 class="disp">Simple pricing<br><b>for clinics.</b></h1>
        <p class="note">Every plan includes online booking, digital forms and patient files. Pay for the size of your team.</p>${cycleToggle()}</div>
      <div class="pgrid">${plans.map(p=>planCard(p,{cta:`<a class="btn ${p.tier==='clinic'?'pri':'dark'} wide" href="#login?as=clinic&mode=up&tier=${p.tier}">Start 7-day free trial</a>`})).join('')}</div>
      <div class="card every"><h3>Every plan includes</h3><ul class="plist two">${EVERY_PLAN.map(l=>`<li>${I('check')}<span>${esc(l)}</span></li>`).join('')}</ul></div>
      <div class="sh"><h2>Questions</h2></div>
      <div class="faq">
        ${[['How does the free trial work?','You get 7 days to use MdSuite with real patients. No payment details needed. When the trial ends, your clinic is paused until you choose a plan. Nothing is deleted.'],
           ['How do I pay?','By bank transfer, or by card where available. Pay monthly, or pay yearly and get 2 months free. We confirm your payment and switch your plan on, usually within one business day.'],
           ['What happens if I don\'t renew?','You get 3 extra days after your plan ends. After that, online booking and your workspace are paused until you pay. Your patient records are kept safe.'],
           ['Can I change plans?','Yes. Pick a different plan in Plan and billing at any time. Your new plan starts when the payment is confirmed.'],
           ['Do patients pay anything?','No. Booking a doctor on MdSuite is free for patients.']]
          .map(([qq,a])=>`<details class="card flat"><summary>${qq}</summary><p class="note">${a}</p></details>`).join('')}
      </div>
      ${FOOT()}</div>`;
  };
  draw(); BILL.redraw = draw; reveal(app,'.pcard, .every, .faq details');
}

/* ---------- in-app: plan status ---------- */
async function loadPlan(){ try{ S.ps = await rpc('plan_status',{p_clinic:S.clinic.id}); }catch(e){ S.ps = null; } return S.ps; }
const ENT = () => S.ps?.plan || PLANS_FALLBACK[1];
const daysTo = iso => Math.ceil((new Date(iso)-Date.now())/864e5);

function trialBar(){
  const P=S.ps; if(!P) return '';
  if(P.status==='trial'){ const d=Math.max(0,daysTo(P.trial_ends));
    return `<a class="banner tb" href="#app/plan">${I('clock')}<div class="grow"><b>${d<=1?'Last day of your free trial':d+' days left in your free trial'}</b> · ${esc(P.plan.name)} plan</div><span class="btn sm pri">Choose plan</span></a>`; }
  if(P.status==='grace') return `<a class="banner red tb" href="#app/plan">${I('alert')}<div class="grow"><b>Your plan has ended.</b> Renew within ${Math.max(1,3+daysTo(P.paid_until))} days to avoid a pause.</div><span class="btn sm pri">Renew</span></a>`;
  if(P.status==='active' && P.paid_until && daysTo(P.paid_until)<=5) return `<a class="banner tb" href="#app/plan">${I('clock')}<div class="grow">Your ${esc(P.plan.name)} plan renews in ${daysTo(P.paid_until)} day${daysTo(P.paid_until)===1?'':'s'}.</div><span class="btn sm">Pay now</span></a>`;
  return '';
}
const upgradeCard = (title, text) => `<div class="lockcard">${I('key')}<div class="grow"><b>${title}</b><div class="s">${text}</div></div>${isMgr()?`<a class="btn sm pri" href="#app/plan">See plans</a>`:''}</div>`;
const meter = (label, used, max) => { const pct = max==null?0:Math.min(100,Math.round(100*used/Math.max(1,max)));
  return `<div class="meter"><div class="row between"><span>${label}</span><b>${used}${max==null?'':' of '+max}</b></div><div class="bar"><i style="width:${max==null?6:pct}%" class="${pct>=100?'full':''}"></i></div></div>`; };

async function pPlan(){
  await loadPlan(); const P=S.ps; const plans = P?.plans || await getPlans();
  const locked = P && !P.active;
  const statusHero = !P ? '' : P.status==='trial' ? `<div class="phead trial"><span class="chip">${I('clock')} Free trial</span><h2>${Math.max(0,daysTo(P.trial_ends))} days left</h2><p>Your trial of the ${esc(P.plan.name)} plan ends ${dl(P.trial_ends)}. Choose a plan to keep going without a break.</p></div>`
    : P.status==='active' ? `<div class="phead ok"><span class="chip">${I('check')} Active</span><h2>${esc(P.plan.name)} plan</h2><p>${P.paid_until?`Paid until ${dl(P.paid_until)} · ${P.billing==='yearly'?'yearly':'monthly'}`:'Active'}</p></div>`
    : P.status==='grace' ? `<div class="phead warn"><span class="chip red">${I('alert')} Ended</span><h2>Renew to avoid a pause</h2><p>Your ${esc(P.plan.name)} plan ended ${dl(P.paid_until)}. You have a few days before your workspace pauses.</p></div>`
    : `<div class="phead warn"><span class="chip red">${I('alert')} ${P.status==='suspended'?'Suspended':'Paused'}</span><h2>${P.status==='suspended'?'This clinic is suspended':'Your clinic is paused'}</h2><p>${P.status==='suspended'?'Contact MdSuite support.':(P.trial_ends&&P.tier&&!P.paid_until?'Your free trial has ended.':'Your plan has ended.')} Online booking and your workspace are paused until you choose a plan. Your patient records are safe.</p></div>`;
  const pending = P?.pending ? `<div class="banner">${I('clock')}<div class="grow"><b>Payment sent for confirmation.</b> ${esc(plans.find(x=>x.tier===P.pending.tier)?.name||'')} plan, ${P.pending.billing}, ${jmd(P.pending.amount_jmd)}${P.pending.reference?' · ref '+esc(P.pending.reference):''}. We usually confirm within one business day.</div></div>` : '';
  const usage = P ? `<div class="card"><h3>This plan's limits</h3>${meter('Doctors',P.usage.doctors,P.plan.max_doctors)}${meter('Team logins',P.usage.logins,P.plan.max_logins)}${P.plan.wa?meter('WhatsApp replies this month',P.usage.wa_month,P.plan.wa_month):''}</div>` : '';
  const cards = plans.map(p=>planCard(p,{current:P?.status==='active'||P?.status==='grace'?P.tier:null,
    cta: isMgr() ? `<button class="btn ${p.tier==='clinic'?'pri':'dark'} wide" data-buy="${p.tier}">${(P?.status==='active'&&P.tier===p.tier)?'Renew or pay ahead':'Choose '+esc(p.name)}</button>` : ''})).join('');
  const hist = P?.history?.length ? `<div class="sh"><h2>Payments</h2></div><div class="list">${P.history.map(h=>`<div class="li"><span class="tile">${I('receipt')}</span><div class="grow"><div class="t">${esc(plans.find(x=>x.tier===h.tier)?.name||h.tier)} · ${h.billing} · ${jmd(h.amount_jmd)}</div><div class="s">${dl(h.created_at)}${h.period_end?' · covers to '+dl(h.period_end):''}${h.decision_note?' · '+esc(h.decision_note):''}</div></div><span class="chip ${({approved:'',pending:'amber',rejected:'red',cancelled:'grey'})[h.status]}">${({approved:'Confirmed',pending:'Waiting',rejected:'Not matched',cancelled:'Replaced'})[h.status]}</span></div>`).join('')}</div>` : '';
  const body = `${statusHero}${pending}
    ${isMgr()?'':`<div class="banner">${I('user')}<div>Only a clinic manager can choose or pay for a plan.</div></div>`}
    <div class="row between" style="margin:18px 0 12px;flex-wrap:wrap;gap:10px"><h2 style="margin:0">Plans</h2>${cycleToggle()}</div>
    <div class="pgrid in">${cards}</div>
    ${usage?`<div style="margin-top:16px">${usage}</div>`:''}
    ${hist}
    <p class="note small" style="margin-top:16px">Prices are in Jamaican dollars. Questions about billing? ${BRAND.supportEmail?`Email <a href="mailto:${esc(BRAND.supportEmail)}">${esc(BRAND.supportEmail)}</a>`:'Contact the MdSuite team'}${BRAND.supportWhatsApp?` or <a href="https://wa.me/${BRAND.supportWhatsApp}" target="_blank" rel="noopener">WhatsApp us</a>`:''}.</p>`;
  BILL.redraw = pPlan;
  if(locked){
    app.innerHTML = `<div class="top"><a class="brand" href="#app/plan">${LOCKUP}</a><span class="grow"></span>${S.clinics.length>1?`<button class="btn sm" data-go="switch">Switch clinic</button>`:''}<button class="btn sm" data-go="signout">Sign out</button></div>
      <div class="wrap wide" style="max-width:1080px"><p class="note">${esc(S.clinic.name)}</p>${body}${FOOT()}</div>`;
    document.body.classList.add('paywall');
  } else {
    document.body.classList.remove('paywall');
    shell('more', body, {top:pageTop('Plan and billing')});
  }
}

/* payment sheet */
function buySheet(tier){
  const p=(S.ps?.plans||BILL.plans||PLANS_FALLBACK).find(x=>x.tier===tier), amt=priceOf(p), B=BRAND.pay||{}, ref=`MDS-${S.clinic.code||''}`;
  const hasBank = B.accountNumber && B.bankName;
  const s=sheet(`${sheetHead('Pay for '+esc(p.name))}
    <div class="paysum"><div><div class="s">${esc(p.name)} plan · ${BILL.cycle==='yearly'?'1 year':'1 month'}</div><b>${jmd(amt)}</b></div>${cycleToggle()}</div>
    <div class="seg" style="margin-top:14px" role="group" aria-label="Payment method"><button data-pm="bank" aria-pressed="true">Bank transfer</button>${B.cardLink?'<button data-pm="card" aria-pressed="false">Card</button>':''}</div>
    <div id="pm-bank">
      ${hasBank?`<div class="bankbox">${[['Bank',B.bankName],['Branch',B.branch],['Account name',B.accountName],['Account number',B.accountNumber],['Account type',B.accountType],['Description',ref]].filter(x=>x[1]).map(([k,v])=>`<div class="row between"><span>${k}</span><b>${esc(v)}</b>${k==='Account number'||k==='Description'?`<button class="iconbtn sm" data-copy="${esc(v)}" aria-label="Copy ${k}">${I('link')}</button>`:''}</div>`).join('')}</div>
        <p class="note small" style="margin-top:8px">Send ${jmd(amt)} and put <b>${esc(ref)}</b> in the description so we can match it.</p>`
       :`<div class="banner">${I('alert')}<div>Bank details are being set up. ${BRAND.supportWhatsApp?`<a href="https://wa.me/${BRAND.supportWhatsApp}?text=${encodeURIComponent('Hi, I want to pay for the '+p.name+' plan for '+S.clinic.name)}" target="_blank" rel="noopener">Message us on WhatsApp</a> for payment details.`:'Contact the MdSuite team for payment details.'}</div></div>`}
      <label for="pay-ref">Transfer reference from your bank</label><input id="pay-ref" placeholder="For example FT2612210045">
    </div>
    <div id="pm-card" hidden><p class="note">Pay securely by card on our payment page, then come back and tap “I've paid”.</p>${B.cardLink?`<a class="btn wide" style="margin-top:10px" href="${esc(B.cardLink)}" target="_blank" rel="noopener">${I('chev')} Open card payment</a>`:''}
      <label for="pay-cref">Receipt or confirmation number</label><input id="pay-cref" placeholder="From your card receipt"></div>
    <label for="pay-note">Note <span class="optl">(optional)</span></label><input id="pay-note" placeholder="Anything we should know">
    <button class="btn pri wide" style="margin-top:16px" id="pay-go">I've paid</button>
    <p class="note small center" style="margin-top:10px">We confirm your payment and switch your plan on, usually within one business day. You'll get an email.</p>`);
  let method='bank';
  s.querySelectorAll('[data-pm]').forEach(b=>b.onclick=()=>{ method=b.dataset.pm; s.querySelectorAll('[data-pm]').forEach(x=>x.setAttribute('aria-pressed',x===b)); s.querySelector('#pm-bank').hidden=method!=='bank'; s.querySelector('#pm-card').hidden=method!=='card'; });
  s.querySelector('#pay-go').onclick=async ev=>{
    const ref_ = method==='bank' ? s.querySelector('#pay-ref').value : s.querySelector('#pay-cref').value;
    if((ref_||'').trim().length<3) return toast(method==='bank'?'Enter the transfer reference from your bank.':'Enter the receipt number.');
    busy(ev.currentTarget,true);
    try{ S.ps = await rpc('request_payment',{p_clinic:S.clinic.id,p_tier:tier,p_billing:BILL.cycle,p_method:method,p_reference:ref_,p_note:s.querySelector('#pay-note').value}); closeSheet(); toast('Thanks. We\'ll confirm your payment and email you.'); pPlan(); }
    catch(e){ toast(e.message); busy(ev.currentTarget,false); }
  };
  BILL.sheetTier = tier;
}

/* ---------- admin: confirm payments (MdSuite team only) ---------- */
const ADM = { tab:'pending' };
async function pAdmin(){
  let ok=false; try{ ok = await rpc('is_admin'); }catch(e){}
  if(!ok){ app.innerHTML=`<div class="wrap"><div class="card empty" style="margin-top:40px">This page is for the MdSuite team.<div style="margin-top:12px"><a class="btn sm" href="#app">Back</a></div></div></div>`; return; }
  app.innerHTML = `<div class="top"><a class="brand" href="#app">${LOCKUP}</a><span class="chip" style="margin-left:6px">Admin</span><span class="grow"></span><a class="btn sm" href="#app">Back to clinic</a></div><div class="wrap wide" style="max-width:1000px">${spin()}</div>`;
  const plans = await getPlans(), nm = t => plans.find(x=>x.tier===t)?.name||t;
  let rows=[], clinics=[];
  try{ if(ADM.tab==='clinics') clinics = await rpc('admin_clinics'); else rows = await rpc('admin_payments',{p_status:ADM.tab==='pending'?'pending':null}); }catch(e){ toast(e.message); }
  const tabs = `<div class="seg" style="margin:6px 0 16px">${[['pending','Waiting'],['all','All payments'],['clinics','Clinics']].map(([k,l])=>`<button data-adt="${k}" aria-pressed="${ADM.tab===k}">${l}</button>`).join('')}</div>`;
  const pay = r => `<div class="card adm"><div class="row between" style="align-items:flex-start;gap:12px;flex-wrap:wrap"><div><h3>${esc(r.clinic)}</h3><p class="note small">${esc([r.parish,r.phone,r.email].filter(Boolean).join(' · '))}${r.by_name?' · sent by '+esc(r.by_name):''}</p></div>
      <div style="text-align:right"><b style="font-size:20px">${jmd(r.amount_jmd)}</b><div class="note small">${esc(nm(r.tier))} · ${r.billing} · ${r.method}</div></div></div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">${r.reference?`<span class="chip">Ref ${esc(r.reference)}</span>`:''}<span class="chip grey">${dl(r.created_at)}, ${tl(r.created_at)}</span><span class="chip ${r.status==='pending'?'amber':r.status==='approved'?'':'grey'}">${r.status}</span><span class="chip grey">Now: ${esc(nm(r.cur_tier))} · ${r.plan}${r.paid_until?' to '+dl(r.paid_until):''}</span></div>
    ${r.note?`<p class="note" style="margin-top:8px">“${esc(r.note)}”</p>`:''}
    ${r.status==='pending'?`<div class="row" style="margin-top:14px;gap:8px"><button class="btn pri sm" data-adok="${r.id}">${I('check')} Confirm payment</button><button class="btn sm" data-adno="${r.id}">Not matched</button></div>`:''}</div>`;
  const cl = c => `<div class="li"><span class="tile">${I('folder')}</span><div class="grow"><div class="t">${esc(c.name)}</div><div class="s">${esc(nm(c.tier))} · ${c.plan}${c.plan==='trial'?' to '+dl(c.trial_ends):c.paid_until?' to '+dl(c.paid_until):''} · ${c.doctors} doctor${c.doctors==1?'':'s'} · ${c.bookings_30d} bookings in 30 days</div></div><span class="chip ${c.active?'':'red'}">${c.active?'Active':'Paused'}</span></div>`;
  app.querySelector('.wrap').innerHTML = `<h1 class="disp" style="font-size:36px">Payments</h1>${tabs}
    ${ADM.tab==='clinics' ? `<div class="list">${clinics.map(cl).join('')||'<div class="empty">No clinics yet.</div>'}</div>` : rows.length ? rows.map(pay).join('') : `<div class="card empty"><div class="tile">${I('check')}</div>${ADM.tab==='pending'?'Nothing waiting. You\'re all caught up.':'No payments yet.'}</div>`}`;
}

document.addEventListener('click', async e=>{
  const t=e.target;
  const c=t.closest('[data-cyc]'); if(c){ BILL.cycle=c.dataset.cyc; LS.set('mds.cycle',BILL.cycle); if(document.querySelector('.sheet') && BILL.sheetTier){ closeSheet(); buySheet(BILL.sheetTier); } else if(BILL.redraw) BILL.redraw(); return; }
  const b=t.closest('[data-buy]'); if(b) return buySheet(b.dataset.buy);
  const at=t.closest('[data-adt]'); if(at){ ADM.tab=at.dataset.adt; return pAdmin(); }
  const ok=t.closest('[data-adok]'); if(ok){ const s=sheet(`${sheetHead('Confirm this payment?')}<p class="note">Only confirm once the money is in your account. The clinic's plan switches on straight away and they get an email.</p><label for="ad-n">Note to clinic <span class="optl">(optional)</span></label><input id="ad-n"><button class="btn pri wide" style="margin-top:16px" id="ad-go">Confirm and switch plan on</button>`);
    s.querySelector('#ad-go').onclick=async ev=>{ busy(ev.currentTarget,true); try{ await rpc('admin_decide',{p_id:ok.dataset.adok,p_ok:true,p_note:s.querySelector('#ad-n').value}); closeSheet(); toast('Confirmed. Plan is on.'); pAdmin(); }catch(x){ toast(x.message); busy(ev.currentTarget,false); } }; return; }
  const no=t.closest('[data-adno]'); if(no){ const s=sheet(`${sheetHead('Payment not matched')}<p class="note">The clinic gets an email asking them to check the reference and try again.</p><label for="ad-r">Reason</label><input id="ad-r" placeholder="No transfer with that reference yet"><button class="btn dark wide" style="margin-top:16px" id="ad-go">Send</button>`);
    s.querySelector('#ad-go').onclick=async ev=>{ busy(ev.currentTarget,true); try{ await rpc('admin_decide',{p_id:no.dataset.adno,p_ok:false,p_note:s.querySelector('#ad-r').value}); closeSheet(); pAdmin(); }catch(x){ toast(x.message); busy(ev.currentTarget,false); } }; return; }
});

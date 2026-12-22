/* ============ Router ============ */
async function route(){
  closeSheet();
  const h = decodeURIComponent(location.hash.replace(/^#\/?/,''));
  window.scrollTo(0,0);
  if(h==='privacy'||h==='terms') return legal(h);
  if(h.startsWith('c/')){ const [path,qs]=h.slice(2).split('?'); return clinicPage(path.split('/')[0], new URLSearchParams(qs||'')); }
  if(h.startsWith('v/')){ const [,tok,flag]=h.split('/'); return visitPage(tok, flag==='new', flag==='in'); }
  if(h==='me') return mePage();
  if(h==='welcome') return welcomePage();
  if(h.startsWith('find')){ UI.fromDir=1; return findPage(); }
  if(h.startsWith('d/')){ UI.fromDir=1; return doctorPage(h.slice(2).split('?')[0]); }
  if(h==='pricing') return pPricing();
  if(h.startsWith('login')){ const qs=new URLSearchParams(h.split('?')[1]||''); if(qs.get('tier')) LS.set('mds.tier',qs.get('tier')); if(qs.get('mode')==='up') return S.session?(location.hash='#app'):staffAuth('up'); return loginChooser(qs.get('as')); }
  if(h.startsWith('app')) return staffRoute(h);
  if(S.session && S.clinics.length) { location.hash='#app/today'; return; }
  return landing();
}
window.addEventListener('hashchange', route);
(function(){ const el=document.getElementById('intro'); if(!el) return;
  if(!document.documentElement.classList.contains('intro-on')){ el.remove(); return; }
  const done=()=>{ el.classList.add('gone'); setTimeout(()=>el.remove(),400); };
  el.addEventListener('click',done); setTimeout(()=>el.remove(),2600);
})();
addEventListener('hashchange',()=>{ document.body.classList.add('pg'); clearTimeout(window.__pg); window.__pg=setTimeout(()=>document.body.classList.remove('pg'),400); });
const ERRS={n:0};
function reportErr(msg,src){ try{ if(ERRS.n++>=5||!msg||/ResizeObserver|Script error/i.test(msg)) return; sb.rpc('log_error',{p_msg:String(msg).slice(0,500),p_src:src?String(src).slice(0,300):null,p_page:location.hash.slice(0,120),p_ua:navigator.userAgent.slice(0,200)}).then(()=>{},()=>{}); }catch(e){} }
addEventListener('error',e=>reportErr(e.message,(e.filename||'')+':'+(e.lineno||'')));
addEventListener('unhandledrejection',e=>reportErr(e.reason&&(e.reason.message||e.reason),'promise'));
addEventListener('scroll',()=>document.body.classList.toggle('scrolled',scrollY>8),{passive:true});
addEventListener('hashchange',()=>document.body.classList.remove('scrolled'));
(async function boot(){
  try{ const { data } = await sb.auth.getSession(); S.session = data.session; }catch(e){}
  if(S.session){ try{ S.clinics = await rpc('my_clinics'); }catch(e){} }
  if(S.session && FROM_AUTH_LINK){ UI.signedIn=1; history.replaceState(null,'',location.pathname+'#welcome'); }
  sb.auth.onAuthStateChange((ev, session) => {
    const was = !!S.session; S.session = session;
    if(ev==='SIGNED_OUT'){ Object.assign(S,{clinics:[],clinic:null,role:null}); }
    if(ev==='SIGNED_IN' && !was){ S.clinic=null; rpc('my_clinics').then(c=>{ S.clinics=c; if(!UI.signedIn){ UI.signedIn=1; location.hash='#welcome'; } else route(); }).catch(()=>route()); }
  });
  route();
})();

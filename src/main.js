/* ============ Router ============ */
async function route(){
  closeSheet();
  const h = decodeURIComponent(location.hash.replace(/^#\/?/,''));
  window.scrollTo(0,0);
  if(h==='privacy'||h==='terms') return legal(h);
  if(h.startsWith('c/')) return clinicPage(h.slice(2).split('/')[0]);
  if(h.startsWith('v/')){ const [,tok,flag]=h.split('/'); return visitPage(tok, flag==='new'); }
  if(h==='me') return mePage();
  if(h==='welcome') return welcomePage();
  if(h.startsWith('find')) return findPage();
  if(h.startsWith('d/')) return doctorPage(h.slice(2));
  if(h==='pricing') return pPricing();
  if(h.startsWith('login')){ const qs=new URLSearchParams(h.split('?')[1]||''); if(qs.get('tier')) LS.set('mds.tier',qs.get('tier')); if(qs.get('mode')==='up') return S.session?(location.hash='#app'):staffAuth('up'); return loginChooser(qs.get('as')); }
  if(h.startsWith('app')) return staffRoute(h);
  if(S.session && S.clinics.length) { location.hash='#app/today'; return; }
  return landing();
}
window.addEventListener('hashchange', route);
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

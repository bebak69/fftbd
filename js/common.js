(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dateText = (value) => value ? new Date(value).toLocaleString('en-BD',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Dhaka'}) + ' (BDT)' : 'To be announced';
  const moneyText = (value) => Number(value || 0) === 0 ? 'FREE' : `৳${Number(value).toLocaleString('en-BD')}`;
  const msg = (id, text, ok=false) => { const el=$(id); if(!el)return; el.textContent=text; el.className=`msg ${ok?'ok':'err'}`; };
  const clearMsg = (id) => { const el=$(id); if(el){el.textContent='';el.className='msg';} };
  const setBusy = (button, busy, busyText='PLEASE WAIT…') => { if(!button)return; if(busy){button.dataset.oldText=button.textContent;button.disabled=true;button.textContent=busyText;}else{button.disabled=false;button.textContent=button.dataset.oldText||button.textContent;} };
  const getNext = (fallback='dashboard.html') => {
    const next = new URLSearchParams(location.search).get('next') || fallback;
    return ['dashboard.html','admin.html'].includes(next) ? next : fallback;
  };
  const safeRedirect = (page) => { location.href = page; };
  const requireUser = async () => {
    if(!window.fftbd) throw new Error('Supabase client did not load. Refresh and try again.');
    const {data,error}=await window.fftbd.auth.getUser(); if(error)throw error;
    if(!data.user){const next=encodeURIComponent(location.pathname.split('/').pop()||'dashboard.html');location.href=`login.html?next=${next}`;return null;}
    return data.user;
  };
  const isAdmin = async (user) => {
    const {data,error}=await window.fftbd.from('profiles').select('is_admin').eq('id',user.id).maybeSingle();
    if(error)throw error; return data?.is_admin===true;
  };
  const logout = async () => { const {error}=await window.fftbd.auth.signOut(); if(error)throw error; location.href='index.html'; };
  document.addEventListener('DOMContentLoaded',()=>{
    $('menuBtn')?.addEventListener('click',()=>$('navlinks')?.classList.toggle('open'));
    document.querySelectorAll('#navlinks a').forEach(a=>a.addEventListener('click',()=>$('navlinks')?.classList.remove('open')));
    $('logoutBtn')?.addEventListener('click',async()=>{try{await logout();}catch(e){console.error(e);alert(e.message);}});
  });
  window.FFT = { $, esc, dateText, moneyText, msg, clearMsg, setBusy, getNext, safeRedirect, requireUser, isAdmin, logout };
})();

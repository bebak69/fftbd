(() => {
  const { $, esc, dateText, moneyText } = window.FFT;
  let tournaments=[];
  function render(){
    const q=($('searchTournaments')?.value||'').trim().toLowerCase(), status=$('filterStatus')?.value||'all';
    const rows=tournaments.filter(t=>(status==='all'||t.status===status)&&(!q||String(t.name||'').toLowerCase().includes(q)||String(t.prize_pool||'').toLowerCase().includes(q)));
    $('tournamentList').innerHTML=rows.length?rows.map(t=>`<article class="card"><div class="card-top"><strong>${esc(t.name)}</strong><span class="status ${esc(t.status)}">${esc(t.status)}</span></div><div class="card-body"><div class="meta"><div><span>STARTS (BANGLADESH)</span><b>${esc(dateText(t.starts_at))}</b></div><div><span>ENTRY</span><b>${esc(moneyText(t.entry_fee))}</b></div><div><span>PRIZE POOL</span><b>${esc(t.prize_pool||'Details soon')}</b></div><div><span>TEAM SLOTS</span><b>${esc(t.team_slots)}</b></div></div><a class="btn primary" href="login.html?next=dashboard.html&tournament=${encodeURIComponent(t.id)}" ${t.status!=='open'?'aria-disabled="true"':''}>${t.status==='open'?'JOIN TOURNAMENT ↗':'VIEW DETAILS'}</a></div></article>`).join(''):'<div class="loading">No tournaments match this filter.</div>';
  }
  async function load(){
    $('homeStatus').textContent='Connecting to FFT BD…'; $('tournamentList').innerHTML='<div class="loading">Loading tournaments…</div>';
    try{
      if(!window.fftbd)throw new Error('Supabase library not available. Refresh this page.');
      const [{data,error},countRes]=await Promise.all([
        window.fftbd.from('tournaments').select('id,name,starts_at,entry_fee,prize_pool,team_slots,status').order('starts_at',{ascending:true}),
        window.fftbd.from('registrations').select('id',{count:'exact',head:true})
      ]);
      if(error)throw error;
      tournaments=data||[]; $('openCount').textContent=tournaments.filter(t=>t.status==='open').length;
      $('teamCount').textContent=countRes.count??'—'; render(); $('homeStatus').textContent=`${tournaments.length} tournament(s) found.`;
    }catch(e){console.error(e);$('tournamentList').innerHTML='<div class="loading">Could not load tournaments. Please refresh later.</div>';$('homeStatus').textContent=e.message||'Connection issue';}
  }
  document.addEventListener('DOMContentLoaded',()=>{$('year').textContent=new Date().getFullYear();$('searchTournaments').addEventListener('input',render);$('filterStatus').addEventListener('change',render);$('refreshBtn').addEventListener('click',load);load();});
})();

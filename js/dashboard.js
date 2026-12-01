(() => {
  const { $, esc, dateText, moneyText, msg, clearMsg, requireUser } = window.FFT;
  let user=null, meta={}, tournaments=[];
  const validUid=v=>/^[0-9]{5,20}$/.test(String(v||'').trim());
  async function loadProfile(){
    meta=user.user_metadata||{};
    $('welcomeText').textContent=`Signed in as ${user.email||'FFT BD player'}`;
    $('ign').value=meta.ff_ign||'';$('uid').value=meta.ff_uid||'';$('teamName').value=meta.team_name||'';$('substitute').value=meta.substitute||'';
    $('p2ign').value=meta.roster?.[1]?.ign||'';$('p2uid').value=meta.roster?.[1]?.uid||'';$('p3ign').value=meta.roster?.[2]?.ign||'';$('p3uid').value=meta.roster?.[2]?.uid||'';$('p4ign').value=meta.roster?.[3]?.ign||'';$('p4uid').value=meta.roster?.[3]?.uid||'';
    updateSummary();
  }
  function updateSummary(){ $('summaryIgn').textContent=$('ign').value||'Not set';$('summaryUid').textContent=$('uid').value||'Not set';const complete=$('teamName').value.trim()&&$('ign').value.trim()&&validUid($('uid').value)&&$('p2ign').value.trim()&&validUid($('p2uid').value)&&$('p3ign').value.trim()&&validUid($('p3uid').value)&&$('p4ign').value.trim()&&validUid($('p4uid').value);$('summaryRoster').textContent=complete?'4 players ready':'Incomplete'; }
  async function saveMeta(patch){const {data,error}=await window.fftbd.auth.updateUser({data:{...meta,...patch}});if(error)throw error;user=data.user;meta=user.user_metadata||{};updateSummary();}
  async function loadTournaments(){
    const {data,error}=await window.fftbd.from('tournaments').select('id,name,starts_at,entry_fee,prize_pool,team_slots,status').order('starts_at',{ascending:true});if(error)throw error;tournaments=data||[];
    const open=tournaments.filter(t=>t.status==='open');$('dashboardTournaments').innerHTML=open.length?open.map(t=>`<article class="card"><div class="card-top"><strong>${esc(t.name)}</strong><span class="status">OPEN</span></div><div class="card-body"><div class="meta"><div><span>STARTS (BDT)</span><b>${esc(dateText(t.starts_at))}</b></div><div><span>ENTRY</span><b>${esc(moneyText(t.entry_fee))}</b></div><div><span>PRIZE POOL</span><b>${esc(t.prize_pool||'Details soon')}</b></div><div><span>TEAM SLOTS</span><b>${esc(t.team_slots)}</b></div></div><button class="btn primary" data-join="${esc(t.id)}" type="button">JOIN TOURNAMENT ↗</button></div></article>`).join(''):'<div class="loading">There are no open tournaments right now.</div>';
    $('dashboardTournaments').querySelectorAll('[data-join]').forEach(b=>b.addEventListener('click',()=>joinTournament(b.dataset.join,b)));
  }
  async function joinTournament(id,button){
    clearMsg('joinMsg');const t=tournaments.find(x=>x.id===id);if(!t||t.status!=='open'){msg('joinMsg','This tournament is not open for registration.');return;}
    if(Number(t.entry_fee||0)>0){msg('joinMsg','This platform currently accepts free-entry tournaments only.');return;}
    const roster=[{ign:$('ign').value.trim(),uid:$('uid').value.trim(),role:'captain'},{ign:$('p2ign').value.trim(),uid:$('p2uid').value.trim(),role:'player'},{ign:$('p3ign').value.trim(),uid:$('p3uid').value.trim(),role:'player'},{ign:$('p4ign').value.trim(),uid:$('p4uid').value.trim(),role:'player'}];
    if(!$('teamName').value.trim()||roster.some(p=>!p.ign||!validUid(p.uid))){msg('joinMsg','Complete and save your player profile and all four squad members before joining.');location.hash='#profile';return;}
    button.disabled=true;button.textContent='SUBMITTING…';
    try{
      const {data:existing,error:checkError}=await window.fftbd.from('registrations').select('id,status').eq('user_id',user.id).eq('tournament_id',id).maybeSingle();if(checkError)throw checkError;if(existing)throw new Error(`Your account already has a registration for this tournament (${existing.status}).`);
      const payload={user_id:user.id,tournament_id:id,team_name:$('teamName').value.trim(),captain_name:roster[0].ign,captain_uid:roster[0].uid,captain_phone:'Not provided',players:roster,substitute:$('substitute').value.trim()||null,status:'pending'};
      const {error}=await window.fftbd.from('registrations').insert(payload);if(error)throw error;msg('joinMsg','Registration submitted! Your status is Pending until an FFT BD admin reviews it.',true);await loadMyRegs();
    }catch(e){msg('joinMsg',e.message||'Could not submit registration.');}finally{button.disabled=false;button.textContent='JOIN TOURNAMENT ↗';}
  }
  async function loadMyRegs(){
    const {data,error}=await window.fftbd.from('registrations').select('id,tournament_id,team_name,status,created_at').eq('user_id',user.id).order('created_at',{ascending:false}).limit(50);
    if(error){$('myRegs').innerHTML='<tr><td colspan="4">Could not load registrations. Check your RLS policies.</td></tr>';return;}
    const names=Object.fromEntries(tournaments.map(t=>[t.id,t.name]));$('myRegs').innerHTML=data?.length?data.map(r=>`<tr><td>${esc(names[r.tournament_id]||'Tournament')}</td><td>${esc(r.team_name)}</td><td><span class="pill">${esc(r.status)}</span></td><td>${esc(dateText(r.created_at))}</td></tr>`).join(''):'<tr><td colspan="4">No registrations yet.</td></tr>';
  }
  document.addEventListener('DOMContentLoaded',async()=>{
    try{user=await requireUser();if(!user)return;await loadProfile();
      $('profileForm').addEventListener('submit',async e=>{e.preventDefault();clearMsg('profileMsg');try{const ign=$('ign').value.trim(),uid=$('uid').value.trim();if(!ign||!validUid(uid))throw new Error('Enter an IGN and a numeric UID (5–20 digits).');await saveMeta({ff_ign:ign,ff_uid:uid});msg('profileMsg','Player profile saved.',true);}catch(err){msg('profileMsg',err.message);}});
      $('rosterForm').addEventListener('submit',async e=>{e.preventDefault();clearMsg('rosterMsg');try{const roster=[{ign:$('ign').value.trim(),uid:$('uid').value.trim(),role:'captain'},{ign:$('p2ign').value.trim(),uid:$('p2uid').value.trim(),role:'player'},{ign:$('p3ign').value.trim(),uid:$('p3uid').value.trim(),role:'player'},{ign:$('p4ign').value.trim(),uid:$('p4uid').value.trim(),role:'player'}];if(!roster[0].ign||!validUid(roster[0].uid)||roster.slice(1).some(p=>!p.ign||!validUid(p.uid)))throw new Error('Save your own IGN/UID and enter all three teammates with valid UIDs first.');if(!$('teamName').value.trim())throw new Error('Enter a team name.');await saveMeta({team_name:$('teamName').value.trim(),roster,substitute:$('substitute').value.trim()});msg('rosterMsg','Squad roster saved. You can now join an open tournament with one click.',true);}catch(err){msg('rosterMsg',err.message);}});
      ['ign','uid','teamName','p2ign','p2uid','p3ign','p3uid','p4ign','p4uid'].forEach(id=>$(id).addEventListener('input',updateSummary));
      await loadTournaments();await loadMyRegs();
    }catch(e){console.error(e);document.querySelector('main').innerHTML=`<section><div class="wrap"><div class="panel">Could not load your dashboard: ${window.FFT.esc(e.message)}. <a class="btn primary" href="login.html">LOGIN AGAIN</a></div></div></section>`;}
  });
})();

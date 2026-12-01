(() => {
  const { $, msg, clearMsg, setBusy, getNext } = window.FFT;
  const client=()=>{if(!window.fftbd)throw new Error('Supabase client did not load. Refresh the page.');return window.fftbd;};
  async function goAfterLogin(user){
    const {data:profile,error}=await client().from('profiles').select('is_admin').eq('id',user.id).maybeSingle();
    if(error)console.warn('Admin profile lookup:',error.message);
    const wanted=getNext('dashboard.html');
    location.href=(profile?.is_admin===true && wanted==='admin.html')?'admin.html':(wanted==='admin.html'?'dashboard.html':wanted);
  }
  document.addEventListener('DOMContentLoaded',async()=>{
    const mode=new URLSearchParams(location.search).get('mode'); if(mode==='signup')$('formHeading').textContent='CREATE PLAYER ACCOUNT';
    try{const {data}=await client().auth.getUser();if(data.user)await goAfterLogin(data.user);}catch(e){console.error(e);}
    $('loginBtn').addEventListener('click',async()=>{
      const b=$('loginBtn');setBusy(b,true);clearMsg('authMessage');
      try{const email=$('email').value.trim(),password=$('password').value;if(!email||!password)throw new Error('Enter your email and password.');const {data,error}=await client().auth.signInWithPassword({email,password});if(error)throw error;await goAfterLogin(data.user);}
      catch(e){msg('authMessage',e.message||'Login failed.');}finally{setBusy(b,false);}
    });
    $('signupBtn').addEventListener('click',async()=>{
      const b=$('signupBtn');setBusy(b,true);clearMsg('authMessage');
      try{const email=$('email').value.trim(),password=$('password').value;if(!email||password.length<8)throw new Error('Enter a valid email and a password with at least 8 characters.');const {data,error}=await client().auth.signUp({email,password,emailRedirectTo:location.origin+'/login.html'});if(error)throw error;if(data.session&&data.user)await goAfterLogin(data.user);else msg('authMessage','Account created. Check your email for the confirmation link, then return here to log in.',true);}
      catch(e){msg('authMessage',e.message||'Could not create account.');}finally{setBusy(b,false);}
    });
    $('resetBtn').addEventListener('click',async()=>{
      const b=$('resetBtn');setBusy(b,true);clearMsg('authMessage');
      try{const email=$('email').value.trim();if(!email)throw new Error('Enter your email address first.');const {error}=await client().auth.resetPasswordForEmail(email,{redirectTo:location.origin+'/login.html'});if(error)throw error;msg('authMessage','If the account exists, a password reset email has been sent.',true);}
      catch(e){msg('authMessage',e.message||'Could not send reset email.');}finally{setBusy(b,false);}
    });
  });
})();

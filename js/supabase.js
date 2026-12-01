// FFT BD public client configuration. Publishable key is safe for browser use when RLS is enabled.
// NEVER put a Supabase service_role or secret key in frontend files.
(() => {
  const SUPABASE_URL = 'https://zbegrpjdfjghknxfoslc.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_St2zVzDMWhFKwO2uy4gx9w_Bwlfnqk2';
  if (!window.supabase) {
    console.error('Supabase JS library did not load.');
    return;
  }
  window.fftbd = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true }
  });
})();

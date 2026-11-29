# fftbd
# FREE FIRE TOURNAMENT BD (FFT BD)

This is a responsive HTML/CSS/JavaScript tournament site prepared for GitHub + Cloudflare Pages, with Supabase as the real backend.

## Included
- Premium dark esports-style responsive interface
- Tournament listings
- Account sign-up/sign-in
- Team registration (requires a signed-in account)
- Admin approval/rejection of registrations
- Admin tournament creation
- Admin announcements
- Match result entry
- Leaderboard calculated from saved match results
- Basic English/Bangla text toggle and light/dark theme toggle

## 1. Create the backend
1. Create a Supabase project at https://supabase.com/
2. Open **SQL Editor** in your Supabase dashboard.
3. Paste and run all of `schema.sql`.
4. Open **Project Settings → API** and copy the Project URL and `anon` / publishable key.

## 2. Connect the website
Open `index.html` and find:
```js
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";
const SUPPORT_EMAIL = "YOUR_SUPPORT_EMAIL";
```
Replace those three values with your own Supabase Project URL, anon/public key, and a support email you control.

The anon key is intended for browser use. Never put a Supabase `service_role` key or any secret key in this file.

## 3. Create your admin account
1. Deploy the site and create an account using the website.
2. In Supabase → SQL Editor, run this command after replacing the email:
```sql
update public.profiles
set is_admin = true
where id = (select id from auth.users where email = 'YOUR_LOGIN_EMAIL');
```
3. Sign out and sign back in. The Admin Control Room should appear.

Do not grant admin access to people you do not trust. Never share your own login password.

## 4. Deploy to Cloudflare Pages
- Keep `index.html` at the project root.
- Build command: leave blank.
- Build output directory: `/` (or `.` if the Cloudflare form rejects `/`).
- Commit and push the updated files to your GitHub repository. Cloudflare Pages should redeploy automatically.

## Important limitations / launch checklist
- The database and authentication become live only after completing the Supabase setup above.
- This starter uses a basic client-side interface. Before a public launch, configure Supabase Auth email confirmation, add CAPTCHA/rate limits, privacy/retention rules, and test all RLS policies with separate normal-user and admin accounts.
- Do not collect unnecessary personal information; use a support email rather than publishing a personal phone number.
- Entry fee in the UI is display-only. There is no deposit, withdrawal, wallet, or payment processing. Do not collect payment PINs, OTPs, passwords, or payment credentials. Any real payment flow requires an approved payment provider and appropriate legal/guardian oversight.
- This is an independent community tournament site and is not affiliated with or endorsed by Garena or Free Fire.

FFT BD MULTI-PAGE STARTER

Files:
- index.html: public home page and public tournament list
- login.html: player login / account creation
- dashboard.html: player profile, saved UID/IGN, squad roster, one-click tournament registration, registration status
- admin.html: admin-only tournament creation, registration approval/rejection, announcements
- css/style.css: shared design
- js/supabase.js: Supabase browser client configuration
- js/common.js: shared utilities and access helpers
- js/home.js, auth.js, dashboard.js, admin.js: page logic
- sitemap.xml: public homepage only; private pages intentionally excluded
- robots.txt: asks crawlers not to index login/player/admin pages

IMPORTANT BEFORE DEPLOYING:
1. Make a backup of the currently working GitHub repository.
2. Upload the contents of this folder to the repository root, preserving the css/ and js/ folders.
3. This uses the existing Supabase URL and PUBLIC publishable key. Never put a service_role/secret key in browser code.
4. Player IGN, UID, team name and roster are saved in the signed-in user's Supabase Auth user_metadata. This avoids changing the existing database schema. These fields are profile data, NOT admin permissions.
5. The admin page checks public.profiles.is_admin and also relies on Supabase RLS policies. Do not grant admin status from the frontend.
6. The existing registrations table is expected to contain: user_id, tournament_id, team_name, captain_name, captain_uid, captain_phone, players (jsonb), substitute, status, created_at. The tournaments table is expected to contain: id, name, starts_at, entry_fee, prize_pool, team_slots, status. announcements is expected to contain title, body, created_at.
7. This first version supports free-entry tournaments only. Do not add real-money payments or wallet balances to this build.
8. The code does not enforce tournament slot capacity at database level. Keep registrations under manual control until a safe database-side slot-limit function/constraint is implemented.
9. After uploading, test signup/login, save profile, save roster, submit one test registration, approve/reject it from an authorized admin account, and verify the player sees the status. Test on a spare tournament first.
10. If the Cloudflare Worker does not serve additional static files from the repository automatically, its deployment configuration must be updated to publish the css/ and js/ assets and the four HTML files. Simply adding files to GitHub will not guarantee that a custom Worker serves them.

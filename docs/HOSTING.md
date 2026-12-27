# Putting OmniDnD online with accounts

The live app is **https://omnidnd.kamivour.workers.dev**, hosted on Cloudflare Workers static assets. Netlify has been retired; the existing Supabase project still provides accounts and sync.

Accounts are optional. Without the two settings in step 3, the app builds as a guest-only site and works exactly as it does locally. Do not create another Supabase project for routine site updates.

**Existing installations:** Run [the character links migration](../supabase/migrations/20261124150000_character_links.sql) once in the existing project's SQL Editor. It adds the link table and functions. Deploy the updated app after the migration. An older app can still run with the added table in place.

If party members cannot see each other's Backstory or Wishlist, run [the party story migration](../supabase/migrations/20261227120000_party_story.sql) once, then have each player sync. Running `20261117110000_join_requests.sql` again undoes it, so run the party story file again afterwards.

## 1. Create the account database (Supabase, free tier)

1. Sign up at supabase.com and create a project. Pick a region near your players.
2. Open **SQL Editor** and run each file in `supabase/migrations/` once, oldest first: `20261106120000_sync_entities.sql`, `20261109150000_profiles.sql` (display names), `20261109160000_delete_account.sql` (delete account), `20261109170000_party.sql` (shared campaigns), `20261117110000_join_requests.sql` (join approval and private journals), `20261119120000_dm_seat.sql` (choose the DM seat when joining), then `20261119130000_display_names.sql` (unique display names; it stops and lists any names two accounts share, so ask those players to rename first), `20261119140000_profile_avatars.sql` (profile pictures). Already set up? Run only the files you have not run.
3. Open **Authentication → Sign In / Providers**, keep **Email** enabled, and turn **Confirm email** off (D231). Supabase's built-in sender allows only about 2 emails per hour for the whole project, so with confirmation on, one or two signups block everyone else for an hour. With it off, a new account is signed in at once, but anyone can register an address they do not own.
   - Password-reset emails still use that small limit. To raise it, set up custom SMTP (**Authentication → Emails → SMTP Settings**, for example with Brevo's free plan), then raise the limit under **Authentication → Rate Limits**.
   - Accounts created while confirmation was on and never confirmed still cannot sign in. Confirm them in **SQL Editor**: `update auth.users set email_confirmed_at = now() where email = '<their email>' and email_confirmed_at is null;`

## 2. Copy the public connection values

Open **Project Settings → API** (or **Data API**) and copy:

- the **Project URL** (`https://<project>.supabase.co`)
- the **anon / publishable** key

The anon key is meant to be public. The database rules from step 1 stop anyone from reading or changing another person's rows. Never put the **service_role / secret** key in the app.

## 3. Build with accounts turned on

Create `.env.local` in the project folder (it is ignored by git):

```
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon key>
```

Run `npm run dev` to try sign-in locally, or `npm run build` to produce `dist/`.

## 4. Publish the static site

Use the existing Cloudflare Worker, `omnidnd`. [wrangler.jsonc](../wrangler.jsonc) uploads `dist/` and sets `not_found_handling: "single-page-application"` so direct app links open correctly, as described in [Cloudflare's SPA guide](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/).

For a local deployment, authenticate Wrangler to the existing Cloudflare account, run `npm run build` with the two Supabase values from step 3, then run `npx wrangler deploy`. For a connected Cloudflare build, set build command `npm run build`, deploy command `npx wrangler deploy`, and those same values as build environment variables; this guide does not establish whether automatic builds are configured.

The `VITE_…` values are embedded during the build; setting them only as Worker runtime secrets does not enable accounts. The app lives at `/` and needs no separate Worker API for static hosting.

## 5. Tell Supabase where the site lives

In **Authentication → URL Configuration**, use `https://omnidnd.kamivour.workers.dev` as **Site URL** so confirmation emails link back to the app. Under **Redirect URLs**, include `https://omnidnd.kamivour.workers.dev/reset-password` (and `http://localhost:5173/reset-password` for local work). Verify these settings in the existing project; updating this guide does not change Supabase configuration.

## Checking it works

Sign in on two devices, change a character on one, press **Sync now** on both, and confirm the change arrives. Change the same character on both before syncing to see the "which version to keep" prompt.

For M40, use a second account to request a campaign ID, approve it in Campaign Settings → Party, and bring an existing character. Confirm that the other account can read that character but cannot edit it, including as DM.

The M40 migration is additive: existing invites still work, and rolling back the app does not require dropping the request table. Close old app windows, reopen the updated app and have owners sync to replace older shared snapshots with versions that omit journals and Undo patches; this migration does not rewrite old snapshots by itself.

`npm run check:party` verifies live database permissions using disposable accounts in a **throwaway Supabase project only**. Browser checks use a fake backend and do not prove deployed row-level security.

For M49, publish a Bench character from a signed-in session and open its link in a private window. Update the snapshot, reopen the link, then revoke it and check that the private window reports it unavailable on reload.

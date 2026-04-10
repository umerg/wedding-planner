# Deployment Guide

Step-by-step instructions to get the Wedding Planner app live. Total time: ~15 minutes.

---

## Step 1: Create a Supabase project

1. Go to https://supabase.com and sign in (or create a free account)
2. Click **New Project**
3. Pick your organisation (or create one — any name is fine)
4. Fill in:
   - **Project name**: `wedding-planner` (or anything you like)
   - **Database password**: generate one and save it somewhere — you won't need it in the app, but Supabase requires it
   - **Region**: pick the one closest to you
5. Click **Create new project** and wait ~1 minute for it to spin up

## Step 2: Run the database schema

This creates the 5 tables (budget, guests, vendors, timeline, todos), sets permissions, and inserts starter data.

1. In your Supabase project dashboard, click **SQL Editor** in the left sidebar
2. Click **New Query** (top-left)
3. Open the file `supabase/schema.sql` from this project in any text editor, and **copy the entire contents**
4. Paste it into the SQL Editor
5. Click the green **Run** button (or press Cmd+Enter)
6. You should see "Success. No rows returned" — that's correct

To verify it worked:
1. Click **Table Editor** in the left sidebar
2. You should see 5 tables: `budget`, `guests`, `vendors`, `timeline`, `todos`
3. Click `budget` — you should see 14 rows (Venue, Catering, Photography, etc.)
4. Click `todos` — you should see 9 rows (Set wedding date, Finalise budget, etc.)

## Step 3: Get your Supabase keys

1. In the Supabase dashboard, click **Settings** (gear icon) in the left sidebar
2. Click **API** under Configuration
3. You need two values from this page:
   - **Project URL** — looks like `https://abcdefgh.supabase.co`
   - **anon public** key (under Project API keys) — a long string starting with `eyJ...`

## Step 4: Update your local .env.local

Open `.env.local` in the project root and replace the placeholder values:

```
NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Leave `PASSWORD_HASH` and `JWT_SECRET` as they are. The default password is `wedding2026`.

### Changing the password

If you want a different password, run this in your terminal:

```bash
node -e "const b = require('bcryptjs'); console.log(b.hashSync('YOUR_NEW_PASSWORD', 10))"
```

Replace `YOUR_NEW_PASSWORD` with the password you want. Copy the output (starts with `$2b$10$...`) and replace the `PASSWORD_HASH` value in `.env.local`.

## Step 5: Test locally

```bash
npm run dev
```

Open http://localhost:3000 — you should be redirected to the login page. Enter `wedding2026` (or your custom password). You should see the planner with the seeded budget categories, timeline events, and to-do items.

Try editing a cell, then refresh the page — the change should persist.

## Step 6: Push to GitHub

If you don't have the GitHub CLI (`gh`), install it first: https://cli.github.com

```bash
git add .
git commit -m "Initial wedding planner app"
gh repo create wedding-planner --private --source=. --push
```

This creates a **private** GitHub repo and pushes your code. Private means only you can see the source code.

If you prefer to do this manually:
1. Go to https://github.com/new
2. Create a new **private** repository called `wedding-planner`
3. Follow the "push an existing repository" instructions shown on the page

## Step 7: Deploy to Vercel

1. Go to https://vercel.com and sign in with your GitHub account
2. Click **Add New** > **Project**
3. Find `wedding-planner` in the repo list and click **Import**
4. Before clicking Deploy, expand **Environment Variables** and add these four:

   | Name | Value |
   |------|-------|
   | `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL (from Step 3) |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key (from Step 3) |
   | `PASSWORD_HASH` | The bcrypt hash from your `.env.local` |
   | `JWT_SECRET` | The hex string from your `.env.local` |

5. Click **Deploy** and wait ~1 minute
6. Vercel will give you a URL like `https://wedding-planner-abc123.vercel.app`
7. Visit it — you should see the login page. Enter the password and you're in.

## Step 8: Share with family

Send the Vercel URL and the password to your family. That's it — anyone with the password can view and edit the planner from any device.

---

## Troubleshooting

**"Wrong password" but I'm entering the right one**
- Make sure the `PASSWORD_HASH` in Vercel env vars is the exact bcrypt hash, including the leading `$2b$10$...`
- If you copy-pasted and it got mangled, regenerate it with the node command in Step 4

**Tables are empty / "Loading..." forever**
- Check that `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are correct in Vercel env vars
- Check that you ran the schema SQL (Step 2) — go to Supabase Table Editor and verify rows exist
- Open browser DevTools (F12) > Console tab — look for error messages

**Changes don't persist after refresh**
- This usually means the RLS policies weren't created. Go to Supabase SQL Editor and run just the RLS section from `schema.sql` (the `alter table ... enable row level security` and `create policy` lines)

**Redirects to /login even after entering password**
- Make sure `JWT_SECRET` is set in Vercel env vars
- Try clearing your cookies and logging in again

**Want to redeploy after making changes**
- Just push to GitHub: `git add . && git commit -m "your message" && git push`
- Vercel automatically redeploys on every push

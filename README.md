# PagePilot — Facebook Page Auto Like & Auto Reply

Developed by **Ft Nawab**. Next.js + Tailwind CSS. No database. Deploys to Vercel.

## What it does, and what Meta does not allow

| Request | Status |
|---|---|
| Auto **Like** on new comments on your Page's posts | Supported |
| Auto reply to new comments on your Page's posts | Supported |
| Love, Care, Haha, Wow, Sad, Angry | **Not possible.** The API has no way to publish them; shown disabled |
| Acting on personal profiles, friends, groups or other people's Pages | **Not possible / not allowed** |
| Running with the browser closed | Not included. That needs a server worker or webhooks plus a database |

Safeguards: only comments posted after you press Start; one reply per person per post; the server checks Facebook for an existing Page reply first; minimum delays (10s like, 30s reply); at most 30 actions per hour; stops on rate-limit, policy or permission errors. The hourly limit is enforced in the browser.

It reads the 10 newest posts and up to 25 newest comments on each, checking every 60 seconds. Very busy Pages can have comments that are missed.

## 1. Create the Meta app
1. Go to https://developers.facebook.com → **My Apps → Create app**, and choose the use case for managing your Page.
2. Add **Facebook Login** (or Facebook Login for Business).
3. Add these permissions: `pages_show_list`, `pages_read_engagement`, `pages_read_user_content`, `pages_manage_engagement`.
4. Under Facebook Login settings, add the **Valid OAuth Redirect URI**: `https://YOUR-DOMAIN/api/auth/callback`.
5. Copy the App ID and App Secret from **App settings → Basic**.
6. Set the Privacy Policy URL (and data deletion instructions URL) to `https://YOUR-DOMAIN/privacy`.

**Permissions and review:** while the app is in development mode, only people with a role on the app (admin, developer, tester) can use it, with Pages they manage. To let anyone else connect, you need **App Review (Advanced Access)** for each permission above, usually **Business Verification**, and the app switched to Live. Meta may refuse automation use cases.

If your app uses Facebook Login **for Business**, it may require a `config_id` instead of `scope`. Use classic Facebook Login, or add `config_id` in `app/api/auth/login/route.js`.

## 2. Install and run locally
Needs Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
npm run build && npm start   # production check
```
For local login, also add `http://localhost:3000/api/auth/callback` to the redirect URIs if your app does not allow localhost automatically.

| Variable | Purpose |
|---|---|
| `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET` | From your Meta app |
| `APP_URL` | Site URL without trailing slash |
| `SESSION_SECRET` | 32+ random characters (`openssl rand -hex 32`) |
| `ADMIN_PASSWORD` | 12+ characters, for `/admin` |
| `BLOCKED_USER_IDS` | Optional, comma-separated, blocks users server-side |
| `GRAPH_API_VERSION` | Optional, default `v26.0` |

Never commit `.env.local`, and never prefix these with `NEXT_PUBLIC_`.

## 3. Upload to GitHub
Create an empty repository on github.com, then in the project folder:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```
No command line? Use **GitHub Desktop** (Add existing repository → Publish). It respects `.gitignore`.

## 4. Deploy on Vercel
1. https://vercel.com → **Add New → Project** → import the repository.
2. Framework preset: **Next.js** (detected). Leave build settings as they are.
3. Add the environment variables above.
4. Deploy. Set `APP_URL` to the final domain, redeploy, and add that domain's callback URL in the Meta app.

## Admin dashboard
`/admin`. Statistics, user list and Block/Unblock are **local to the current browser** (demo data), because there is no database. `BLOCKED_USER_IDS` is the only block that applies to everyone. The login has a delay on wrong passwords but no lockout, so use a long random password.

## Structure
```
app/
  page.js, privacy/          public pages
  dashboard/                 overview, reactions, comments, settings
  admin/                     admin dashboard
  api/auth/                  Meta OAuth login, callback, logout
  api/session, targets/      connection status, new comments
  api/actions/               like, reply
  api/admin/                 admin login, logout, session
components/                  AppProvider (automation engine), Shell, ui
lib/                         session (encrypted cookies), meta (Graph API), storage
```
